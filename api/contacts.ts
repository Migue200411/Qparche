import crypto from 'node:crypto';
import type { ServerResponse } from 'node:http';
import { CATALOG_BY_ID, VALID_SIZES } from './_lib/businessConfig.js';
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
import { enforceRateLimit } from './_lib/rateLimiter.js';
import { getSupabaseAdmin } from './_lib/supabaseAdmin.js';
import { recordCommercialEvent } from './_lib/telemetry.js';

export default async function handler(
  req: VercelNodeRequest,
  res: ServerResponse
): Promise<void> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  try {
    if ((req.method || 'GET') !== 'POST') {
      res.writeHead(405, { ...headers, Allow: 'POST' });
      res.end(JSON.stringify({ error: 'Método no permitido. Usa POST.' }));
      return;
    }

    if (!isOriginAllowed(req.headers)) {
      res.writeHead(403, headers);
      res.end(JSON.stringify({ error: 'Origen no autorizado.' }));
      return;
    }

    let rawBody: unknown;
    try {
      rawBody = await readJsonBody(req, 12 * 1024);
    } catch {
      res.writeHead(400, headers);
      res.end(JSON.stringify({ error: 'JSON inválido en la solicitud.' }));
      return;
    }

    if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
      res.writeHead(400, headers);
      res.end(JSON.stringify({ error: 'Cuerpo inválido.' }));
      return;
    }

    const payload = rawBody as Record<string, unknown>;

    if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
      res.writeHead(400, headers);
      res.end(JSON.stringify({ error: 'Solicitud rechazada.' }));
      return;
    }

    const businessId = getDefaultBusinessId();
    const visitorHash = getVisitorFingerprint(req.headers, req.socket?.remoteAddress);

    // Rate-limit contact submissions against spam
    const rate = await enforceRateLimit({
      businessId,
      visitorHash: `lead-${visitorHash}`,
      hourlyVisitorLimit: 8,
      dailyGlobalLimit: 200,
      burstMinuteLimit: 3,
    });

    if (!rate.allowed) {
      res.writeHead(rate.store === 'misconfigured' ? 503 : 429, headers);
      res.end(
        JSON.stringify({
          error:
            rate.error ||
            'Demasiados intentos en poco tiempo. Puedes escribirnos directo por WhatsApp.',
        })
      );
      return;
    }

    if (payload.consentGiven !== true) {
      res.writeHead(400, headers);
      res.end(
        JSON.stringify({
          error:
            'Debes aceptar expresamente el tratamiento de tus datos personales para registrar tu contacto.',
        })
      );
      return;
    }

    const contactName =
      typeof payload.contactName === 'string'
        ? sanitizeText(payload.contactName).slice(0, 80)
        : '';
    const contactPhone =
      typeof payload.contactPhone === 'string'
        ? sanitizeText(payload.contactPhone).slice(0, 30)
        : '';

    if (contactName.length < 2) {
      res.writeHead(400, headers);
      res.end(JSON.stringify({ error: 'Ingresa tu nombre (mínimo 2 caracteres).' }));
      return;
    }

    const digitsOnly = contactPhone.replace(/\D/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      res.writeHead(400, headers);
      res.end(
        JSON.stringify({
          error: 'Ingresa un número de teléfono o WhatsApp válido (7 a 15 dígitos).',
        })
      );
      return;
    }

    const rawProductId =
      typeof payload.interestedProductId === 'string'
        ? payload.interestedProductId.trim()
        : '';
    const catalogItem = rawProductId ? CATALOG_BY_ID.get(rawProductId) : undefined;
    const interestedProductName = catalogItem
      ? catalogItem.name
      : typeof payload.interestedProductName === 'string'
      ? sanitizeText(payload.interestedProductName).slice(0, 120)
      : 'Por definir con el vendedor';

    const rawSize =
      typeof payload.preferredSize === 'string'
        ? payload.preferredSize.trim().toUpperCase()
        : '';
    const preferredSize = VALID_SIZES.has(rawSize) ? rawSize : null;

    const notes =
      typeof payload.notes === 'string'
        ? sanitizeText(payload.notes).slice(0, 300)
        : null;

    const rawSessionId =
      typeof payload.sessionId === 'string' && payload.sessionId.trim()
        ? payload.sessionId.trim().slice(0, 80)
        : visitorHash;
    const sessionHash = hashAnonymousId(rawSessionId, 'session');
    const conversationId = isValidUuid(payload.conversationId)
      ? payload.conversationId
      : null;

    const supabase = getSupabaseAdmin();
    if (!supabase.configured || !supabase.client) {
      res.writeHead(503, headers);
      res.end(
        JSON.stringify({
          error:
            'El registro de contactos en base de datos aún no está configurado en el servidor. Puedes escribirnos directamente por WhatsApp.',
        })
      );
      return;
    }

    const { data, error } = await supabase.client
      .from('commercial_leads')
      .insert({
        business_id: businessId,
        conversation_id: conversationId,
        session_hash: sessionHash,
        contact_name: contactName,
        contact_phone: contactPhone,
        interested_product_id: catalogItem?.id || null,
        interested_product_name: interestedProductName,
        preferred_size: preferredSize,
        notes,
        status: 'nuevo',
        consent_given: true,
        consent_text_version: 'ley1581-co-v1',
        consent_at: new Date().toISOString(),
        retention_until: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
      })
      .select('id, created_at')
      .single();

    if (error || !data) {
      console.error('[QParche][ContactsInsert]', error);
      res.writeHead(500, headers);
      res.end(
        JSON.stringify({
          error:
            'No pudimos guardar tus datos en este momento. Usa el botón de WhatsApp para contactarnos.',
        })
      );
      return;
    }

    await recordCommercialEvent({
      businessId,
      eventId: `lead-${data.id || crypto.randomUUID()}`,
      eventType: 'contact_registered',
      sessionHash,
      conversationId,
      productId: catalogItem?.id || null,
      metadata: {
        consentVersion: 'ley1581-co-v1',
      },
    });

    res.writeHead(201, headers);
    res.end(
      JSON.stringify({
        ok: true,
        leadId: data.id,
        createdAt: data.created_at,
      })
    );
  } catch (err) {
    console.error('[QParche][ContactsHandler]', err);
    if (!res.headersSent) {
      res.writeHead(500, headers);
    }
    res.end(JSON.stringify({ error: 'Error inesperado al registrar el contacto.' }));
  }
}
