import crypto from 'node:crypto';
import type { ServerResponse } from 'node:http';
import {
  getDefaultBusinessId,
  hashAnonymousId,
  isOriginAllowed,
  isValidUuid,
  readJsonBody,
  type VercelNodeRequest,
} from './_lib/env.js';
import {
  recordCommercialEvent,
  revokeConversationConsent,
} from './_lib/telemetry.js';

const ALLOWED_CLIENT_EVENTS = new Set([
  'assistant_opened',
  'product_consulted',
  'whatsapp_clicked',
]);

export default async function handler(
  req: VercelNodeRequest,
  res: ServerResponse
): Promise<void> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  try {
    if (!isOriginAllowed(req.headers)) {
      res.writeHead(403, headers);
      res.end(JSON.stringify({ error: 'Origen no autorizado.' }));
      return;
    }

    const method = req.method || 'GET';
    if (method !== 'POST' && method !== 'DELETE') {
      res.writeHead(405, { ...headers, Allow: 'POST, DELETE' });
      res.end(JSON.stringify({ error: 'Método no permitido.' }));
      return;
    }

    let body: unknown;
    try {
      body = await readJsonBody(req, 8 * 1024);
    } catch {
      res.writeHead(400, headers);
      res.end(JSON.stringify({ error: 'JSON inválido.' }));
      return;
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.writeHead(400, headers);
      res.end(JSON.stringify({ error: 'Cuerpo inválido.' }));
      return;
    }

    const payload = body as Record<string, unknown>;
    const businessId = getDefaultBusinessId();
    const rawSessionId =
      typeof payload.sessionId === 'string' && payload.sessionId.trim()
        ? payload.sessionId.trim().slice(0, 80)
        : '';

    if (!rawSessionId) {
      res.writeHead(400, headers);
      res.end(JSON.stringify({ error: 'sessionId requerido.' }));
      return;
    }

    const sessionHash = hashAnonymousId(rawSessionId, 'session');

    // Consent withdrawal & immediate deletion of stored conversation text
    if (method === 'DELETE' || payload.action === 'revoke_consent') {
      if (!isValidUuid(payload.conversationId)) {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ error: 'conversationId inválido.' }));
        return;
      }

      const result = await revokeConversationConsent({
        businessId,
        conversationId: payload.conversationId,
        sessionHash,
      });

      res.writeHead(200, headers);
      res.end(
        JSON.stringify({
          ok: result.ok,
          deletedMessages: result.deletedMessages,
        })
      );
      return;
    }

    const eventType =
      typeof payload.eventType === 'string' ? payload.eventType.trim() : '';
    if (!ALLOWED_CLIENT_EVENTS.has(eventType)) {
      res.writeHead(400, headers);
      res.end(JSON.stringify({ error: 'Tipo de evento no permitido.' }));
      return;
    }

    const eventId =
      typeof payload.eventId === 'string' && payload.eventId.trim()
        ? payload.eventId.trim().slice(0, 100)
        : `evt-${crypto.randomUUID()}`;

    const recorded = await recordCommercialEvent({
      businessId,
      eventId,
      eventType: eventType as 'assistant_opened' | 'product_consulted' | 'whatsapp_clicked',
      sessionHash,
      conversationId: isValidUuid(payload.conversationId) ? payload.conversationId : null,
      productId:
        typeof payload.productId === 'string' ? payload.productId.slice(0, 40) : null,
      metadata:
        payload.metadata &&
        typeof payload.metadata === 'object' &&
        !Array.isArray(payload.metadata)
          ? (payload.metadata as Record<string, unknown>)
          : {},
    });

    res.writeHead(200, headers);
    res.end(JSON.stringify({ ok: true, recorded }));
  } catch (err) {
    console.error('[QParche][EventsHandler]', err);
    if (!res.headersSent) {
      res.writeHead(500, headers);
    }
    res.end(JSON.stringify({ ok: false, error: 'Error procesando evento.' }));
  }
}
