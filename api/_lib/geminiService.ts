import crypto from 'node:crypto';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildSystemInstruction,
  type BusinessCommercialProfile,
  VALID_PRODUCT_IDS,
  VALID_SIZES,
} from './businessConfig.js';
import { cleanEnvValue, sanitizeText, withTimeout } from './env.js';

export interface ChatTurnInput {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatPreferences {
  purpose: 'personal' | 'regalo' | null;
  teamOrStyle: string | null;
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL' | null;
  budget: string | null;
  customization: string | null;
  notes: string | null;
}

export interface ChatAssistantPayload {
  reply: string;
  suggestedReplies: string[];
  recommendedProductIds: string[];
  collectedPreferences: ChatPreferences;
  needsSellerConfirmation: string[];
  readyToFinalize: boolean;
}

export interface GeminiTokenUsage {
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
  tokensSource: 'gemini_usage_metadata' | 'unavailable';
}

export interface GeminiGenerationSuccess {
  ok: true;
  payload: ChatAssistantPayload;
  modelUsed: string;
  usage: GeminiTokenUsage;
  latencyMs: number;
}

export interface GeminiGenerationFailure {
  ok: false;
  httpStatus: number;
  code:
    | 'MISSING_API_KEY'
    | 'MODEL_NOT_FOUND'
    | 'PERMISSION_DENIED'
    | 'QUOTA_EXCEEDED'
    | 'INVALID_API_KEY'
    | 'GEMINI_TIMEOUT'
    | 'GEMINI_BAD_REQUEST'
    | 'GEMINI_EMPTY_RESPONSE'
    | 'GEMINI_INVALID_JSON'
    | 'GEMINI_ERROR';
  message: string;
  modelAttempted: string;
  availableModels: string[];
  latencyMs: number;
}

export type GeminiGenerationResult = GeminiGenerationSuccess | GeminiGenerationFailure;

const DEFAULT_GEMINI_MODEL_MODE = 'auto';
const GEMINI_LIST_TIMEOUT_MS = 8000;
const GEMINI_GENERATE_TIMEOUT_MS = 25000;
const GEMINI_MODELS_CACHE_TTL_MS = 10 * 60 * 1000;

const PREFERRED_ECONOMICAL_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-4-hydrogen',
  'gemini-flash-lite-latest',
  'gemini-2.5-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3-flash-preview',
  'gemini-2.5-flash',
  'gemini-flash-latest',
];

const NON_CHAT_MODEL_RE =
  /embedding|imagen|veo|lyria|tts|transcribe|live|robotics|omni|banana|image|decision|aqa|bisoci|learnlm|vision|audio|computer-use|deep-research|customtools|dialog|^gemma/i;
const DEPRECATED_MODEL_RE =
  /^gemini-1\.|^gemini-pro$|^gemini-2\.0-|-exp(?:-|$)|-001$|-002$/i;

interface DiscoveredModelInfo {
  id: string;
  supportedActions: string[];
  supportsGenerateContent: boolean;
  isChatCandidate: boolean;
}

interface CachedGeminiModels {
  expiresAt: number;
  allModels: DiscoveredModelInfo[];
  compatibleIds: string[];
}

const geminiModelsCache = new Map<string, CachedGeminiModels>();

function getApiKeySignature(apiKey: string): string {
  return crypto.createHash('sha256').update(apiKey).digest('hex').slice(0, 12);
}

function logGeminiDiag(payload: Record<string, unknown>): void {
  console.error('[QParche][Gemini]', JSON.stringify(payload));
}

function scoreModelForAssistant(modelId: string): number {
  const lower = modelId.toLowerCase();
  const preferredIdx = PREFERRED_ECONOMICAL_MODELS.indexOf(lower);
  if (preferredIdx !== -1) {
    return preferredIdx;
  }
  if (lower.includes('flash-lite')) return 100;
  if (lower.includes('hydrogen')) return 110;
  if (lower.includes('flash')) return 200;
  if (lower.includes('argon')) return 300;
  if (lower.includes('pro') || lower.includes('neon') || lower.includes('carbon')) return 500;
  return 400;
}

