const SESSION_STORAGE_KEY = 'qparche_ai_session_id';

export function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateAnonymousSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && existing.length >= 8) {
      return existing;
    }
    const created = createUuid();
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return createUuid();
  }
}

export function trackCommercialEvent(params: {
  eventType: 'assistant_opened' | 'product_consulted' | 'whatsapp_clicked';
  eventId?: string;
  sessionId: string;
  conversationId?: string;
  productId?: string;
  metadata?: Record<string, unknown>;
}): void {
  try {
    const payload = JSON.stringify({
      eventId: params.eventId || `${params.eventType}-${createUuid()}`,
      eventType: params.eventType,
      sessionId: params.sessionId,
      conversationId: params.conversationId,
      productId: params.productId,
      metadata: params.metadata || {},
    });

    if (
      params.eventType === 'whatsapp_clicked' &&
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function'
    ) {
      const blob = new Blob([payload], { type: 'application/json' });
      const sent = navigator.sendBeacon('/api/events', blob);
      if (sent) return;
    }

    void fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Never block storefront or WhatsApp flows if telemetry fails
    });
  } catch {
    // Non-blocking
  }
}

export async function revokeConversationConsent(params: {
  sessionId: string;
  conversationId: string;
}): Promise<{ ok: boolean; deletedMessages: number }> {
  const res = await fetch('/api/events', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'revoke_consent',
      sessionId: params.sessionId,
      conversationId: params.conversationId,
    }),
  });
  if (!res.ok) {
    throw new Error('No se pudo retirar el consentimiento en este momento.');
  }
  return (await res.json()) as { ok: boolean; deletedMessages: number };
}

export async function submitCommercialContact(params: {
  sessionId: string;
  conversationId?: string;
  contactName: string;
  contactPhone: string;
  interestedProductId?: string;
  interestedProductName?: string;
  preferredSize?: string;
  notes?: string;
  consentGiven: boolean;
  website?: string;
}): Promise<{ ok: boolean; leadId?: string; error?: string }> {
  const res = await fetch('/api/contacts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as { ok?: boolean; leadId?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'No fue posible registrar tu contacto.');
  }
  return {
    ok: true,
    leadId: data.leadId,
  };
}
