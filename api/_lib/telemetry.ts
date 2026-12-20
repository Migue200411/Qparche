import crypto from 'node:crypto';
import { CATALOG_BY_ID } from './businessConfig.js';
import { isValidUuid, withTimeout } from './env.js';
import type { ChatPreferences } from './geminiService.js';
import { getSupabaseAdmin } from './supabaseAdmin.js';

const TELEMETRY_TIMEOUT_MS = 1800;

export interface CommercialIntentFlags {
  askedPrice: boolean;
  askedAvailability: boolean;
  askedSizes: boolean;
  askedShipping: boolean;
  mentionedTeams: string[];
  mentionedProductIds: string[];
  purpose: 'personal' | 'regalo' | null;
}

const TEAM_KEYWORD_MAP: Array<{ pattern: RegExp; team: string; productId?: string }> = [
  { pattern: /\bferrari\s*hp\b/i, team: 'Ferrari HP', productId: 'f14' },
  { pattern: /\bferrari\b/i, team: 'Ferrari', productId: 'f4' },
  { pattern: /\bmercedes\s*blanca\b|\bmercedes\s*white\b/i, team: 'Mercedes Blanca', productId: 'f13' },
  { pattern: /\bmercedes\b/i, team: 'Mercedes', productId: 'f6' },
  { pattern: /\bcadillac\s*gold\b|\bcheco\b/i, team: 'Cadillac Gold', productId: 'f15' },
  { pattern: /\bcadillac\b/i, team: 'Cadillac', productId: 'f11' },
  { pattern: /\bred\s*bull\s*azul\b|\bred\s*bull\s*blue\b/i, team: 'Red Bull Azul', productId: 'f16' },
  { pattern: /\bred\s*bull\b/i, team: 'Red Bull', productId: 'f7' },
  { pattern: /\bmclaren\b/i, team: 'McLaren', productId: 'f5' },
  { pattern: /\baston\s*martin\b/i, team: 'Aston Martin', productId: 'f3' },
  { pattern: /\balpine\b/i, team: 'Alpine', productId: 'f2' },
  { pattern: /\bhaas\b/i, team: 'Haas', productId: 'f1' },
  { pattern: /\bwilliams\b/i, team: 'Williams', productId: 'f9' },
  { pattern: /\bstake\b|\bsauber\b/i, team: 'Stake', productId: 'f8' },
  { pattern: /\baudi\b/i, team: 'Audi', productId: 'f10' },
  { pattern: /\brenault\b/i, team: 'Renault 2004', productId: 'f12' },
  { pattern: /\bpersonalizad[ao]\b|\bsube\s*tu\s*diseñ[oo]\b|\bpropio\b/i, team: 'Diseño propio / libre', productId: 'custom-design' },
];

export function extractCommercialIntent(
  userText: string,
  recommendedProductIds: string[],
  prefs?: ChatPreferences
): CommercialIntentFlags {
  const lower = userText.toLowerCase();
  const askedPrice =
    /precio|cuesta|cuánto|cuanto|valor|presupuesto|vale|cop|\$|mil|plata|barat/.test(
      lower
    );
  const askedAvailability =
    /disponib|stock|tienen|hay\b|entrega|demora|cuánto tarda|cuanto tarda|días|dias|bodega|inmediat/.test(
      lower
    );
  const askedSizes =
    /talla|medida|xs|xxl|xl\b|\bs\b|\bm\b|\bl\b|grande|pequeñ|pequen|centímetro|centimetro/.test(
      lower
    );
  const askedShipping =
    /env[ií]o|domicilio|barranquilla|soledad|bogot|medell|cali|interrapid|contra\s*entrega|ciudad/.test(
      lower
    );

  const teamsSet = new Set<string>();
  const productsSet = new Set<string>();

  for (const id of recommendedProductIds) {
    const item = CATALOG_BY_ID.get(id);
    if (item) {
      productsSet.add(item.id);
      teamsSet.add(item.team);
    }
  }

  for (const rule of TEAM_KEYWORD_MAP) {
    if (rule.pattern.test(userText)) {
      teamsSet.add(rule.team);
      if (rule.productId) {
        productsSet.add(rule.productId);
      }
    }
  }

  let purpose: 'personal' | 'regalo' | null = prefs?.purpose ?? null;
  if (!purpose) {
    if (/\bregal(o|ar)\b|\bnovi[oa]\b|\bamig[oa]\b|\bcumple/.test(lower)) {
      purpose = 'regalo';
    } else if (/\bpersonal\b|\bpara\s*m[ií]\b/.test(lower)) {
      purpose = 'personal';
    }
  }

  return {
    askedPrice,
    askedAvailability,
    askedSizes,
    askedShipping,
    mentionedTeams: Array.from(teamsSet),
    mentionedProductIds: Array.from(productsSet),
    purpose,
  };
}