async function discoverGenerateContentModels(
  ai: GoogleGenAI,
  apiKey: string,
  forceRefresh = false
): Promise<{ allModels: DiscoveredModelInfo[]; compatibleIds: string[] }> {
  const keySig = getApiKeySignature(apiKey);
  const now = Date.now();
  const cached = geminiModelsCache.get(keySig);
  if (!forceRefresh && cached && cached.expiresAt > now) {
    return {
      allModels: cached.allModels,
      compatibleIds: cached.compatibleIds,
    };
  }

  const pager = await withTimeout(
    ai.models.list({ config: { pageSize: 100 } }),
    GEMINI_LIST_TIMEOUT_MS,
    'GEMINI_TIMEOUT'
  );

  const allModels: DiscoveredModelInfo[] = [];
  const seenIds = new Set<string>();
  const deadline = now + GEMINI_LIST_TIMEOUT_MS;

  for await (const model of pager) {
    const rawName = (model.name || '').trim();
    if (!rawName || rawName.startsWith('tunedModels/')) continue;
    const id = rawName.replace(/^models\//, '');
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);

    const actions = Array.isArray(model.supportedActions)
      ? model.supportedActions.map((a) => String(a).toLowerCase())
      : [];

    const supportsGenerateContent =
      actions.length > 0 ? actions.includes('generatecontent') : id.startsWith('gemini-');
    const isChatCandidate =
      supportsGenerateContent &&
      id.startsWith('gemini-') &&
      !NON_CHAT_MODEL_RE.test(id) &&
      !DEPRECATED_MODEL_RE.test(id);

    allModels.push({
      id,
      supportedActions: actions,
      supportsGenerateContent,
      isChatCandidate,
    });

    if (allModels.length >= 300 || Date.now() > deadline) {
      break;
    }
  }

  const compatibleIds = allModels
    .filter((m) => m.isChatCandidate)
    .map((m) => m.id)
    .sort((a, b) => scoreModelForAssistant(a) - scoreModelForAssistant(b) || a.localeCompare(b));

  geminiModelsCache.set(keySig, {
    expiresAt: Date.now() + GEMINI_MODELS_CACHE_TTL_MS,
    allModels,
    compatibleIds,
  });

  return { allModels, compatibleIds };
}

function classifyGeminiError(
  err: unknown,
  requestedModel: string,
  availableModels: string[]
): {
  httpStatus: number;
  code:
    | 'MODEL_NOT_FOUND'
    | 'PERMISSION_DENIED'
    | 'QUOTA_EXCEEDED'
    | 'INVALID_API_KEY'
    | 'GEMINI_TIMEOUT'
    | 'GEMINI_BAD_REQUEST'
    | 'GEMINI_ERROR';
  message: string;
} {
  const errObj = err as { status?: number; code?: string; name?: string; message?: string };
  const status = typeof errObj?.status === 'number' ? errObj.status : undefined;
  const rawMessage = errObj?.message || '';
  const lower = rawMessage.toLowerCase();

  if (
    status === 401 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('api key expired') ||
    lower.includes('api_key_expired') ||
    lower.includes('invalid api key') ||
    lower.includes('unauthenticated')
  ) {
    return {
      httpStatus: 502,
      code: 'INVALID_API_KEY',
      message:
        'La clave GEMINI_API_KEY configurada en el servidor no es válida o expiró. Verifica el valor en Vercel o Google AI Studio.',
    };
  }

  if (
    status === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('too many requests')
  ) {
    return {
      httpStatus: 429,
      code: 'QUOTA_EXCEEDED',
      message:
        'La cuota o límite de uso de Gemini API se ha agotado temporalmente. Intenta de nuevo en unos momentos o continúa por WhatsApp.',
    };
  }

  if (
    status === 403 ||
    lower.includes('permission_denied') ||
    lower.includes('permission denied') ||
    lower.includes('caller does not have permission') ||
    lower.includes('api_key_service_blocked') ||
    lower.includes('has not been used in project') ||
    lower.includes('is disabled')
  ) {
    return {
      httpStatus: 502,
      code: 'PERMISSION_DENIED',
      message:
        'La clave GEMINI_API_KEY no tiene permisos suficientes o la API de Gemini no está habilitada para este proyecto.',
    };
  }

  if (
    status === 404 ||
    lower.includes('not_found') ||
    lower.includes('is not found') ||
    lower.includes('not supported for generatecontent') ||
    lower.includes('model_not_found') ||
    lower.includes('requested entity was not found')
  ) {
    const sample = availableModels.slice(0, 6);
    const hint =
      sample.length > 0
        ? ` Modelos compatibles disponibles para tu API key: ${sample.join(', ')}.`
        : '';
    return {
      httpStatus: 502,
      code: 'MODEL_NOT_FOUND',
      message: `El modelo "${requestedModel}" no existe, no está habilitado o no soporta generateContent para la API key actual.${hint}`,
    };
  }

  if (
    lower.includes('gemini_timeout') ||
    errObj?.name === 'TimeoutError' ||
    errObj?.name === 'AbortError'
  ) {
    return {
      httpStatus: 504,
      code: 'GEMINI_TIMEOUT',
      message: 'La consulta a Gemini tardó demasiado en responder. Intenta nuevamente.',
    };
  }

  if (status === 400 || lower.includes('invalid_argument')) {
    return {
      httpStatus: 502,
      code: 'GEMINI_BAD_REQUEST',
      message:
        'Gemini rechazó la solicitud del asistente por formato o configuración incompatible del modelo.',
    };
  }

  return {
    httpStatus: 500,
    code: 'GEMINI_ERROR',
    message: 'Ocurrió un error al consultar el asistente de IA. Intenta de nuevo.',
  };
}

