import type { ServerResponse } from 'node:http';
import { verifyAdminRequest } from '../_lib/adminAuth.js';
import {
  isValidUuid,
  readJsonBody,
  sanitizeText,
  type VercelNodeRequest,
} from '../_lib/env.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

const VALID_LEAD_STATUSES = new Set([
  'nuevo',
  'contactado',
  'en_proceso',
  'cerrado',
  'descartado',
]);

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

    if (method === 'GET') {
      const statusFilter = params.get('status') || '';
      const search = (params.get('search') || '').trim().toLowerCase();

      let query = client
        .from('commercial_leads')
        .select('*')
        .eq('business_id', businessId)
        .order('created_at', { ascending: false })
        .limit(200);

      if (statusFilter && VALID_LEAD_STATUSES.has(statusFilter)) {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;
      if (error) {
        console.error('[QParche][AdminContactsGet]', error);
        res.writeHead(500, headers);
        res.end(JSON.stringify({ error: 'Error al consultar contactos comerciales.' }));
        return;
      }

      let leads = data || [];
      if (search) {
        leads = leads.filter(
          (l) =>
            String(l.contact_name || '').toLowerCase().includes(search) ||
            String(l.contact_phone || '').toLowerCase().includes(search) ||
            String(l.interested_product_name || '').toLowerCase().includes(search)
        );
      }

      res.writeHead(200, headers);
      res.end(JSON.stringify({ leads }));
      return;
    }

    if (method === 'PATCH') {
      const rawBody = await readJsonBody(req, 8 * 1024);
      if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ error: 'Cuerpo inválido.' }));
        return;
      }

      const body = rawBody as Record<string, unknown>;
      if (!isValidUuid(body.id)) {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ error: 'ID de contacto inválido.' }));
        return;
      }

      const updates: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };

      if (typeof body.status === 'string') {
        if (!VALID_LEAD_STATUSES.has(body.status)) {
          res.writeHead(400, headers);
          res.end(JSON.stringify({ error: 'Estado de seguimiento inválido.' }));
          return;
        }
        updates.status = body.status;
      }

      if (typeof body.sellerNotes === 'string') {
        updates.seller_notes = sanitizeText(body.sellerNotes).slice(0, 500);
      }

      const { data, error } = await client
        .from('commercial_leads')
        .update(updates)
        .eq('id', body.id)
        .eq('business_id', businessId)
        .select('*')
        .single();

      if (error || !data) {
        res.writeHead(500, headers);
        res.end(JSON.stringify({ error: 'No se pudo actualizar el contacto.' }));
        return;
      }

      res.writeHead(200, headers);
      res.end(JSON.stringify({ ok: true, lead: data }));
      return;
    }

    if (method === 'DELETE') {
      const id = params.get('id');
      if (!isValidUuid(id)) {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ error: 'ID de contacto inválido.' }));
        return;
      }

      const { error } = await client
        .from('commercial_leads')
        .delete()
        .eq('id', id)
        .eq('business_id', businessId);

      if (error) {
        res.writeHead(500, headers);
        res.end(JSON.stringify({ error: 'No se pudo eliminar el contacto.' }));
        return;
      }

      res.writeHead(200, headers);
      res.end(JSON.stringify({ ok: true, deletedId: id }));
      return;
    }

    res.writeHead(405, { ...headers, Allow: 'GET, PATCH, DELETE' });
    res.end(JSON.stringify({ error: 'Método no permitido.' }));
  } catch (err) {
    console.error('[QParche][AdminContactsHandler]', err);
    if (!res.headersSent) {
      res.writeHead(500, headers);
    }
    res.end(JSON.stringify({ error: 'Error inesperado en gestión de contactos.' }));
  }
}
