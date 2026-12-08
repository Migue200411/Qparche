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
  attemptsUsed: number;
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
  usage?: GeminiTokenUsage;
  latencyMs: number;
}

export type GeminiGenerationResult = GeminiGenerationSuccess | GeminiGenerationFailure;

export const ASSISTANT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: 'Respuesta conversacional clara y breve para el cliente en español (máx. 45 palabras).',
    },
    suggestedReplies: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Entre 1 y 3 respuestas sugeridas cortas para el cliente (máx. 5 palabras cada una).',
    },
    recommendedProductIds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Lista de IDs reales del catálogo ("f1"-"f15", "buzo-ferrari", "buzo-mercedes", "buzo-mclaren", "buzo-redbull", "buzo-cadillac", "polo-ferrari", "polo-mercedes", "polo-mclaren", "polo-redbull", "polo-cadillac", o "custom-design") recomendados en este turno.',
    },
    collectedPreferences: {
      type: Type.OBJECT,
      properties: {
        purpose: {
          type: Type.STRING,
          description: '"personal", "regalo" o null si aún no se sabe.',
          nullable: true,
        },
        teamOrStyle: {
          type: Type.STRING,
          description: 'Escudería o estilo preferido indicado por el cliente, o null.',
          nullable: true,
        },
        size: {
          type: Type.STRING,
          description: 'Talla exacta (S, M, L, XL, XXL) o null si falta.',
          nullable: true,
        },
        budget: {
          type: Type.STRING,
          description: 'Presupuesto aproximado indicado por el cliente, o null.',
          nullable: true,
        },
        customization: {
          type: Type.STRING,
          description: 'Nombre/número o idea de personalización, o null.',
          nullable: true,
        },
        notes: {
          type: Type.STRING,
          description: 'Ciudad u observaciones relevantes, o null.',
          nullable: true,
        },
      },
      required: ['purpose', 'teamOrStyle', 'size', 'budget', 'customization', 'notes'],
    },
    needsSellerConfirmation: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Máximo 2 puntos breves que requieren confirmación del vendedor (o [] si ninguno).',
    },
    readyToFinalize: {
      type: Type.BOOLEAN,
      description:
        'true si ya hay producto/estilo y datos suficientes para preparar el resumen de WhatsApp.',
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
};

const COMPACT_JSON_FALLBACK_INSTRUCTION = `
FORMATO DE SALIDA OBLIGATORIO (JSON ESTRICTO SIN TEXTO NI MARKDOWN ADICIONAL):
Devuelve ÚNICAMENTE un objeto JSON válido con exactamente estas claves obligatorias:
{
  "reply": "texto breve en español (máx 35 palabras)",
  "suggestedReplies": ["opción corta 1", "opción corta 2"],
  "recommendedProductIds": ["f4"],
  "collectedPreferences": {
    "purpose": "personal" | "regalo" | null,
    "teamOrStyle": string | null,
    "size": "S" | "M" | "L" | "XL" | "XXL" | null,
    "budget": string | null,
    "customization": string | null,
    "notes": string | null
  },
  "needsSellerConfirmation": [],
  "readyToFinalize": false
}`;

const DEFAULT_GEMINI_MODEL_MODE = 'auto';
const GEMINI_LIST_TIMEOUT_MS = 8000;
const GEMINI_GENERATE_TIMEOUT_MS = 25000;
const GEMINI_MODELS_CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_GENERATION_ATTEMPTS = 2; // 1 intento inicial + máximo 1 reintento controlado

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

export function modelSupportsStructuredSchema(modelId: string): boolean {
  const lower = modelId.toLowerCase();
  if (lower.startsWith('gemma')) return false;
  return lower.startsWith('gemini-');
}

export function buildThinkingConfigForModel(
  modelId: string
): Record<string, unknown> | undefined {
  const lower = modelId.toLowerCase();
  if (lower.startsWith('gemini-3.1-flash-lite')) {
    return { thinkingLevel: ThinkingLevel.MINIMAL };
  }
  if (lower.startsWith('gemini-3') || lower.startsWith('gemini-4')) {
    return { thinkingLevel: ThinkingLevel.LOW };
  }
  if (lower.startsWith('gemini-2.5-flash')) {
    return { thinkingBudget: 0 };
  }
  return undefined;
}

export function extractJsonCandidate(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) return '';

  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const unfenced = fencedMatch ? fencedMatch[1].trim() : trimmed;

  if (unfenced.startsWith('{') && unfenced.endsWith('}')) {
    return unfenced;
  }

  const firstBrace = unfenced.indexOf('{');
  const lastBrace = unfenced.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return unfenced.slice(firstBrace, lastBrace + 1).trim();
  }

  return unfenced;
}

