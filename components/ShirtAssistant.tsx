import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Send,
  Loader2,
  MessageCircle,
  CheckCircle2,
  RotateCcw,
  ClipboardCheck,
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  ShoppingBag,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  ALL_CATALOG_ITEMS,
  CATALOG_BY_ID,
  STORE_CONFIG,
  CatalogItem,
} from '../data/storeCatalog';
import {
  createUuid,
  getOrCreateAnonymousSessionId,
  revokeConversationConsent,
  submitCommercialContact,
  trackCommercialEvent,
} from '../services/analyticsClient';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  recommendedProductIds?: string[];
  needsSellerConfirmation?: string[];
}

interface CollectedPreferences {
  purpose: 'personal' | 'regalo' | null;
  teamOrStyle: string | null;
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL' | null;
  budget: string | null;
  customization: string | null;
  notes: string | null;
}

interface ShirtAssistantProps {
  compact?: boolean;
  onNavigateAway?: () => void;
}

const INITIAL_SUGGESTIONS = [
  'Es para uso personal',
  'Es para un regalo',
  'Me gusta Ferrari o Red Bull',
  'Quiero diseño personalizado ($75.000)',
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "¡Hola! Soy el asesor de Q'Parche. Te ayudo a encontrar tu camiseta ideal según tu estilo, talla y presupuesto. Para empezar: ¿es para uso personal o regalo, y qué escudería de F1 o estilo te llama más la atención?",
};

const MAX_INPUT_CHARS = 600;

