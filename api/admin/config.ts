import type { ServerResponse } from 'node:http';
import { verifyAdminRequest } from '../_lib/adminAuth.js';
import {
  getEnvDefaultLimits,
  invalidateBusinessConfigCache,
  resolveBusinessLimits,
} from '../_lib/businessConfig.js';
import { readJsonBody, sanitizeText, type VercelNodeRequest } from '../_lib/env.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

function validateIntRange(
  val: unknown,
  min: number,
  max: number
): number | null {
  if (typeof val !== 'number' || !Number.isInteger(val)) return null;
  if (val < min || val > max) return null;
  return val;
}

function validateNullableNonNegativeNumber(val: unknown): number | null | undefined {
  if (val === null || val === '') return null;
  if (typeof val === 'number' && Number.isFinite(val) && val >= 0 && val <= 1000) {
    return val;
  }
  return undefined;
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
    const method = req.method || 'GET';

    if (method === 'GET') {
      const [effectiveLimits, envDefaults] = await Promise.all([
        resolveBusinessLimits(businessId),
        Promise.resolve(getEnvDefaultLimits()),
      ]);

      res.writeHead(200, headers);
      res.end(
        JSON.stringify({
          businessId,
          limits: effectiveLimits,
          envDefaults,
        })
      );
      return;
    }

    if (method === 'PUT') {
      const rawBody = await readJsonBody(req, 12 * 1024);
      if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ error: 'Cuerpo inválido.' }));
        return;
      }

      const body = rawBody as Record<string, unknown>;
      const rateLimitHourly = validateIntRange(body.rateLimitHourly, 1, 1000);
      const rateLimitDailyGlobal = validateIntRange(body.rateLimitDailyGlobal, 1, 100000);
      const maxOutputTokens = validateIntRange(body.maxOutputTokens, 100, 4096);
      const maxInputChars = validateIntRange(body.maxInputChars, 100, 4000);
      const maxHistoryMessages = validateIntRange(body.maxHistoryMessages, 2, 30);
      const retentionDays = validateIntRange(body.retentionDays, 1, 365);

      if (
        rateLimitHourly === null ||
        rateLimitDailyGlobal === null ||
        maxOutputTokens === null ||
        maxInputChars === null ||
        maxHistoryMessages === null ||
        retentionDays === null
      ) {
        res.writeHead(400, headers);
        res.end(
          JSON.stringify({
            error: 'Uno o más límites numéricos están fuera del rango permitido.',
          })
        );
        return;
      }

      const inputCost = validateNullableNonNegativeNumber(body.inputCostPer1mUsd);
      const outputCost = validateNullableNonNegativeNumber(body.outputCostPer1mUsd);
      if (inputCost === undefined || outputCost === undefined) {
        res.writeHead(400, headers);
        res.end(
          JSON.stringify({
            error: 'Las tarifas por millón de tokens deben ser números positivos o vacíos.',
          })
        );
        return;
      }

      const geminiModelRaw =
        typeof body.geminiModel === 'string' && body.geminiModel.trim()
          ? body.geminiModel.trim().replace(/^models\//, '').slice(0, 80)
          : 'auto';

      const extraInstructions =
        typeof body.systemInstructionsExtra === 'string' &&
        body.systemInstructionsExtra.trim()
          ? sanitizeText(body.systemInstructionsExtra).slice(0, 600)
          : null;

      const { error } = await client.from('business_configs').upsert(
        {
          business_id: businessId,
          gemini_model: geminiModelRaw,
          rate_limit_hourly: rateLimitHourly,
          rate_limit_daily_global: rateLimitDailyGlobal,
          max_output_tokens: maxOutputTokens,
          max_input_chars: maxInputChars,
          max_history_messages: maxHistoryMessages,
          retention_days: retentionDays,
          input_cost_per_1m_usd: inputCost,
          output_cost_per_1m_usd: outputCost,
          system_instructions_extra: extraInstructions,
          updated_at: new Date().toISOString(),
          updated_by: auth.admin.email,
        },
        { onConflict: 'business_id' }
      );

      if (error) {
        console.error('[QParche][AdminConfigPut]', error);
        res.writeHead(500, headers);
        res.end(JSON.stringify({ error: 'No se pudo guardar la configuración.' }));
        return;
      }

      invalidateBusinessConfigCache(businessId);
      const updated = await resolveBusinessLimits(businessId);

      res.writeHead(200, headers);
      res.end(JSON.stringify({ ok: true, limits: updated }));
      return;
    }

    if (method === 'POST') {
      const rawBody = await readJsonBody(req, 4 * 1024);
      const body =
        rawBody && typeof rawBody === 'object'
          ? (rawBody as Record<string, unknown>)
          : {};

      if (body.action !== 'cleanup_expired') {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ error: 'Acción inválida.' }));
        return;
      }

      const { data, error } = await client.rpc('cleanup_expired_assistant_data', {
        target_business_id: businessId,
      });

      if (error) {
        console.error('[QParche][CleanupExpired]', error);
        res.writeHead(500, headers);
        res.end(
          JSON.stringify({
            error:
              'No se pudo ejecutar la limpieza automática. Verifica la función SQL cleanup_expired_assistant_data.',
          })
        );
        return;
      }

      res.writeHead(200, headers);
      res.end(JSON.stringify({ ok: true, result: data?.[0] || data }));
      return;
    }

    res.writeHead(405, { ...headers, Allow: 'GET, PUT, POST' });
    res.end(JSON.stringify({ error: 'Método no permitido.' }));
  } catch (err) {
    console.error('[QParche][AdminConfigHandler]', err);
    if (!res.headersSent) {
      res.writeHead(500, headers);
    }
    res.end(JSON.stringify({ error: 'Error inesperado en configuración.' }));
  }
}