export async function recordChatInteraction(params: {
  businessId: string;
  conversationId: string;
  sessionHash: string;
  visitorHash: string;
  userMessage: string;
  assistantReply: string | null;
  recommendedProductIds: string[];
  preferences?: ChatPreferences;
  status: 'success' | 'error' | 'rate_limited' | 'rejected';
  errorCode?: string | null;
  httpStatus: number;
  modelUsed: string | null;
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
  tokensSource: 'gemini_usage_metadata' | 'unavailable';
  latencyMs: number;
  rateLimitStore: string;
  consentSaveHistory: boolean;
  retentionDays: number;
  isFirstTurn: boolean;
  requestEventId: string;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase.configured || !supabase.client) return;

  const client = supabase.client;
  const safeConversationId = isValidUuid(params.conversationId)
    ? params.conversationId
    : crypto.randomUUID();

  const intent = extractCommercialIntent(
    params.userMessage,
    params.recommendedProductIds,
    params.preferences
  );

  const nowIso = new Date().toISOString();
  const expiresAtIso = params.consentSaveHistory
    ? new Date(Date.now() + params.retentionDays * 24 * 60 * 60 * 1000).toISOString()
    : null;

  const runPersist = async () => {
    // 1. Read existing conversation metadata (to merge arrays and increment counters accurately)
    const { data: existingConv } = await client
      .from('ai_conversations')
      .select(
        'id, mentioned_product_ids, mentioned_teams, message_count, prompt_tokens, output_tokens, total_tokens, asked_price, asked_availability, asked_sizes, asked_shipping, purpose, size_requested, primary_product_id, whatsapp_clicked, consent_given'
      )
      .eq('id', safeConversationId)
      .maybeSingle();

    const mergedProducts = Array.from(
      new Set([
        ...(Array.isArray(existingConv?.mentioned_product_ids)
          ? existingConv.mentioned_product_ids
          : []),
        ...intent.mentionedProductIds,
      ])
    );

    const mergedTeams = Array.from(
      new Set([
        ...(Array.isArray(existingConv?.mentioned_teams)
          ? existingConv.mentioned_teams
          : []),
        ...intent.mentionedTeams,
      ])
    );

    const nextConsent = Boolean(params.consentSaveHistory);
    const convStatus =
      params.status === 'success'
        ? existingConv?.whatsapp_clicked
          ? 'finalized'
          : 'active'
        : params.status === 'rate_limited'
        ? 'rate_limited'
        : 'error';

    const convUpsertPayload: Record<string, unknown> = {
      id: safeConversationId,
      business_id: params.businessId,
      session_hash: params.sessionHash,
      visitor_hash: params.visitorHash,
      status: convStatus,
      primary_product_id:
        params.recommendedProductIds[0] ||
        existingConv?.primary_product_id ||
        mergedProducts[0] ||
        null,
      mentioned_product_ids: mergedProducts,
      mentioned_teams: mergedTeams,
      purpose: intent.purpose || existingConv?.purpose || null,
      size_requested: params.preferences?.size || existingConv?.size_requested || null,
      asked_price: Boolean(existingConv?.asked_price || intent.askedPrice),
      asked_availability: Boolean(
        existingConv?.asked_availability || intent.askedAvailability
      ),
      asked_sizes: Boolean(existingConv?.asked_sizes || intent.askedSizes),
      asked_shipping: Boolean(existingConv?.asked_shipping || intent.askedShipping),
      consent_given: nextConsent,
      consent_at: nextConsent ? nowIso : null,
      expires_at: expiresAtIso,
      message_count:
        (existingConv?.message_count || 0) + (params.status === 'success' ? 2 : 1),
      prompt_tokens: (existingConv?.prompt_tokens || 0) + params.promptTokens,
      output_tokens: (existingConv?.output_tokens || 0) + params.outputTokens,
      total_tokens: (existingConv?.total_tokens || 0) + params.totalTokens,
      model_used: params.modelUsed || null,
      last_activity_at: nowIso,
    };

    if (!existingConv) {
      convUpsertPayload.started_at = nowIso;
    }

    await client
      .from('ai_conversations')
      .upsert(convUpsertPayload, { onConflict: 'id' });

    // 2. Always record non-PII AI request telemetry & real token usage
    await client.from('ai_requests').insert({
      business_id: params.businessId,
      conversation_id: safeConversationId,
      session_hash: params.sessionHash,
      visitor_hash: params.visitorHash,
      status: params.status,
      error_code: params.errorCode || null,
      http_status: params.httpStatus,
      model_used: params.modelUsed || null,
      prompt_tokens: params.promptTokens,
      output_tokens: params.outputTokens,
      total_tokens: params.totalTokens,
      tokens_source: params.tokensSource,
      latency_ms: params.latencyMs,
      rate_limit_store: params.rateLimitStore,
    });

    // 3. STRICT PRIVACY RULE: Insert conversation message text ONLY when explicit consent is active
    if (nextConsent && expiresAtIso) {
      const messagesToInsert: Array<Record<string, unknown>> = [
        {
          conversation_id: safeConversationId,
          business_id: params.businessId,
          role: 'user',
          content: params.userMessage,
          recommended_product_ids: [],
          model_used: params.modelUsed || null,
          prompt_tokens: params.promptTokens,
          output_tokens: 0,
          total_tokens: params.promptTokens,
          expires_at: expiresAtIso,
        },
      ];

      if (params.assistantReply) {
        messagesToInsert.push({
          conversation_id: safeConversationId,
          business_id: params.businessId,
          role: 'assistant',
          content: params.assistantReply,
          recommended_product_ids: params.recommendedProductIds,
          model_used: params.modelUsed || null,
          prompt_tokens: 0,
          output_tokens: params.outputTokens,
          total_tokens: params.outputTokens,
          expires_at: expiresAtIso,
        });
      }

      await client.from('ai_messages').insert(messagesToInsert);
    }

    // 4. Record idempotent commercial events
    const eventsToUpsert: Array<Record<string, unknown>> = [];

    if (params.isFirstTurn && !existingConv) {
      eventsToUpsert.push({
        event_id: `conv-start-${safeConversationId}`,
        business_id: params.businessId,
        conversation_id: safeConversationId,
        session_hash: params.sessionHash,
        event_type: 'conversation_started',
        metadata: { source: 'chat_api' },
      });
    }

    eventsToUpsert.push({
      event_id: `${params.requestEventId}-${params.status}`,
      business_id: params.businessId,
      conversation_id: safeConversationId,
      session_hash: params.sessionHash,
      event_type: params.status === 'success' ? 'message_processed' : 'query_failed',
      product_id: params.recommendedProductIds[0] || null,
      team: intent.mentionedTeams[0] || null,
      category: params.recommendedProductIds[0]
        ? CATALOG_BY_ID.get(params.recommendedProductIds[0])?.category || null
        : null,
      metadata: {
        errorCode: params.errorCode || null,
        httpStatus: params.httpStatus,
      },
    });

    for (const prodId of intent.mentionedProductIds.slice(0, 4)) {
      const item = CATALOG_BY_ID.get(prodId);
      eventsToUpsert.push({
        event_id: `${params.requestEventId}-prod-${prodId}`,
        business_id: params.businessId,
        conversation_id: safeConversationId,
        session_hash: params.sessionHash,
        event_type: 'product_consulted',
        product_id: prodId,
        team: item?.team || null,
        category: item?.category || null,
        metadata: { via: 'chat_turn' },
      });
    }

    if (eventsToUpsert.length > 0) {
      await client
        .from('commercial_events')
        .upsert(eventsToUpsert, { onConflict: 'business_id,event_id', ignoreDuplicates: true });
    }
  };

  try {
    await withTimeout(runPersist(), TELEMETRY_TIMEOUT_MS, 'TELEMETRY_TIMEOUT');
  } catch (err) {
    console.error('[QParche][Telemetry]', err instanceof Error ? err.message : err);
  }
}