function normalizeNullableString(val: unknown, maxLen: number): string | null {
  if (typeof val !== 'string') return null;
  const cleaned = sanitizeText(val).trim();
  if (!cleaned || cleaned.toLowerCase() === 'null' || cleaned.toLowerCase() === 'none') {
    return null;
  }
  return cleaned.slice(0, maxLen);
}

export type PayloadValidationFailureReason =
  | 'EMPTY_TEXT'
  | 'TRUNCATED_MAX_TOKENS'
  | 'JSON_PARSE_ERROR'
  | 'NOT_AN_OBJECT'
  | 'MISSING_REQUIRED_FIELDS'
  | 'EMPTY_REPLY'
  | 'INVALID_FIELD_TYPES';

export function validateAndNormalizeAssistantPayload(
  rawText: string,
  finishReason?: string
):
  | { ok: true; payload: ChatAssistantPayload }
  | { ok: false; failureType: PayloadValidationFailureReason } {
  const candidate = extractJsonCandidate(rawText);
  if (!candidate) {
    return {
      ok: false,
      failureType: finishReason === 'MAX_TOKENS' ? 'TRUNCATED_MAX_TOKENS' : 'EMPTY_TEXT',
    };
  }

  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(candidate);
  } catch {
    return {
      ok: false,
      failureType: finishReason === 'MAX_TOKENS' ? 'TRUNCATED_MAX_TOKENS' : 'JSON_PARSE_ERROR',
    };
  }

  if (!parsedRaw || typeof parsedRaw !== 'object' || Array.isArray(parsedRaw)) {
    return { ok: false, failureType: 'NOT_AN_OBJECT' };
  }

  const parsed = parsedRaw as Record<string, unknown>;

  // Validar campos obligatorios del contrato con el frontend
  const requiredKeys = [
    'reply',
    'suggestedReplies',
    'recommendedProductIds',
    'collectedPreferences',
    'needsSellerConfirmation',
    'readyToFinalize',
  ];
  for (const key of requiredKeys) {
    if (!(key in parsed)) {
      return { ok: false, failureType: 'MISSING_REQUIRED_FIELDS' };
    }
  }

  if (typeof parsed.reply !== 'string') {
    return { ok: false, failureType: 'INVALID_FIELD_TYPES' };
  }
  const cleanReply = parsed.reply.trim();
  if (!cleanReply) {
    return { ok: false, failureType: 'EMPTY_REPLY' };
  }

  if (
    !Array.isArray(parsed.suggestedReplies) ||
    !Array.isArray(parsed.recommendedProductIds) ||
    !Array.isArray(parsed.needsSellerConfirmation) ||
    typeof parsed.readyToFinalize !== 'boolean' ||
    !parsed.collectedPreferences ||
    typeof parsed.collectedPreferences !== 'object' ||
    Array.isArray(parsed.collectedPreferences)
  ) {
    return { ok: false, failureType: 'INVALID_FIELD_TYPES' };
  }

  const verifiedIds = Array.from(
    new Set(
      parsed.recommendedProductIds
        .filter((id): id is string => typeof id === 'string')
        .map((id) => id.trim())
        .filter((id) => VALID_PRODUCT_IDS.has(id))
    )
  ).slice(0, 4);

  const safeSuggestions = parsed.suggestedReplies
    .filter((s): s is string => typeof s === 'string')
    .map((s) => sanitizeText(s))
    .filter((s) => s.length > 0 && s.length <= 70)
    .slice(0, 4);

  const prefsRaw = parsed.collectedPreferences as Record<string, unknown>;
  const rawPurpose =
    typeof prefsRaw.purpose === 'string' ? prefsRaw.purpose.trim().toLowerCase() : '';
  const safePurpose: 'personal' | 'regalo' | null =
    rawPurpose === 'personal' || rawPurpose === 'regalo' ? rawPurpose : null;

  const rawSize =
    typeof prefsRaw.size === 'string' ? prefsRaw.size.trim().toUpperCase() : '';
  const safeSize = VALID_SIZES.has(rawSize)
    ? (rawSize as 'S' | 'M' | 'L' | 'XL' | 'XXL')
    : null;

  const safePreferences: ChatPreferences = {
    purpose: safePurpose,
    teamOrStyle: normalizeNullableString(prefsRaw.teamOrStyle, 120),
    size: safeSize,
    budget: normalizeNullableString(prefsRaw.budget, 80),
    customization: normalizeNullableString(prefsRaw.customization, 120),
    notes: normalizeNullableString(prefsRaw.notes, 200),
  };

  const safeConfirmations = parsed.needsSellerConfirmation
    .filter((c): c is string => typeof c === 'string')
    .map((c) => sanitizeText(c))
    .filter(Boolean)
    .slice(0, 4);

  return {
    ok: true,
    payload: {
      reply: cleanReply,
      suggestedReplies: safeSuggestions,
      recommendedProductIds: verifiedIds,
      collectedPreferences: safePreferences,
      needsSellerConfirmation: safeConfirmations,
      readyToFinalize: parsed.readyToFinalize,
    },
  };
}

