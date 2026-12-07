import type { ServerResponse } from 'node:http';
import { verifyAdminRequest } from '../_lib/adminAuth.js';
import {
  CATALOG_BY_ID,
  resolveBusinessLimits,
} from '../_lib/businessConfig.js';
import { getColombiaDateKey, type VercelNodeRequest } from '../_lib/env.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

function parseQuery(reqUrl: string | undefined): URLSearchParams {
  if (!reqUrl) return new URLSearchParams();
  const idx = reqUrl.indexOf('?');
  return idx >= 0 ? new URLSearchParams(reqUrl.slice(idx + 1)) : new URLSearchParams();
}

function getBogotaDayStartIso(daysAgo = 0): string {
  const bogotaToday = getColombiaDateKey();
  const [y, m, d] = bogotaToday.split('-').map((n) => Number.parseInt(n, 10));
  const dt = new Date(Date.UTC(y, m - 1, d, 5, 0, 0, 0)); // 00:00 COT = 05:00 UTC
  dt.setUTCDate(dt.getUTCDate() - daysAgo);
  return dt.toISOString();
}

function getBogotaMonthStartIso(): string {
  const bogotaToday = getColombiaDateKey();
  const [y, m] = bogotaToday.split('-').map((n) => Number.parseInt(n, 10));
  return new Date(Date.UTC(y, m - 1, 1, 5, 0, 0, 0)).toISOString();
}

function toBogotaDateKey(isoTimestamp: string): string {
  return getColombiaDateKey(new Date(isoTimestamp));
}

