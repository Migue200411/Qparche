import crypto from 'node:crypto';
import type { ServerResponse } from 'node:http';
import {
  resolveBusinessLimits,
  resolveBusinessProfile,
} from './_lib/businessConfig.js';
import {
  getDefaultBusinessId,
  getVisitorFingerprint,
  hashAnonymousId,
  isOriginAllowed,
  isValidUuid,
  readJsonBody,
  sanitizeText,
  type VercelNodeRequest,
} from './_lib/env.js';
import {
  type ChatTurnInput,
  generateCommercialAssistantReply,
} from './_lib/geminiService.js';
import {
  acquireConcurrentLock,
  enforceRateLimit,
  releaseConcurrentLock,
} from './_lib/rateLimiter.js';
import { recordChatInteraction } from './_lib/telemetry.js';

const MAX_BODY_BYTES = 32 * 1024;
const MAX_PAYLOAD_MESSAGES = 30;
const MAX_ASSISTANT_MESSAGE_CHARS = 1800;
const MAX_TOTAL_CHARS = 9000;

export default async function handler(
  req: VercelNodeRequest,
  res: ServerResponse
): Promise<void> {
  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  try {
    if ((req.method || 'GET') !== 'POST') {
      res.writeHead(405, { ...baseHeaders, Allow: 'POST' });
      res.end(JSON.stringify({ error: 'Método no permitido. Usa POST.' }));
      return;
    }

    if (!isOriginAllowed(req.headers)) {
      res.writeHead(403, baseHeaders);
      res.end(
        JSON.stringify({ error: 'Origen no autorizado para consultar el asistente.' })
      );
      return;
    }

    let rawBody: unknown;
    try {
      rawBody = await readJsonBody(req, MAX_BODY_BYTES);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'PAYLOAD_TOO_LARGE') {
        res.writeHead(413, baseHeaders);
        res.end(
          JSON.stringify({
            error: 'La solicitud excede el tamaño máximo permitido (32 KB).',
          })
        );
        return;
      }
      res.writeHead(400, baseHeaders);
      res.end(JSON.stringify({ error: 'JSON inválido en la solicitud.' }));
      return;
    }

    if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
      res.writeHead(400, baseHeaders);
      res.end(
        JSON.stringify({
          error: 'El cuerpo de la solicitud debe ser un objeto JSON válido.',
        })
      );
      return;
    }

    const payload = rawBody as Record<string, unknown>;

    // Honeypot anti-bot
    if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
      res.writeHead(400, baseHeaders);
      res.end(
        JSON.stringify({ error: 'Solicitud rechazada por validación de seguridad.' })
      );
      return;
    }

    const businessId = getDefaultBusinessId();
    const [profile, limits] = await Promise.all([
      resolveBusinessProfile(businessId),
      resolveBusinessLimits(businessId),
    ]);

    const whatsappFallbackUrl = `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(
      "Hola Q'Parche, quiero asesoría para elegir una camiseta."
    )}`;

    const visitorHash = getVisitorFingerprint(req.headers, req.socket?.remoteAddress);
    const rawSessionId =
      typeof payload.sessionId === 'string' && payload.sessionId.trim()
        ? payload.sessionId.trim().slice(0, 80)
        : visitorHash;
    const sessionHash = hashAnonymousId(rawSessionId, 'session');

    const conversationId = isValidUuid(payload.conversationId)
      ? payload.conversationId.trim()
      : crypto.randomUUID();
    const requestEventId =
      typeof payload.requestId === 'string' && payload.requestId.trim()
        ? payload.requestId.trim().slice(0, 80)
        : `req-${crypto.randomUUID()}`;
    const consentSaveHistory = payload.saveConversationConsent === true;

    const rate = await enforceRateLimit({
      businessId,
      visitorHash,
      hourlyVisitorLimit: limits.rateLimitHourly,
      dailyGlobalLimit: limits.rateLimitDailyGlobal,
    });

    const rateHeaders: Record<string, string> = {
      ...baseHeaders,
      'X-RateLimit-Limit': String(rate.limit),
      'X-RateLimit-Remaining': String(rate.remaining),
      'X-RateLimit-Reset': String(rate.resetAtEpochSec),
      'X-RateLimit-Store': rate.store,
    };

    if (!rate.allowed) {
      if (rate.store === 'misconfigured') {
        res.writeHead(503, {
          ...rateHeaders,
          ...(rate.diagCode ? { 'X-RateLimit-Reason': rate.diagCode } : {}),
        });
        res.end(
          JSON.stringify({
            error:
              rate.error ||
              'El asistente no está disponible temporalmente. Puedes continuar por WhatsApp.',
            code: rate.diagCode || 'RATE_LIMIT_UNAVAILABLE',
            whatsappFallbackUrl,
          })
        );
        return;
      }

      await recordChatInteraction({
        businessId,
        conversationId,
        sessionHash,
        visitorHash,
        userMessage: '',
        assistantReply: null,
        recommendedProductIds: [],
        status: 'rate_limited',
        errorCode: rate.limitType || 'RATE_LIMIT_EXCEEDED',
        httpStatus: 429,
        modelUsed: null,
        promptTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        tokensSource: 'unavailable',
        latencyMs: 0,
        rateLimitStore: rate.store,
        consentSaveHistory: false,
        retentionDays: limits.retentionDays,
        isFirstTurn: false,
        requestEventId,
      });

      res.writeHead(429, {
        ...rateHeaders,
        'Retry-After': String(rate.retryAfterSec),
      });
      res.end(
        JSON.stringify({
          error:
            rate.error ||
            'Has realizado demasiadas consultas. Puedes continuar tu pedido directamente por WhatsApp.',
          code: 'RATE_LIMIT_EXCEEDED',
          whatsappFallbackUrl,
        })
      );
      return;
    }

    if (!Array.isArray(payload.messages) || payload.messages.length === 0) {
      res.writeHead(400, rateHeaders);
      res.end(
        JSON.stringify({ error: 'Debes enviar al menos un mensaje en "messages".' })
      );
      return;
    }

    if (payload.messages.length > MAX_PAYLOAD_MESSAGES) {
      res.writeHead(400, rateHeaders);
      res.end(
        JSON.stringify({
          error: `La conversación supera el límite máximo de ${MAX_PAYLOAD_MESSAGES} mensajes. Reinicia el chat para continuar.`,
        })
      );
      return;
    }

    const normalizedMessages: ChatTurnInput[] = [];
    let totalChars = 0;

    for (const item of payload.messages) {
      if (!item || typeof item !== 'object') {
        res.writeHead(400, rateHeaders);
        res.end(
          JSON.stringify({ error: 'Formato inválido en el historial de mensajes.' })
        );
        return;
      }

      const msg = item as Record<string, unknown>;
      if (msg.role !== 'user' && msg.role !== 'assistant') {
        res.writeHead(400, rateHeaders);
        res.end(
          JSON.stringify({ error: 'Cada mensaje debe tener rol "user" o "assistant".' })
        );
        return;
      }

      if (typeof msg.content !== 'string') {
        res.writeHead(400, rateHeaders);
        res.end(JSON.stringify({ error: 'El contenido del mensaje debe ser texto.' }));
        return;
      }

      const cleanContent = sanitizeText(msg.content);
      if (!cleanContent) {
        res.writeHead(400, rateHeaders);
        res.end(JSON.stringify({ error: 'No se permiten mensajes vacíos.' }));
        return;
      }

      const maxAllowed =
        msg.role === 'user' ? limits.maxInputChars : MAX_ASSISTANT_MESSAGE_CHARS;

      if (cleanContent.length > maxAllowed) {
        res.writeHead(400, rateHeaders);
        res.end(
          JSON.stringify({
            error: `El mensaje excede el límite máximo de ${maxAllowed} caracteres.`,
          })
        );
        return;
      }

      if (/\S{120,}/.test(cleanContent)) {
        res.writeHead(400, rateHeaders);
        res.end(
          JSON.stringify({
            error: 'El mensaje contiene texto inválido o demasiado largo sin espacios.',
          })
        );
        return;
      }

      totalChars += cleanContent.length;
      if (totalChars > MAX_TOTAL_CHARS) {
        res.writeHead(400, rateHeaders);
        res.end(
          JSON.stringify({
            error:
              'La conversación alcanzó el tamaño máximo permitido. Reinicia el chat para continuar.',
          })
        );
        return;
      }

      normalizedMessages.push({
        role: msg.role,
        content: cleanContent,
      });
    }

    const lastMessage = normalizedMessages[normalizedMessages.length - 1];
    if (lastMessage.role !== 'user') {
      res.writeHead(400, rateHeaders);
      res.end(
        JSON.stringify({
          error: 'El último mensaje de la solicitud debe pertenecer al usuario.',
        })
      );
      return;
    }

    const userMessages = normalizedMessages.filter((m) => m.role === 'user');
    if (userMessages.length >= 3) {
      const last3 = userMessages.slice(-3).map((m) => m.content.toLowerCase());
      if (last3[0] === last3[1] && last3[1] === last3[2]) {
        res.writeHead(429, rateHeaders);
        res.end(
          JSON.stringify({
            error:
              'Detectamos mensajes repetidos seguidos. Escribe una consulta diferente o continúa por WhatsApp.',
            whatsappFallbackUrl,
          })
        );
        return;
      }
    }

    // Concurrency protection per visitor
    const lockAcquired = await acquireConcurrentLock(businessId, visitorHash);
    if (!lockAcquired) {
      res.writeHead(429, {
        ...rateHeaders,
        'Retry-After': '5',
      });
      res.end(
        JSON.stringify({
          error:
            'Ya estamos procesando tu consulta anterior. Espera unos segundos antes de enviar otro mensaje.',
          code: 'CONCURRENT_REQUEST',
          whatsappFallbackUrl,
        })
      );
      return;
    }

    try {
      // Slice history strictly to configured AI_MAX_HISTORY_MESSAGES (keeping latest turns ending with user)
      const messagesForModel =
        normalizedMessages.length > limits.maxHistoryMessages
          ? normalizedMessages.slice(-limits.maxHistoryMessages)
          : normalizedMessages;

      const geminiResult = await generateCommercialAssistantReply({
        messages: messagesForModel,
        profile,
        configuredModel: limits.geminiModel,
        maxOutputTokens: limits.maxOutputTokens,
        systemInstructionsExtra: limits.systemInstructionsExtra,
      });

      const isFirstTurn = userMessages.length === 1;

      if (geminiResult.ok === false) {
        const failure = geminiResult as Extract<typeof geminiResult, { ok: false }>;
        await recordChatInteraction({
          businessId,
          conversationId,
          sessionHash,
          visitorHash,
          userMessage: lastMessage.content,
          assistantReply: null,
          recommendedProductIds: [],
          status: failure.httpStatus === 429 ? 'rate_limited' : 'error',
          errorCode: failure.code,
          httpStatus: failure.httpStatus,
          modelUsed: failure.modelAttempted,
          promptTokens: failure.usage?.promptTokens ?? 0,
          outputTokens: failure.usage?.outputTokens ?? 0,
          totalTokens: failure.usage?.totalTokens ?? 0,
          tokensSource: failure.usage?.tokensSource ?? 'unavailable',
          latencyMs: failure.latencyMs,
          rateLimitStore: rate.store,
          consentSaveHistory,
          retentionDays: limits.retentionDays,
          isFirstTurn,
          requestEventId,
        });

        res.writeHead(failure.httpStatus, rateHeaders);
        res.end(
          JSON.stringify({
            error: failure.message,
            code: failure.code,
            whatsappFallbackUrl,
            ...(failure.code === 'MODEL_NOT_FOUND'
              ? {
                  requestedModel: failure.modelAttempted,
                  availableModels: failure.availableModels,
                }
              : {}),
          })
        );
        return;
      }

      await recordChatInteraction({
        businessId,
        conversationId,
        sessionHash,
        visitorHash,
        userMessage: lastMessage.content,
        assistantReply: geminiResult.payload.reply,
        recommendedProductIds: geminiResult.payload.recommendedProductIds,
        preferences: geminiResult.payload.collectedPreferences,
        status: 'success',
        errorCode: null,
        httpStatus: 200,
        modelUsed: geminiResult.modelUsed,
        promptTokens: geminiResult.usage.promptTokens,
        outputTokens: geminiResult.usage.outputTokens,
        totalTokens: geminiResult.usage.totalTokens,
        tokensSource: geminiResult.usage.tokensSource,
        latencyMs: geminiResult.latencyMs,
        rateLimitStore: rate.store,
        consentSaveHistory,
        retentionDays: limits.retentionDays,
        isFirstTurn,
        requestEventId,
      });

      res.writeHead(200, rateHeaders);
      res.end(
        JSON.stringify({
          ...geminiResult.payload,
          conversationId,
          model: geminiResult.modelUsed,
          usage: geminiResult.usage,
          consentSaved: consentSaveHistory,
        })
      );
    } finally {
      await releaseConcurrentLock(businessId, visitorHash);
    }
  } catch (err) {
    console.error('Unhandled /api/chat error:', err);
    if (!res.headersSent) {
      res.writeHead(500, baseHeaders);
    }
    res.end(
      JSON.stringify({
        error: 'Error interno inesperado en el servidor del asistente.',
      })
    );
  }
}