const ShirtAssistant: React.FC<ShirtAssistantProps> = ({
  compact = false,
  onNavigateAway,
}) => {
  const [sessionId] = useState<string>(() => getOrCreateAnonymousSessionId());
  const [conversationId, setConversationId] = useState<string>(() => createUuid());
  const [saveConversationConsent, setSaveConversationConsent] = useState(false);
  const [consentRevokeNotice, setConsentRevokeNotice] = useState<string | null>(null);
  const [revokingConsent, setRevokingConsent] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestedReplies, setSuggestedReplies] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [readyToFinalize, setReadyToFinalize] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  const [preferences, setPreferences] = useState<CollectedPreferences>({
    purpose: null,
    teamOrStyle: null,
    size: null,
    budget: null,
    customization: null,
    notes: null,
  });

  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [summarySize, setSummarySize] = useState<string>('Por confirmar con el vendedor');
  const [summaryPurpose, setSummaryPurpose] = useState<string>('Por definir');
  const [summaryTeamStyle, setSummaryTeamStyle] = useState<string>('');
  const [summaryBudget, setSummaryBudget] = useState<string>('');
  const [summaryCustomization, setSummaryCustomization] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerCity, setCustomerCity] = useState<string>('');
  const [summaryNotes, setSummaryNotes] = useState<string>('');
  const [leadConsentGiven, setLeadConsentGiven] = useState(false);
  const [leadSaving, setLeadSaving] = useState(false);
  const [leadSavedMessage, setLeadSavedMessage] = useState<string | null>(null);
  const [leadError, setLeadError] = useState<string | null>(null);

  const [sellerConfirmations, setSellerConfirmations] = useState<string[]>([
    'Confirmar disponibilidad de confección, fecha de entrega y medidas de talla con el vendedor.',
  ]);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const openedTrackedRef = useRef(false);

  useEffect(() => {
    if (chatScrollRef.current && !showSummary) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, loading, showSummary]);

  const ensureInlineOpenedTracked = () => {
    if (compact || openedTrackedRef.current) return;
    openedTrackedRef.current = true;
    trackCommercialEvent({
      eventType: 'assistant_opened',
      eventId: `inline-open-${sessionId}`,
      sessionId,
      conversationId,
      metadata: { placement: 'inline_home' },
    });
  };

  const syncSummaryFromPreferences = (
    prefs: CollectedPreferences,
    recommendedIds: string[],
    confirmations: string[]
  ) => {
    setPreferences(prefs);
    if (recommendedIds.length > 0 && !selectedProductId) {
      setSelectedProductId(recommendedIds[0]);
    }
    if (prefs.size) setSummarySize(prefs.size);
    if (prefs.purpose === 'personal') setSummaryPurpose('Uso personal');
    if (prefs.purpose === 'regalo') setSummaryPurpose('Regalo');
    if (prefs.teamOrStyle) setSummaryTeamStyle(prefs.teamOrStyle);
    if (prefs.budget) setSummaryBudget(prefs.budget);
    if (prefs.customization) setSummaryCustomization(prefs.customization);
    if (prefs.notes) setSummaryNotes(prefs.notes);
    if (confirmations.length > 0) {
      setSellerConfirmations(confirmations);
    }
  };

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    const product = CATALOG_BY_ID[productId];
    if (product && !summaryTeamStyle) {
      setSummaryTeamStyle(product.team);
    }
    trackCommercialEvent({
      eventType: 'product_consulted',
      eventId: `pick-${conversationId}-${productId}-${Date.now()}`,
      sessionId,
      conversationId,
      productId,
      metadata: { action: 'selected_in_chat' },
    });
  };

  const handleRevokeConsent = async () => {
    if (revokingConsent) return;
    setRevokingConsent(true);
    setConsentRevokeNotice(null);
    try {
      await revokeConversationConsent({ sessionId, conversationId });
      setSaveConversationConsent(false);
      setConsentRevokeNotice('Historial guardado eliminado.');
    } catch {
      setSaveConversationConsent(false);
      setConsentRevokeNotice('Consentimiento retirado en esta sesión.');
    } finally {
      setRevokingConsent(false);
    }
  };

  const handleSaveCommercialLead = async () => {
    if (leadSaving) return;
    setLeadError(null);
    setLeadSavedMessage(null);

    if (!leadConsentGiven) {
      setLeadError(
        'Marca la casilla de autorización de datos personales antes de guardar tu contacto.'
      );
      return;
    }
    if (customerName.trim().length < 2) {
      setLeadError('Ingresa tu nombre para que podamos contactarte.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 7) {
      setLeadError('Ingresa un número de teléfono o WhatsApp válido.');
      return;
    }

    setLeadSaving(true);
    try {
      const product = selectedProductId ? CATALOG_BY_ID[selectedProductId] : undefined;
      await submitCommercialContact({
        sessionId,
        conversationId,
        contactName: customerName.trim(),
        contactPhone: customerPhone.trim(),
        interestedProductId: product?.id || undefined,
        interestedProductName:
          product?.name || summaryTeamStyle.trim() || 'Por definir con el vendedor',
        preferredSize:
          summarySize !== 'Por confirmar con el vendedor' ? summarySize : undefined,
        notes: [customerCity.trim(), summaryNotes.trim()].filter(Boolean).join(' · ') || undefined,
        consentGiven: true,
        website: honeypot,
      });
      setLeadSavedMessage(
        "Contacto guardado con autorización. Un asesor de Q'Parche te escribirá pronto."
      );
    } catch (err) {
      setLeadError(
        err instanceof Error
          ? err.message
          : 'No pudimos guardar tu contacto. Usa el botón de WhatsApp.'
      );
    } finally {
      setLeadSaving(false);
    }
  };

  const sendMessage = async (rawText: string) => {
    ensureInlineOpenedTracked();
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;
    if (trimmed.length > MAX_INPUT_CHARS) {
      setError(`El mensaje no puede superar los ${MAX_INPUT_CHARS} caracteres.`);
      return;
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setError(null);
    setConsentRevokeNotice(null);
    setLoading(true);

    try {
      const apiMessages = nextMessages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          website: honeypot,
          sessionId,
          conversationId,
          requestId: createUuid(),
          saveConversationConsent,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || 'No se pudo consultar el asistente en este momento.');
        setLoading(false);
        return;
      }

      const recommendedIds = Array.isArray(data.recommendedProductIds)
        ? (data.recommendedProductIds as string[]).filter((id) => Boolean(CATALOG_BY_ID[id]))
        : [];
      const confirmations = Array.isArray(data.needsSellerConfirmation)
        ? (data.needsSellerConfirmation as string[])
        : [];

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content:
          typeof data.reply === 'string' && data.reply.trim()
            ? data.reply
            : 'Cuéntame un poco más sobre tus gustos y talla para recomendarte una opción.',
        recommendedProductIds: recommendedIds,
        needsSellerConfirmation: confirmations,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (Array.isArray(data.suggestedReplies) && data.suggestedReplies.length > 0) {
        setSuggestedReplies(data.suggestedReplies);
      }

      if (data.collectedPreferences) {
        const merged: CollectedPreferences = {
          purpose: data.collectedPreferences.purpose ?? preferences.purpose,
          teamOrStyle: data.collectedPreferences.teamOrStyle ?? preferences.teamOrStyle,
          size: data.collectedPreferences.size ?? preferences.size,
          budget: data.collectedPreferences.budget ?? preferences.budget,
          customization:
            data.collectedPreferences.customization ?? preferences.customization,
          notes: data.collectedPreferences.notes ?? preferences.notes,
        };
        syncSummaryFromPreferences(merged, recommendedIds, confirmations);
      } else if (recommendedIds.length > 0) {
        syncSummaryFromPreferences(preferences, recommendedIds, confirmations);
      }

      if (data.readyToFinalize) {
        setReadyToFinalize(true);
      }
    } catch {
      setError('No pudimos conectarnos con el servidor del asistente. Verifica tu conexión.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setConversationId(createUuid());
    setSaveConversationConsent(false);
    setConsentRevokeNotice(null);
    setMessages([INITIAL_MESSAGE]);
    setInput('');
    setError(null);
    setSuggestedReplies(INITIAL_SUGGESTIONS);
    setReadyToFinalize(false);
    setShowSummary(false);
    setSelectedProductId('');
    setSummarySize('Por confirmar con el vendedor');
    setSummaryPurpose('Por definir');
    setSummaryTeamStyle('');
    setSummaryBudget('');
    setSummaryCustomization('');
    setCustomerName('');
    setCustomerPhone('');
    setCustomerCity('');
    setSummaryNotes('');
    setLeadConsentGiven(false);
    setLeadSavedMessage(null);
    setLeadError(null);
    setPreferences({
      purpose: null,
      teamOrStyle: null,
      size: null,
      budget: null,
      customization: null,
      notes: null,
    });
  };

  const chosenProduct: CatalogItem | undefined = selectedProductId
    ? CATALOG_BY_ID[selectedProductId]
    : undefined;

  const buildWhatsappMessage = (): string => {
    const lines: string[] = [
      "Hola Q'Parche, armé mi solicitud con el asistente web:",
      '',
      `Producto: ${
        chosenProduct
          ? `${chosenProduct.name} ($${chosenProduct.priceCop.toLocaleString('es-CO')} COP)`
          : 'Por definir con el vendedor'
      }`,
      `Talla: ${summarySize || 'Por confirmar con el vendedor'}`,
      `Uso: ${summaryPurpose || 'Por definir'}`,
      `Escudería / estilo preferido: ${summaryTeamStyle || 'No especificado'}`,
      `Presupuesto aproximado: ${summaryBudget || 'No especificado'}`,
      `Personalización (nombre y número): ${summaryCustomization || 'Por definir'}`,
    ];

    if (customerName.trim()) {
      lines.push(`Nombre de contacto: ${customerName.trim()}`);
    }
    if (customerCity.trim()) {
      lines.push(`Ciudad / barrio: ${customerCity.trim()}`);
    }
    if (summaryNotes.trim()) {
      lines.push(`Notas adicionales: ${summaryNotes.trim()}`);
    }

    lines.push(
      '',
      'Solicito confirmación de disponibilidad, tiempo de confección y entrega.'
    );

    return lines.join('\n');
  };

  const whatsappUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    buildWhatsappMessage()
  )}`;

  const hasUserMessages = messages.some((m) => m.role === 'user');

  return (
    <div className="rounded-3xl border border-slate-300/90 bg-white shadow-[0_20px_55px_rgba(15,23,42,0.10)] overflow-hidden flex flex-col">
      {/* Header del Asistente */}
      <div className="px-4 sm:px-6 py-4 bg-slate-900 border-b-2 border-[#E10600] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[#E10600]/20 border border-[#E10600]/50 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#E10600]" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-extrabold text-white text-base sm:text-lg uppercase italic tracking-tight truncate">
              Asesor Q&apos;Parche IA
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-300 font-medium truncate">
              Recomendaciones reales del catálogo · Barranquilla
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasUserMessages && !showSummary && (
            <button
              type="button"
              onClick={() => setShowSummary(true)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-extrabold uppercase italic tracking-wide flex items-center gap-1.5 transition-all shadow-sm ${
                readyToFinalize
                  ? 'bg-[#E10600] text-white hover:bg-red-600'
                  : 'bg-white text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-current" />
              <span className="hidden sm:inline">Finalizar</span>
              <span className="sm:hidden">Resumen</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            title="Reiniciar conversación"
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors flex items-center justify-center"
            aria-label="Reiniciar conversación"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Vista de Resumen Final */}
      {showSummary ? (
        <div className="p-4 sm:p-6 space-y-5 bg-slate-50/70">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 uppercase italic">
                Resumen de tu Solicitud
              </h4>
              <p className="text-xs text-slate-600">
                Revisa o ajusta tus datos antes de abrir WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSummary(false)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white flex items-center gap-1.5 shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver al chat
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Camiseta del catálogo
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#E10600]"
              >
                <option value="">Por definir con el vendedor</option>
                {ALL_CATALOG_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} — ${item.priceCop.toLocaleString('es-CO')} COP
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Talla deseada
              </label>
              <select
                value={summarySize}
                onChange={(e) => setSummarySize(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#E10600]"
              >
                <option value="Por confirmar con el vendedor">
                  Por confirmar con el vendedor
                </option>
                {STORE_CONFIG.availableSizes.map((s) => (
                  <option key={s} value={s}>
                    Talla {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Uso
              </label>
              <select
                value={summaryPurpose}
                onChange={(e) => setSummaryPurpose(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#E10600]"
              >
                <option value="Por definir">Por definir</option>
                <option value="Uso personal">Uso personal</option>
                <option value="Regalo">Regalo</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Escudería / estilo preferido
              </label>
              <input
                type="text"
                value={summaryTeamStyle}
                onChange={(e) => setSummaryTeamStyle(e.target.value)}
                placeholder="Ej: Ferrari HP, Cadillac Gold..."
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#E10600]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Presupuesto aproximado
              </label>
              <input
                type="text"
                value={summaryBudget}
                onChange={(e) => setSummaryBudget(e.target.value)}
                placeholder="Ej: $70.000 COP"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#E10600]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Personalización (nombre y número)
              </label>
              <input
                type="text"
                value={summaryCustomization}
                onChange={(e) => setSummaryCustomization(e.target.value)}
                placeholder="Ej: MIGUEL #11 (opcional)"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#E10600]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Tu nombre (opcional)
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Si deseas compartirlo"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#E10600]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Tu WhatsApp / teléfono (opcional)
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Ej: 3001234567"
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#E10600]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Ciudad / barrio (opcional, para envío)
              </label>
              <input
                type="text"
                value={customerCity}
                onChange={(e) => setCustomerCity(e.target.value)}
                placeholder="Ej: Barranquilla, Soledad, Bogotá..."
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#E10600]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                Notas adicionales (opcional)
              </label>
              <textarea
                value={summaryNotes}
                onChange={(e) => setSummaryNotes(e.target.value)}
                placeholder="Comentarios sobre fecha deseada, medidas o diseño..."
                rows={2}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#E10600] resize-none"
              />
            </div>
          </div>

          {/* Registro voluntario de contacto comercial (Ley 1581 Colombia) */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
            <div>
              <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5 text-[#E10600]" />
                ¿Prefieres que un asesor te escriba? (Opcional)
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Si dejas tu nombre y teléfono arriba y aceptas, guardamos tu solicitud para seguimiento comercial.
              </p>
            </div>

            <label className="flex items-start gap-2.5 text-[11px] text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={leadConsentGiven}
                onChange={(e) => setLeadConsentGiven(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-[#E10600] focus:ring-[#E10600]"
              />
              <span>
                Autorizo a Q&apos;Parche el tratamiento de mis datos personales (nombre, teléfono y producto de interés) únicamente para contactarme sobre esta solicitud comercial (Ley 1581 de 2012, Colombia).
              </span>
            </label>

            {leadError && (
              <p className="text-[11px] text-red-700 font-semibold">{leadError}</p>
            )}
            {leadSavedMessage && (
              <p className="text-[11px] text-emerald-700 font-semibold">{leadSavedMessage}</p>
            )}

            <button
              type="button"
              onClick={() => void handleSaveCommercialLead()}
              disabled={leadSaving}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-[#E10600] disabled:opacity-50 text-xs font-bold text-white transition-colors inline-flex items-center gap-1.5 shadow-sm"
            >
              {leadSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <UserPlus className="w-3.5 h-3.5 text-[#E10600]" />
              )}
              Guardar datos para que me contacten
            </button>
          </div>

          {/* Aviso de confirmación */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
            <p className="font-bold">Sujeto a confirmación del vendedor:</p>
            <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-900">
              {sellerConfirmations.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
              <li>
                Este resumen no realiza compra ni reserva inventario hasta que el vendedor confirme por WhatsApp.
              </li>
            </ul>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackCommercialEvent({
                eventType: 'whatsapp_clicked',
                eventId: `wa-summary-${conversationId}-${Date.now()}`,
                sessionId,
                conversationId,
                productId: selectedProductId || undefined,
                metadata: { source: 'assistant_summary' },
              })
            }
            className="w-full min-h-[54px] py-4 px-6 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 font-extrabold uppercase italic tracking-wide text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-sm transition-all hover:-translate-y-0.5"
          >
            <MessageCircle className="w-5 h-5" />
            Enviar solicitud por WhatsApp
            <ExternalLink className="w-4 h-4 opacity-75" />
          </a>
        </div>
      ) : (
        <>
          {/* Historial de mensajes */}
          <div
            ref={chatScrollRef}
            className={`p-4 sm:p-6 space-y-4 overflow-y-auto bg-slate-50/70 ${
              compact ? 'h-[360px] sm:h-[420px]' : 'h-[380px] sm:h-[440px]'
            }`}
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#E10600] text-white font-semibold rounded-br-sm shadow-sm'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>

                  {/* Recomendaciones reales del catálogo */}
                  {msg.recommendedProductIds && msg.recommendedProductIds.length > 0 && (
                    <div className="mt-3 space-y-2.5">
                      {msg.recommendedProductIds.map((id) => {
                        const item = CATALOG_BY_ID[id];
                        if (!item) return null;
                        const isPicked = selectedProductId === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`rounded-xl p-2.5 border flex items-center gap-3 bg-slate-50 transition-all ${
                              isPicked
                                ? 'border-[#E10600] ring-1 ring-[#E10600]/30'
                                : 'border-slate-200'
                            }`}
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-14 h-16 rounded-lg object-cover bg-white border border-slate-200 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-extrabold text-slate-900 uppercase italic truncate">
                                {item.name}
                              </p>
                              <p className="text-xs font-bold text-[#E10600] tabular-nums">
                                ${item.priceCop.toLocaleString('es-CO')} COP
                              </p>
                              <p className="text-[10px] text-slate-500">
                                Bajo pedido · Tallas S–XXL
                              </p>
                            </div>
                            <div className="flex flex-col gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleSelectProduct(item.id)}
                                className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wide transition-colors flex items-center justify-center gap-1 shadow-xs ${
                                  isPicked
                                    ? 'bg-[#E10600] text-white'
                                    : 'bg-slate-900 hover:bg-[#E10600] text-white'
                                }`}
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                {isPicked ? 'Elegida' : 'Elegir'}
                              </button>
                              <Link
                                to={item.route}
                                onClick={() => {
                                  trackCommercialEvent({
                                    eventType: 'product_consulted',
                                    eventId: `view-${conversationId}-${item.id}-${Date.now()}`,
                                    sessionId,
                                    conversationId,
                                    productId: item.id,
                                    metadata: { action: 'view_catalog' },
                                  });
                                  onNavigateAway?.();
                                }}
                                className="px-3 py-1 rounded-lg text-[11px] font-bold text-slate-900 hover:bg-slate-200 bg-slate-200/80 border border-slate-300 text-center transition-colors"
                              >
                                Ver
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {msg.needsSellerConfirmation && msg.needsSellerConfirmation.length > 0 && (
                    <p className="mt-2.5 pt-2 border-t border-slate-200 text-[11px] text-amber-800 font-medium">
                      Confirmar con vendedor: {msg.needsSellerConfirmation.join(' · ')}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm px-4 py-3 bg-white border border-slate-200 text-slate-600 text-xs flex items-center gap-2 shadow-sm">
                  <Loader2 className="w-4 h-4 animate-spin text-[#E10600]" />
                  Buscando la mejor opción en el catálogo...
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-2xl p-3.5 bg-red-50 border border-red-200 text-red-900 text-xs space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-[#E10600] shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
                <a
                  href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                    "Hola Q'Parche, quiero asesoría para elegir una camiseta."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackCommercialEvent({
                      eventType: 'whatsapp_clicked',
                      eventId: `wa-error-${conversationId}-${Date.now()}`,
                      sessionId,
                      conversationId,
                      metadata: { source: 'error_fallback' },
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Hablar directo por WhatsApp con un vendedor
                </a>
              </div>
            )}
          </div>

          {/* Sugerencias rápidas */}
          {suggestedReplies.length > 0 && !loading && (
            <div className="px-4 sm:px-6 pt-3 pb-1 border-t border-slate-200 bg-slate-50">
              <div className="flex gap-2 overflow-x-auto scrollbar-none pb-2">
                {suggestedReplies.map((suggestion, idx) => (
                  <button
                    key={`${suggestion}-${idx}`}
                    type="button"
                    onClick={() => void sendMessage(suggestion)}
                    className="shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#E10600] hover:text-white hover:border-[#E10600] border border-slate-300 shadow-xs text-xs font-bold text-slate-900 transition-all active:scale-95 whitespace-nowrap"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Barra de entrada + Finalizar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 sm:p-4 bg-white border-t border-slate-200 space-y-2.5"
          >
            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onFocus={ensureInlineOpenedTracked}
                onChange={(e) => setInput(e.target.value.slice(0, MAX_INPUT_CHARS))}
                placeholder="Ej: Para regalo, talla M, presupuesto $70.000..."
                disabled={loading}
                className="flex-1 bg-slate-50 border border-slate-300 focus:border-[#E10600] focus:bg-white rounded-xl px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="min-w-[50px] min-h-[46px] px-4 py-3 rounded-xl bg-[#E10600] hover:bg-red-700 disabled:bg-slate-300 disabled:text-slate-600 text-white font-extrabold transition-all flex items-center justify-center shrink-0 shadow-sm"
                aria-label="Enviar mensaje"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
              <span className="tabular-nums font-medium">
                {input.length}/{MAX_INPUT_CHARS} · Sin compras automáticas
              </span>
              {hasUserMessages && (
                <button
                  type="button"
                  onClick={() => setShowSummary(true)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-[#E10600] text-white font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#E10600]" />
                  Finalizar y preparar pedido
                </button>
              )}
            </div>

            {/* Transparencia IA y consentimiento opcional */}
            <div className="pt-2 border-t border-slate-200 space-y-1.5 text-[11px] text-slate-500">
              <div className="flex items-start gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                <span>
                  Asistente con IA: por defecto no almacenamos el texto de tus mensajes; solo registramos métricas anónimas de uso y catálogo.
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={saveConversationConsent}
                    onChange={(e) => {
                      setSaveConversationConsent(e.target.checked);
                      setConsentRevokeNotice(null);
                    }}
                    className="rounded border-slate-300 text-[#E10600] focus:ring-[#E10600]"
                  />
                  <span>Autorizo guardar esta conversación (30 días) para mejorar la atención (opcional)</span>
                </label>
                {saveConversationConsent && hasUserMessages && (
                  <button
                    type="button"
                    onClick={() => void handleRevokeConsent()}
                    disabled={revokingConsent}
                    className="inline-flex items-center gap-1 text-[11px] text-amber-700 hover:text-amber-900 underline"
                  >
                    <Trash2 className="w-3 h-3" />
                    Retirar y borrar historial
                  </button>
                )}
              </div>
              {consentRevokeNotice && (
                <p className="text-[11px] text-emerald-700 font-semibold">{consentRevokeNotice}</p>
              )}
            </div>
          </form>
        </>
      )}
    </div>
  );
};

export default ShirtAssistant;