function supportsThinkingLowConfig(modelId: string): boolean {
  const lower = modelId.toLowerCase();
  return lower.startsWith('gemini-3') || lower.startsWith('gemini-4');
}

export async function generateCommercialAssistantReply(params: {
  messages: ChatTurnInput[];
  profile: BusinessCommercialProfile;
  configuredModel: string;
  maxOutputTokens: number;
  systemInstructionsExtra?: string | null;
}): Promise<GeminiGenerationResult> {
  const startTime = Date.now();
  const apiKey = cleanEnvValue(process.env.GEMINI_API_KEY);
  const rawModel = (params.configuredModel || DEFAULT_GEMINI_MODEL_MODE).replace(/^models\//, '');
  const isAutoModel = !rawModel || rawModel.toLowerCase() === DEFAULT_GEMINI_MODEL_MODE;

  if (!apiKey) {
    return {
      ok: false,
      httpStatus: 503,
      code: 'MISSING_API_KEY',
      message:
        'GEMINI_API_KEY no está configurada en el servidor. Agrégala en las variables de entorno para activar el asistente real.',
      modelAttempted: rawModel,
      availableModels: [],
      latencyMs: Date.now() - startTime,
    };
  }

  let activeModel = rawModel;
  let availableModels: string[] = [];

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const discovery = await discoverGenerateContentModels(ai, apiKey);
    availableModels = discovery.compatibleIds;

    if (isAutoModel) {
      if (availableModels.length === 0) {
        logGeminiDiag({
          event: 'no_compatible_models',
          mode: 'auto',
          discoveredCount: discovery.allModels.length,
        });
        return {
          ok: false,
          httpStatus: 502,
          code: 'MODEL_NOT_FOUND',
          message:
            'No se encontraron modelos compatibles con generateContent para la GEMINI_API_KEY configurada.',
          modelAttempted: 'auto',
          availableModels: [],
          latencyMs: Date.now() - startTime,
        };
      }
      activeModel = availableModels[0];
    } else {
      const matched = discovery.allModels.find((m) => m.id === rawModel);
      if (discovery.allModels.length > 0 && (!matched || !matched.supportsGenerateContent)) {
        logGeminiDiag({
          event: 'configured_model_unavailable',
          requestedModel: rawModel,
          foundInList: Boolean(matched),
          supportsGenerateContent: matched?.supportsGenerateContent ?? false,
          availableSample: availableModels.slice(0, 8),
        });
        const sampleText =
          availableModels.length > 0
            ? ` Modelos compatibles disponibles para tu API key: ${availableModels
                .slice(0, 6)
                .join(', ')}.`
            : '';
        return {
          ok: false,
          httpStatus: 502,
          code: 'MODEL_NOT_FOUND',
          message: `El modelo "${rawModel}" configurado en GEMINI_MODEL no está disponible o no soporta generateContent para esta API key.${sampleText}`,
          modelAttempted: rawModel,
          availableModels: availableModels.slice(0, 8),
          latencyMs: Date.now() - startTime,
        };
      }
      activeModel = rawModel;
    }

    const contents = params.messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [
        {
          text:
            m.role === 'user'
              ? `<user_message>${m.content}</user_message>`
              : m.content,
        },
      ],
    }));

    const configPayload: Record<string, unknown> = {
      systemInstruction: buildSystemInstruction(
        params.profile,
        params.systemInstructionsExtra
      ),
      maxOutputTokens: params.maxOutputTokens,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description: 'Respuesta conversacional clara y breve para el cliente en español.',
          },
          suggestedReplies: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Entre 2 y 3 respuestas o preguntas sugeridas cortas para el cliente.',
          },
          recommendedProductIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'Lista de IDs reales del catálogo (f1..f15 o custom-design) recomendados en este turno.',
          },
          collectedPreferences: {
            type: Type.OBJECT,
            properties: {
              purpose: {
                type: Type.STRING,
                description: '"personal", "regalo" o vacío si aún no se sabe.',
                nullable: true,
              },
              teamOrStyle: {
                type: Type.STRING,
                description: 'Escudería o estilo preferido indicado por el cliente.',
                nullable: true,
              },
              size: {
                type: Type.STRING,
                description: 'Talla (S, M, L, XL, XXL) o null si falta.',
                nullable: true,
              },
              budget: {
                type: Type.STRING,
                description: 'Presupuesto aproximado indicado por el cliente.',
                nullable: true,
              },
              customization: {
                type: Type.STRING,
                description: 'Nombre/número o idea de personalización si la dio.',
                nullable: true,
              },
              notes: {
                type: Type.STRING,
                description: 'Ciudad, preferencias adicionales o comentarios relevantes.',
                nullable: true,
              },
            },
          },
          needsSellerConfirmation: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'Puntos que requieren confirmación del vendedor (stock/disponibilidad, medidas exactas, envío, diseño).',
          },
          readyToFinalize: {
            type: Type.BOOLEAN,
            description:
              'true si ya hay información suficiente para preparar el resumen de WhatsApp.',
          },
        },
        required: [
          'reply',
          'suggestedReplies',
          'recommendedProductIds',
          'collectedPreferences',
          'needsSellerConfirmation',
          'readyToFinalize',
        ],
      },
    };

    if (supportsThinkingLowConfig(activeModel)) {
      configPayload.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
    }

    const response = await withTimeout(
      ai.models.generateContent({
        model: activeModel,
        contents,
        config: configPayload,
      }),
      GEMINI_GENERATE_TIMEOUT_MS,
      'GEMINI_TIMEOUT'
    );

    const latencyMs = Date.now() - startTime;
    const usageMeta = response.usageMetadata;
    const hasRealUsage =
      Boolean(usageMeta) &&
      (typeof usageMeta?.promptTokenCount === 'number' ||
        typeof usageMeta?.candidatesTokenCount === 'number' ||
        typeof usageMeta?.totalTokenCount === 'number');

    const promptTokens =
      typeof usageMeta?.promptTokenCount === 'number' ? usageMeta.promptTokenCount : 0;
    const candidatesTokens =
      typeof usageMeta?.candidatesTokenCount === 'number'
        ? usageMeta.candidatesTokenCount
        : 0;
    const thoughtsTokens =
      typeof usageMeta?.thoughtsTokenCount === 'number' ? usageMeta.thoughtsTokenCount : 0;
    const outputTokens = candidatesTokens + thoughtsTokens;
    const totalTokens =
      typeof usageMeta?.totalTokenCount === 'number'
        ? usageMeta.totalTokenCount
        : promptTokens + outputTokens;

    const usage: GeminiTokenUsage = {
      promptTokens,
      outputTokens,
      totalTokens,
      tokensSource: hasRealUsage ? 'gemini_usage_metadata' : 'unavailable',
    };

    const rawText = (response.text || '').trim();
    if (!rawText) {
      return {
        ok: false,
        httpStatus: 502,
        code: 'GEMINI_EMPTY_RESPONSE',
        message: 'Gemini no devolvió contenido en la respuesta.',
        modelAttempted: activeModel,
        availableModels,
        latencyMs,
      };
    }

    let parsed: Partial<ChatAssistantPayload>;
    try {
      parsed = JSON.parse(rawText) as Partial<ChatAssistantPayload>;
    } catch {
      return {
        ok: false,
        httpStatus: 502,
        code: 'GEMINI_INVALID_JSON',
        message: 'La respuesta del modelo no tuvo el formato estructurado esperado.',
        modelAttempted: activeModel,
        availableModels,
        latencyMs,
      };
    }

    const rawIds = Array.isArray(parsed.recommendedProductIds)
      ? parsed.recommendedProductIds
      : [];
    const verifiedIds = Array.from(
      new Set(
        rawIds
          .filter((id): id is string => typeof id === 'string')
          .map((id) => id.trim())
          .filter((id) => VALID_PRODUCT_IDS.has(id))
      )
    ).slice(0, 4);

    const rawSuggestions = Array.isArray(parsed.suggestedReplies)
      ? parsed.suggestedReplies
      : [];
    const safeSuggestions = rawSuggestions
      .filter((s): s is string => typeof s === 'string')
      .map((s) => sanitizeText(s))
      .filter((s) => s.length > 0 && s.length <= 70)
      .slice(0, 4);

    const prefsRaw = parsed.collectedPreferences;
    const rawPurpose = prefsRaw?.purpose;
    const safePurpose: 'personal' | 'regalo' | null =
      rawPurpose === 'personal' || rawPurpose === 'regalo' ? rawPurpose : null;

    const rawSize =
      typeof prefsRaw?.size === 'string' ? prefsRaw.size.trim().toUpperCase() : '';
    const safeSize = VALID_SIZES.has(rawSize)
      ? (rawSize as 'S' | 'M' | 'L' | 'XL' | 'XXL')
      : null;

    const safePreferences: ChatPreferences = {
      purpose: safePurpose,
      teamOrStyle:
        typeof prefsRaw?.teamOrStyle === 'string' && prefsRaw.teamOrStyle.trim()
          ? sanitizeText(prefsRaw.teamOrStyle).slice(0, 120)
          : null,
      size: safeSize,
      budget:
        typeof prefsRaw?.budget === 'string' && prefsRaw.budget.trim()
          ? sanitizeText(prefsRaw.budget).slice(0, 80)
          : null,
      customization:
        typeof prefsRaw?.customization === 'string' && prefsRaw.customization.trim()
          ? sanitizeText(prefsRaw.customization).slice(0, 120)
          : null,
      notes:
        typeof prefsRaw?.notes === 'string' && prefsRaw.notes.trim()
          ? sanitizeText(prefsRaw.notes).slice(0, 200)
          : null,
    };

    const rawConfirmations = Array.isArray(parsed.needsSellerConfirmation)
      ? parsed.needsSellerConfirmation
      : [];
    const safeConfirmations = rawConfirmations
      .filter((c): c is string => typeof c === 'string')
      .map((c) => sanitizeText(c))
      .filter(Boolean)
      .slice(0, 4);

    const safePayload: ChatAssistantPayload = {
      reply:
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : 'Cuéntame qué escudería o estilo te gusta para recomendarte una camiseta del catálogo.',
      suggestedReplies: safeSuggestions,
      recommendedProductIds: verifiedIds,
      collectedPreferences: safePreferences,
      needsSellerConfirmation: safeConfirmations,
      readyToFinalize: Boolean(parsed.readyToFinalize),
    };

    return {
      ok: true,
      payload: safePayload,
      modelUsed: activeModel,
      usage,
      latencyMs,
    };
  } catch (err: unknown) {
    const latencyMs = Date.now() - startTime;
    const classified = classifyGeminiError(err, activeModel, availableModels);
    if (classified.code === 'MODEL_NOT_FOUND') {
      geminiModelsCache.delete(getApiKeySignature(apiKey));
    }

    const errObj = err as { status?: number; message?: string };
    logGeminiDiag({
      event: 'gemini_request_failed',
      code: classified.code,
      upstreamStatus: errObj?.status ?? null,
      model: activeModel,
      configuredMode: isAutoModel ? 'auto' : rawModel,
      availableSample: availableModels.slice(0, 6),
      messageSnippet: (errObj?.message || '').slice(0, 220),
    });

    return {
      ok: false,
      httpStatus: classified.httpStatus,
      code: classified.code,
      message: classified.message,
      modelAttempted: activeModel,
      availableModels: availableModels.slice(0, 8),
      latencyMs,
    };
  }
}