export async function recordCommercialEvent(params: {
  businessId: string;
  eventId: string;
  eventType:
    | 'assistant_opened'
    | 'conversation_started'
    | 'product_consulted'
    | 'whatsapp_clicked'
    | 'contact_registered'
    | 'consent_withdrawn';
  sessionHash: string;
  conversationId?: string | null;
  productId?: string | null;
  team?: string | null;
  category?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (!supabase.configured || !supabase.client) return false;

  const client = supabase.client;
  const safeConversationId = isValidUuid(params.conversationId)
    ? params.conversationId
    : null;
  const catalogItem = params.productId ? CATALOG_BY_ID.get(params.productId) : undefined;

  try {
    await withTimeout(
      (async () => {
        await client.from('commercial_events').upsert(
          {
            event_id: params.eventId,
            business_id: params.businessId,
            conversation_id: safeConversationId,
            session_hash: params.sessionHash,
            event_type: params.eventType,
            product_id: catalogItem ? catalogItem.id : params.productId || null,
            team: catalogItem ? catalogItem.team : params.team || null,
            category: catalogItem ? catalogItem.category : params.category || null,
            metadata: params.metadata || {},
          },
          { onConflict: 'business_id,event_id', ignoreDuplicates: true }
        );

        if (params.eventType === 'whatsapp_clicked' && safeConversationId) {
          await client
            .from('ai_conversations')
            .update({
              whatsapp_clicked: true,
              status: 'finalized',
              last_activity_at: new Date().toISOString(),
            })
            .eq('id', safeConversationId)
            .eq('business_id', params.businessId);
        }
      })(),
      TELEMETRY_TIMEOUT_MS,
      'TELEMETRY_TIMEOUT'
    );
    return true;
  } catch (err) {
    console.error('[QParche][Events]', err instanceof Error ? err.message : err);
    return false;
  }
}

export async function revokeConversationConsent(params: {
  businessId: string;
  conversationId: string;
  sessionHash: string;
}): Promise<{ ok: boolean; deletedMessages: number }> {
  const supabase = getSupabaseAdmin();
  if (!supabase.configured || !supabase.client) {
    return { ok: false, deletedMessages: 0 };
  }
  if (!isValidUuid(params.conversationId)) {
    return { ok: false, deletedMessages: 0 };
  }

  const client = supabase.client;
  try {
    const { data: conv } = await client
      .from('ai_conversations')
      .select('id, session_hash')
      .eq('id', params.conversationId)
      .eq('business_id', params.businessId)
      .maybeSingle();

    if (!conv || conv.session_hash !== params.sessionHash) {
      return { ok: false, deletedMessages: 0 };
    }

    const { data: deletedRows } = await client
      .from('ai_messages')
      .delete()
      .eq('conversation_id', params.conversationId)
      .eq('business_id', params.businessId)
      .select('id');

    await client
      .from('ai_conversations')
      .update({
        consent_given: false,
        expires_at: null,
      })
      .eq('id', params.conversationId)
      .eq('business_id', params.businessId);

    await recordCommercialEvent({
      businessId: params.businessId,
      eventId: `consent-withdrawn-${params.conversationId}-${Date.now()}`,
      eventType: 'consent_withdrawn',
      sessionHash: params.sessionHash,
      conversationId: params.conversationId,
      metadata: { deletedMessages: deletedRows?.length || 0 },
    });

    return { ok: true, deletedMessages: deletedRows?.length || 0 };
  } catch (err) {
    console.error('[QParche][RevokeConsent]', err instanceof Error ? err.message : err);
    return { ok: false, deletedMessages: 0 };
  }
}
