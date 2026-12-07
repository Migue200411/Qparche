import type { ServerResponse } from 'node:http';
import { verifyAdminRequest } from '../_lib/adminAuth.js';
import { isValidUuid, type VercelNodeRequest } from '../_lib/env.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

function parseQuery(reqUrl: string | undefined): URLSearchParams {
  if (!reqUrl) return new URLSearchParams();
  const idx = reqUrl.indexOf('?');
  return idx >= 0 ? new URLSearchParams(reqUrl.slice(idx + 1)) : new URLSearchParams();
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
    const params = parseQuery(req.url);

    if (method === 'DELETE') {
      const id = params.get('id');
      if (!isValidUuid(id)) {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ error: 'ID de conversación inválido.' }));
        return;
      }

      await client
        .from('ai_messages')
        .delete()
        .eq('conversation_id', id)
        .eq('business_id', businessId);

      const { error } = await client
        .from('ai_conversations')
        .delete()
        .eq('id', id)
        .eq('business_id', businessId);

      if (error) {
        res.writeHead(500, headers);
        res.end(JSON.stringify({ error: 'No se pudo eliminar la conversación.' }));
        return;
      }

      res.writeHead(200, headers);
      res.end(JSON.stringify({ ok: true, deletedId: id }));
      return;
    }

    if (method !== 'GET') {
      res.writeHead(405, { ...headers, Allow: 'GET, DELETE' });
      res.end(JSON.stringify({ error: 'Método no permitido.' }));
      return;
    }

    // Detail mode: return stored messages ONLY if consent_given = true
    const detailId = params.get('id');
    if (detailId) {
      if (!isValidUuid(detailId)) {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ error: 'ID inválido.' }));
        return;
      }

      const { data: conv, error: convErr } = await client
        .from('ai_conversations')
        .select('*')
        .eq('id', detailId)
        .eq('business_id', businessId)
        .maybeSingle();

      if (convErr || !conv) {
        res.writeHead(404, headers);
        res.end(JSON.stringify({ error: 'Conversación no encontrada.' }));
        return;
      }

      let messages: Array<Record<string, unknown>> = [];
      if (conv.consent_given) {
        const { data: msgRows } = await client
          .from('ai_messages')
          .select(
            'id, role, content, recommended_product_ids, model_used, prompt_tokens, output_tokens, total_tokens, created_at'
          )
          .eq('conversation_id', detailId)
          .eq('business_id', businessId)
          .order('created_at', { ascending: true });
        messages = msgRows || [];
      }

      res.writeHead(200, headers);
      res.end(
        JSON.stringify({
          conversation: conv,
          messages,
        })
      );
      return;
    }

    // List mode
    const consentOnly = params.get('consentOnly') !== 'false';
    const statusFilter = params.get('status') || '';
    const whatsappOnly = params.get('whatsappOnly') === 'true';
    const search = (params.get('search') || '').trim().toLowerCase();

    let query = client
      .from('ai_conversations')
      .select(
        'id, session_hash, status, primary_product_id, mentioned_product_ids, mentioned_teams, purpose, size_requested, whatsapp_clicked, consent_given, consent_at, expires_at, message_count, prompt_tokens, output_tokens, total_tokens, model_used, started_at, last_activity_at'
      )
      .eq('business_id', businessId)
      .order('last_activity_at', { ascending: false })
      .limit(100);

    if (consentOnly) {
      query = query.eq('consent_given', true);
    }
    if (statusFilter && ['active', 'finalized', 'error', 'rate_limited'].includes(statusFilter)) {
      query = query.eq('status', statusFilter);
    }
    if (whatsappOnly) {
      query = query.eq('whatsapp_clicked', true);
    }

    const { data: rows, error } = await query;
    if (error) {
      console.error('[QParche][AdminConversations]', error);
      res.writeHead(500, headers);
      res.end(JSON.stringify({ error: 'Error consultando conversaciones.' }));
      return;
    }

    let filtered = rows || [];
    if (search) {
      filtered = filtered.filter((row) => {
        const idMatch = String(row.id).toLowerCase().includes(search);
        const teamMatch = Array.isArray(row.mentioned_teams)
          ? row.mentioned_teams.some((t: string) => t.toLowerCase().includes(search))
          : false;
        const prodMatch = Array.isArray(row.mentioned_product_ids)
          ? row.mentioned_product_ids.some((p: string) => p.toLowerCase().includes(search))
          : false;
        return idMatch || teamMatch || prodMatch;
      });
    }

    res.writeHead(200, headers);
    res.end(
      JSON.stringify({
        conversations: filtered,
      })
    );
  } catch (err) {
    console.error('[QParche][AdminConversationsHandler]', err);
    if (!res.headersSent) {
      res.writeHead(500, headers);
    }
    res.end(JSON.stringify({ error: 'Error inesperado en conversaciones.' }));
  }
}