function extractUsageFromResponse(usageMeta?: {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  thoughtsTokenCount?: number;
  totalTokenCount?: number;
}): {
  usage: GeminiTokenUsage;
  candidatesTokens: number;
  thoughtsTokens: number;
} {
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

  return {
    usage: {
      promptTokens,
      outputTokens,
      totalTokens,
      tokensSource: hasRealUsage ? 'gemini_usage_metadata' : 'unavailable',
    },
    candidatesTokens,
    thoughtsTokens,
  };
}

function mergeUsage(a: GeminiTokenUsage, b: GeminiTokenUsage): GeminiTokenUsage {
  const anyReal =
    a.tokensSource === 'gemini_usage_metadata' || b.tokensSource === 'gemini_usage_metadata';
  return {
    promptTokens: a.promptTokens + b.promptTokens,
    outputTokens: a.outputTokens + b.outputTokens,
    totalTokens: a.totalTokens + b.totalTokens,
    tokensSource: anyReal ? 'gemini_usage_metadata' : 'unavailable',
  };
}

function isSchemaOrConfigBadRequest(err: unknown): boolean {
  const errObj = err as { status?: number; message?: string };
  const status = typeof errObj?.status === 'number' ? errObj.status : undefined;
  const lower = (errObj?.message || '').toLowerCase();
  if (status !== 400 && !lower.includes('invalid_argument')) return false;
  return (
    lower.includes('schema') ||
    lower.includes('response_mime_type') ||
    lower.includes('responsemimetype') ||
    lower.includes('thinking') ||
    lower.includes('json mode') ||
    lower.includes('structured')
  );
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
  let accumulatedUsage: GeminiTokenUsage = {
    promptTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
    tokensSource: 'unavailable',
  };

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

    const baseInstruction = buildSystemInstruction(
      params.profile,
      params.systemInstructionsExtra
    );

    const supportsSchema = modelSupportsStructuredSchema(activeModel);
    let useSchema = supportsSchema;
    let useJsonMime = supportsSchema;
    let useThinkingConfig = true;
    let lastValidationFailure: PayloadValidationFailureReason = 'JSON_PARSE_ERROR';
    let lastFinishReason = 'UNKNOWN';
    let lastCode: 'GEMINI_INVALID_JSON' | 'GEMINI_EMPTY_RESPONSE' = 'GEMINI_INVALID_JSON';

    for (let attempt = 1; attempt <= MAX_GENERATION_ATTEMPTS; attempt++) {
      const systemInstruction =
        attempt === 1
          ? useSchema
            ? baseInstruction
            : `${baseInstruction}\n${COMPACT_JSON_FALLBACK_INSTRUCTION}`
          : `${baseInstruction}\n${COMPACT_JSON_FALLBACK_INSTRUCTION}\nIMPORTANTE: En este intento sé ultrabreve (reply <= 30 palabras, máx. 2 sugerencias cortas, sin comentarios fuera del JSON) para no exceder maxOutputTokens=${params.maxOutputTokens}.`;

      const configPayload: Record<string, unknown> = {
        systemInstruction,
        maxOutputTokens: params.maxOutputTokens,
      };

      if (useJsonMime) {
        configPayload.responseMimeType = 'application/json';
      }
      if (useSchema) {
        configPayload.responseSchema = ASSISTANT_RESPONSE_SCHEMA;
      }
      if (useThinkingConfig) {
        const thinkingCfg = buildThinkingConfigForModel(activeModel);
        if (thinkingCfg) {
          configPayload.thinkingConfig = thinkingCfg;
        }
      }

      let response;
      try {
        response = await withTimeout(
          ai.models.generateContent({
            model: activeModel,
            contents,
            config: configPayload,
          }),
          GEMINI_GENERATE_TIMEOUT_MS,
          'GEMINI_TIMEOUT'
        );
      } catch (attemptErr) {
        // Si el modelo rechazó responseSchema / thinkingConfig con 400, reintentar 1 vez en modo compatible
        if (attempt < MAX_GENERATION_ATTEMPTS && isSchemaOrConfigBadRequest(attemptErr)) {
          const errMsg = ((attemptErr as { message?: string })?.message || '').toLowerCase();
          const isThinkingIssue = errMsg.includes('thinking');
          logGeminiDiag({
            event: 'gemini_schema_fallback_retry',
            attempt,
            httpStatus: 400,
            model: activeModel,
            hadSchema: useSchema,
            hadThinkingConfig: useThinkingConfig,
            isThinkingIssue,
          });
          if (isThinkingIssue) {
            useThinkingConfig = false;
          } else {
            useSchema = false;
          }
          continue;
        }
        throw attemptErr;
      }

      const { usage, candidatesTokens, thoughtsTokens } = extractUsageFromResponse(
        response.usageMetadata
      );
      accumulatedUsage = mergeUsage(accumulatedUsage, usage);

      const finishReason = String(
        response.candidates?.[0]?.finishReason || 'UNKNOWN'
      );
      lastFinishReason = finishReason;

      const rawText = (response.text || '').trim();
      const validation = validateAndNormalizeAssistantPayload(rawText, finishReason);

      if (validation.ok === true) {
        const successVal = validation as Extract<typeof validation, { ok: true }>;
        return {
          ok: true,
          payload: successVal.payload,
          modelUsed: activeModel,
          usage: accumulatedUsage,
          latencyMs: Date.now() - startTime,
          attemptsUsed: attempt,
        };
      }

      const invalidVal = validation as Extract<typeof validation, { ok: false }>;
      lastValidationFailure = invalidVal.failureType;
      lastCode =
        invalidVal.failureType === 'EMPTY_TEXT'
          ? 'GEMINI_EMPTY_RESPONSE'
          : 'GEMINI_INVALID_JSON';

      logGeminiDiag({
        event:
          attempt < MAX_GENERATION_ATTEMPTS
            ? 'gemini_validation_retry'
            : 'gemini_validation_failed',
        attempt,
        code: lastCode,
        httpStatus: 502,
        finishReason,
        validationFailureType: invalidVal.failureType,
        model: activeModel,
        maxOutputTokens: params.maxOutputTokens,
        promptTokens: usage.promptTokens,
        outputTokens: usage.outputTokens,
        candidatesTokens,
        thoughtsTokens,
        totalTokens: usage.totalTokens,
        rawLength: rawText.length,
        usedSchema: useSchema,
      });

      if (attempt < MAX_GENERATION_ATTEMPTS) {
        // Mantenemos respeto estricto al límite maxOutputTokens y forzamos modo compacto en el reintento único
        if (invalidVal.failureType === 'JSON_PARSE_ERROR' && useSchema) {
          useJsonMime = true;
        }
        continue;
      }
    }

    const latencyMs = Date.now() - startTime;
    const userMessage =
      lastValidationFailure === 'TRUNCATED_MAX_TOKENS'
        ? 'La respuesta del asistente quedó incompleta por el límite de tokens. Intenta una pregunta más específica o continúa por WhatsApp.'
        : lastCode === 'GEMINI_EMPTY_RESPONSE'
        ? 'Gemini no devolvió contenido en la respuesta. Puedes intentarlo de nuevo o continuar por WhatsApp.'
        : 'La respuesta del modelo no tuvo el formato estructurado esperado. Puedes reintentar o continuar por WhatsApp.';

    return {
      ok: false,
      httpStatus: 502,
      code: lastCode,
      message: userMessage,
      modelAttempted: activeModel,
      availableModels: availableModels.slice(0, 8),
      usage: accumulatedUsage,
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
      httpStatus: classified.httpStatus,
      upstreamStatus: errObj?.status ?? null,
      finishReason: 'ERROR',
      validationFailureType: null,
      model: activeModel,
      configuredMode: isAutoModel ? 'auto' : rawModel,
      promptTokens: accumulatedUsage.promptTokens,
      outputTokens: accumulatedUsage.outputTokens,
      totalTokens: accumulatedUsage.totalTokens,
    });

    return {
      ok: false,
      httpStatus: classified.httpStatus,
      code: classified.code,
      message: classified.message,
      modelAttempted: activeModel,
      availableModels: availableModels.slice(0, 8),
      ...(accumulatedUsage.tokensSource === 'gemini_usage_metadata'
        ? { usage: accumulatedUsage }
        : {}),
      latencyMs,
    };
  }
}