function toBogotaWeekKey(isoTimestamp: string): string {
  const dateKey = toBogotaDateKey(isoTimestamp);
  const [y, m, d] = dateKey.split('-').map((n) => Number.parseInt(n, 10));
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((dt.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${dt.getUTCFullYear()}-S${String(weekNo).padStart(2, '0')}`;
}

export default async function handler(
  req: VercelNodeRequest,
  res: ServerResponse
): Promise<void> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  try {
    if ((req.method || 'GET') !== 'GET') {
      res.writeHead(405, { ...headers, Allow: 'GET' });
      res.end(JSON.stringify({ error: 'Método no permitido. Usa GET.' }));
      return;
    }

    const auth = await verifyAdminRequest(req.headers);
    if (!auth.ok || !auth.admin) {
      res.writeHead(auth.status || 401, headers);
      res.end(JSON.stringify({ error: auth.error, code: auth.code }));
      return;
    }

    const supabase = getSupabaseAdmin();
    if (!supabase.configured || !supabase.client) {
      res.writeHead(503, headers);
      res.end(JSON.stringify({ error: 'Supabase no configurado.' }));
      return;
    }

    const client = supabase.client;
    const businessId = auth.admin.businessId;
    const params = parseQuery(req.url);
    const range = params.get('range') || '7d';

    let fromIso = getBogotaDayStartIso(6);
    let toIso = new Date().toISOString();

    if (range === 'today') {
      fromIso = getBogotaDayStartIso(0);
    } else if (range === '30d') {
      fromIso = getBogotaDayStartIso(29);
    } else if (range === 'custom') {
      const fromParam = params.get('from');
      const toParam = params.get('to');
      if (fromParam && /^\d{4}-\d{2}-\d{2}$/.test(fromParam)) {
        const [y, m, d] = fromParam.split('-').map((n) => Number.parseInt(n, 10));
        fromIso = new Date(Date.UTC(y, m - 1, d, 5, 0, 0, 0)).toISOString();
      }
      if (toParam && /^\d{4}-\d{2}-\d{2}$/.test(toParam)) {
        const [y, m, d] = toParam.split('-').map((n) => Number.parseInt(n, 10));
        toIso = new Date(Date.UTC(y, m - 1, d + 1, 4, 59, 59, 999)).toISOString();
      }
    }

    const todayStartIso = getBogotaDayStartIso(0);
    const monthStartIso = getBogotaMonthStartIso();

    const [
      limits,
      conversationsRes,
      requestsRes,
      eventsRes,
      leadsRes,
      todayReqRes,
      monthReqRes,
    ] = await Promise.all([
      resolveBusinessLimits(businessId),
      client
        .from('ai_conversations')
        .select(
          'id, session_hash, visitor_hash, status, primary_product_id, mentioned_product_ids, mentioned_teams, purpose, size_requested, asked_price, asked_availability, asked_sizes, asked_shipping, whatsapp_clicked, consent_given, message_count, prompt_tokens, output_tokens, total_tokens, model_used, started_at, last_activity_at'
        )
        .eq('business_id', businessId)
        .gte('started_at', fromIso)
        .lte('started_at', toIso)
        .order('started_at', { ascending: false })
        .limit(5000),
      client
        .from('ai_requests')
        .select(
          'id, conversation_id, session_hash, visitor_hash, status, error_code, http_status, model_used, prompt_tokens, output_tokens, total_tokens, tokens_source, latency_ms, created_at'
        )
        .eq('business_id', businessId)
        .gte('created_at', fromIso)
        .lte('created_at', toIso)
        .order('created_at', { ascending: true })
        .limit(10000),
      client
        .from('commercial_events')
        .select(
          'id, event_type, conversation_id, session_hash, product_id, team, category, created_at'
        )
        .eq('business_id', businessId)
        .gte('created_at', fromIso)
        .lte('created_at', toIso)
        .order('created_at', { ascending: true })
        .limit(10000),
      client
        .from('commercial_leads')
        .select('id, status, interested_product_id, created_at')
        .eq('business_id', businessId)
        .gte('created_at', fromIso)
        .lte('created_at', toIso)
        .limit(5000),
      client
        .from('ai_requests')
        .select('status, prompt_tokens, output_tokens, total_tokens')
        .eq('business_id', businessId)
        .gte('created_at', todayStartIso)
        .limit(5000),
      client
        .from('ai_requests')
        .select('status, prompt_tokens, output_tokens, total_tokens')
        .eq('business_id', businessId)
        .gte('created_at', monthStartIso)
        .limit(10000),
    ]);

    if (
      conversationsRes.error ||
      requestsRes.error ||
      eventsRes.error ||
      leadsRes.error
    ) {
      console.error(
        '[QParche][AdminDashboardQuery]',
        conversationsRes.error || requestsRes.error || eventsRes.error || leadsRes.error
      );
      res.writeHead(500, headers);
      res.end(
        JSON.stringify({
          error:
            'Error al consultar estadísticas en Supabase. Verifica que la migración SQL se haya ejecutado.',
        })
      );
      return;
    }

    const conversations = conversationsRes.data || [];
    const requests = requestsRes.data || [];
    const events = eventsRes.data || [];
    const leads = leadsRes.data || [];
    const todayReqs = todayReqRes.data || [];
    const monthReqs = monthReqRes.data || [];

    // A. Overview metrics
    const conversationsStarted = conversations.length;
    const messagesSentToAssistant = requests.length;

    const sessionSet = new Set<string>();
    for (const c of conversations) {
      if (c.session_hash) sessionSet.add(c.session_hash);
    }
    for (const r of requests) {
      if (r.session_hash) sessionSet.add(r.session_hash);
    }
    for (const e of events) {
      if (e.session_hash) sessionSet.add(e.session_hash);
    }
    const uniqueSessionsEstimated = sessionSet.size;

    let successfulQueries = 0;
    let failedQueries = 0;
    let rateLimitedQueries = 0;
    let totalPromptTokens = 0;
    let totalOutputTokens = 0;
    let totalTokens = 0;
    let totalLatency = 0;
    let latencyCount = 0;

    for (const r of requests) {
      if (r.status === 'success') successfulQueries++;
      else if (r.status === 'rate_limited') rateLimitedQueries++;
      else if (r.status === 'error') failedQueries++;

      totalPromptTokens += r.prompt_tokens || 0;
      totalOutputTokens += r.output_tokens || 0;
      totalTokens += r.total_tokens || 0;
      if (typeof r.latency_ms === 'number' && r.latency_ms > 0) {
        totalLatency += r.latency_ms;
        latencyCount++;
      }
    }

    const whatsappClickEvents = events.filter(
      (e) => e.event_type === 'whatsapp_clicked'
    );
    const assistantOpenedCount = events.filter(
      (e) => e.event_type === 'assistant_opened'
    ).length;

    const conversationsWithWhatsapp = conversations.filter(
      (c) => c.whatsapp_clicked
    ).length;
    const whatsappConversionPct =
      conversationsStarted > 0
        ? Number(((conversationsWithWhatsapp / conversationsStarted) * 100).toFixed(1))
        : 0;

    // B. Time-series maps (daily, weekly, monthly)
    type BucketEntry = {
      key: string;
      requests: number;
      success: number;
      failed: number;
      rateLimited: number;
      promptTokens: number;
      outputTokens: number;
      totalTokens: number;
      whatsappClicks: number;
    };

    const dailyMap = new Map<string, BucketEntry>();
    const weeklyMap = new Map<string, BucketEntry>();
    const monthlyMap = new Map<string, BucketEntry>();

    const ensureBucket = (map: Map<string, BucketEntry>, key: string): BucketEntry => {
      let existing = map.get(key);
      if (!existing) {
        existing = {
          key,
          requests: 0,
          success: 0,
          failed: 0,
          rateLimited: 0,
          promptTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
          whatsappClicks: 0,
        };
        map.set(key, existing);
      }
      return existing;
    };

    for (const r of requests) {
      const dayKey = toBogotaDateKey(r.created_at);
      const weekKey = toBogotaWeekKey(r.created_at);
      const monthKey = dayKey.slice(0, 7);

      for (const [m, k] of [
        [dailyMap, dayKey],
        [weeklyMap, weekKey],
        [monthlyMap, monthKey],
      ] as const) {
        const b = ensureBucket(m, k);
        b.requests += 1;
        if (r.status === 'success') b.success += 1;
        else if (r.status === 'rate_limited') b.rateLimited += 1;
        else if (r.status === 'error') b.failed += 1;
        b.promptTokens += r.prompt_tokens || 0;
        b.outputTokens += r.output_tokens || 0;
        b.totalTokens += r.total_tokens || 0;
      }
    }

    for (const ev of whatsappClickEvents) {
      const dayKey = toBogotaDateKey(ev.created_at);
      const weekKey = toBogotaWeekKey(ev.created_at);
      const monthKey = dayKey.slice(0, 7);
      ensureBucket(dailyMap, dayKey).whatsappClicks += 1;
      ensureBucket(weeklyMap, weekKey).whatsappClicks += 1;
      ensureBucket(monthlyMap, monthKey).whatsappClicks += 1;
    }

    const sortByKey = (map: Map<string, BucketEntry>) =>
      Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));

    // Product & category aggregation
    const productCounts = new Map<
      string,
      { productId: string; name: string; team: string; category: string; count: number }
    >();
    const categoryCounts = new Map<string, number>();

    for (const ev of events) {
      if (ev.event_type === 'product_consulted' && ev.product_id) {
        const catalogItem = CATALOG_BY_ID.get(ev.product_id);
        const existing = productCounts.get(ev.product_id) || {
          productId: ev.product_id,
          name: catalogItem?.name || ev.product_id,
          team: catalogItem?.team || ev.team || 'Sin escudería',
          category: catalogItem?.category || ev.category || 'f1',
          count: 0,
        };
        existing.count += 1;
        productCounts.set(ev.product_id, existing);

        const cat = existing.category;
        categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
      }
    }

    const topProducts = Array.from(productCounts.values()).sort(
      (a, b) => b.count - a.count
    );
    const topCategories = Array.from(categoryCounts.entries())
      .map(([category, count]) => ({
        category: category === 'personalizado' ? 'Diseño Personalizado' : 'Fórmula 1',
        count,
      }))
      .sort((a, b) => b.count - a.count);

    // Commercial interests (D)
    const teamCounts = new Map<string, number>();
    const sizeCounts = new Map<string, number>();
    let askedSizesCount = 0;
    let askedPriceCount = 0;
    let askedAvailabilityCount = 0;
    let askedShippingCount = 0;
    let giftCount = 0;
    let personalCount = 0;

    for (const c of conversations) {
      if (Array.isArray(c.mentioned_teams)) {
        for (const t of c.mentioned_teams) {
          teamCounts.set(t, (teamCounts.get(t) || 0) + 1);
        }
      }
      if (c.size_requested) {
        sizeCounts.set(c.size_requested, (sizeCounts.get(c.size_requested) || 0) + 1);
      }
      if (c.asked_sizes) askedSizesCount++;
      if (c.asked_price) askedPriceCount++;
      if (c.asked_availability) askedAvailabilityCount++;
      if (c.asked_shipping) askedShippingCount++;
      if (c.purpose === 'regalo') giftCount++;
      if (c.purpose === 'personal') personalCount++;
    }

    const topTeams = Array.from(teamCounts.entries())
      .map(([team, count]) => ({ team, count }))
      .sort((a, b) => b.count - a.count);

    const sizeDistribution = Array.from(sizeCounts.entries())
      .map(([size, count]) => ({ size, count }))
      .sort((a, b) => b.count - a.count);

    // Errors breakdown
    const errorCounts = new Map<string, number>();
    for (const r of requests) {
      if (r.status === 'error' || r.status === 'rate_limited') {
        const code = r.error_code || 'UNKNOWN_ERROR';
        errorCounts.set(code, (errorCounts.get(code) || 0) + 1);
      }
    }
    const errorsBreakdown = Array.from(errorCounts.entries())
      .map(([code, count]) => ({ code, count }))
      .sort((a, b) => b.count - a.count);

    // AI usage by model (F)
    const modelMap = new Map<
      string,
      {
        model: string;
        requests: number;
        successCount: number;
        errorCount: number;
        rateLimitedCount: number;
        promptTokens: number;
        outputTokens: number;
        totalTokens: number;
      }
    >();

    for (const r of requests) {
      const mKey = r.model_used || 'sin_modelo';
      let entry = modelMap.get(mKey);
      if (!entry) {
        entry = {
          model: mKey,
          requests: 0,
          successCount: 0,
          errorCount: 0,
          rateLimitedCount: 0,
          promptTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
        };
        modelMap.set(mKey, entry);
      }
      entry.requests += 1;
      if (r.status === 'success') entry.successCount += 1;
      else if (r.status === 'rate_limited') entry.rateLimitedCount += 1;
      else if (r.status === 'error') entry.errorCount += 1;

      entry.promptTokens += r.prompt_tokens || 0;
      entry.outputTokens += r.output_tokens || 0;
      entry.totalTokens += r.total_tokens || 0;
    }

    const aiByModel = Array.from(modelMap.values())
      .map((m) => {
        const estimatedCostUsd =
          limits.inputCostPer1mUsd !== null && limits.outputCostPer1mUsd !== null
            ? Number(
                (
                  (m.promptTokens / 1_000_000) * limits.inputCostPer1mUsd +
                  (m.outputTokens / 1_000_000) * limits.outputCostPer1mUsd
                ).toFixed(6)
              )
            : null;
        return {
          ...m,
          avgTokensPerRequest:
            m.successCount > 0 ? Math.round(m.totalTokens / m.successCount) : 0,
          estimatedCostUsd,
        };
      })
      .sort((a, b) => b.requests - a.requests);

    const summarizeTokens = (rows: Array<{ status: string; prompt_tokens: number; output_tokens: number; total_tokens: number }>) => ({
      requests: rows.length,
      successRequests: rows.filter((r) => r.status === 'success').length,
      promptTokens: rows.reduce((acc, r) => acc + (r.prompt_tokens || 0), 0),
      outputTokens: rows.reduce((acc, r) => acc + (r.output_tokens || 0), 0),
      totalTokens: rows.reduce((acc, r) => acc + (r.total_tokens || 0), 0),
    });

    res.writeHead(200, headers);
    res.end(
      JSON.stringify({
        businessId,
        adminEmail: auth.admin.email,
        range: {
          preset: range,
          from: fromIso,
          to: toIso,
        },
        overview: {
          conversationsStarted,
          messagesSentToAssistant,
          uniqueSessionsEstimated,
          assistantOpenedCount,
          successfulQueries,
          failedQueries,
          rateLimitedQueries,
          promptTokens: totalPromptTokens,
          outputTokens: totalOutputTokens,
          totalTokens,
          avgTokensPerSuccessQuery:
            successfulQueries > 0 ? Math.round(totalTokens / successfulQueries) : 0,
          avgLatencyMs: latencyCount > 0 ? Math.round(totalLatency / latencyCount) : 0,
          whatsappClicks: whatsappClickEvents.length,
          conversationsWithWhatsapp,
          whatsappConversionPct,
          contactsRegistered: leads.length,
        },
        charts: {
          daily: sortByKey(dailyMap),
          weekly: sortByKey(weeklyMap),
          monthly: sortByKey(monthlyMap),
          topProducts,
          topCategories,
          errorsBreakdown,
        },
        interests: {
          topTeams,
          sizeDistribution,
          topics: {
            tallas: askedSizesCount,
            precios: askedPriceCount,
            regalos: giftCount,
            usoPersonal: personalCount,
            disponibilidad: askedAvailabilityCount,
            envios: askedShippingCount,
          },
        },
        aiConsumption: {
          byModel: aiByModel,
          today: summarizeTokens(todayReqs),
          month: summarizeTokens(monthReqs),
          pricingConfigured:
            limits.inputCostPer1mUsd !== null && limits.outputCostPer1mUsd !== null,
          inputCostPer1mUsd: limits.inputCostPer1mUsd,
          outputCostPer1mUsd: limits.outputCostPer1mUsd,
        },
        limits,
      })
    );
  } catch (err) {
    console.error('[QParche][AdminDashboard]', err);
    if (!res.headersSent) {
      res.writeHead(500, headers);
    }
    res.end(JSON.stringify({ error: 'Error inesperado cargando analíticas.' }));
  }
}
