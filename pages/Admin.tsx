import React, { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  BarChart3,
  Bot,
  Calendar,
  Check,
  ChevronRight,
  Cpu,
  ExternalLink,
  Filter,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  ActivityTrendChart,
  RankedBarList,
  TokenSplitChart,
  type TimeSeriesBucket,
} from '../components/admin/AdminCharts';
import {
  getSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from '../services/supabaseClient';

type AdminTab =
  | 'resumen'
  | 'intereses'
  | 'conversaciones'
  | 'contactos'
  | 'consumo'
  | 'configuracion';

type DatePreset = 'today' | '7d' | '30d' | 'custom';

interface EffectiveLimits {
  geminiModel: string;
  rateLimitHourly: number;
  rateLimitDailyGlobal: number;
  maxOutputTokens: number;
  maxInputChars: number;
  maxHistoryMessages: number;
  retentionDays: number;
  inputCostPer1mUsd: number | null;
  outputCostPer1mUsd: number | null;
  systemInstructionsExtra: string | null;
  source: 'supabase' | 'env';
}

interface DashboardPayload {
  businessId: string;
  adminEmail: string;
  range: { preset: string; from: string; to: string };
  overview: {
    conversationsStarted: number;
    messagesSentToAssistant: number;
    uniqueSessionsEstimated: number;
    assistantOpenedCount: number;
    successfulQueries: number;
    failedQueries: number;
    rateLimitedQueries: number;
    promptTokens: number;
    outputTokens: number;
    totalTokens: number;
    avgTokensPerSuccessQuery: number;
    avgLatencyMs: number;
    whatsappClicks: number;
    conversationsWithWhatsapp: number;
    whatsappConversionPct: number;
    contactsRegistered: number;
  };
  charts: {
    daily: TimeSeriesBucket[];
    weekly: TimeSeriesBucket[];
    monthly: TimeSeriesBucket[];
    topProducts: Array<{
      productId: string;
      name: string;
      team: string;
      category: string;
      count: number;
    }>;
    topCategories: Array<{ category: string; count: number }>;
    errorsBreakdown: Array<{ code: string; count: number }>;
  };
  interests: {
    topTeams: Array<{ team: string; count: number }>;
    sizeDistribution: Array<{ size: string; count: number }>;
    topics: {
      tallas: number;
      precios: number;
      regalos: number;
      usoPersonal: number;
      disponibilidad: number;
      envios: number;
    };
  };
  aiConsumption: {
    byModel: Array<{
      model: string;
      requests: number;
      successCount: number;
      errorCount: number;
      rateLimitedCount: number;
      promptTokens: number;
      outputTokens: number;
      totalTokens: number;
      avgTokensPerRequest: number;
      estimatedCostUsd: number | null;
    }>;
    today: {
      requests: number;
      successRequests: number;
      promptTokens: number;
      outputTokens: number;
      totalTokens: number;
    };
    month: {
      requests: number;
      successRequests: number;
      promptTokens: number;
      outputTokens: number;
      totalTokens: number;
    };
    pricingConfigured: boolean;
    inputCostPer1mUsd: number | null;
    outputCostPer1mUsd: number | null;
  };
  limits: EffectiveLimits;
}

interface ConversationSummary {
  id: string;
  session_hash: string;
  status: string;
  primary_product_id: string | null;
  mentioned_product_ids: string[] | null;
  mentioned_teams: string[] | null;
  purpose: string | null;
  size_requested: string | null;
  whatsapp_clicked: boolean;
  consent_given: boolean;
  consent_at: string | null;
  expires_at: string | null;
  message_count: number;
  prompt_tokens: number;
  output_tokens: number;
  total_tokens: number;
  model_used: string | null;
  started_at: string;
  last_activity_at: string;
}

interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  recommended_product_ids: string[] | null;
  model_used: string | null;
  prompt_tokens: number;
  output_tokens: number;
  total_tokens: number;
  created_at: string;
}

interface CommercialLead {
  id: string;
  conversation_id: string | null;
  contact_name: string;
  contact_phone: string;
  interested_product_id: string | null;
  interested_product_name: string | null;
  preferred_size: string | null;
  notes: string | null;
  consent_text_version: string;
  consent_at: string;
  status: 'nuevo' | 'contactado' | 'en_proceso' | 'cerrado' | 'descartado';
  seller_notes: string | null;
  created_at: string;
}

const LEAD_STATUS_OPTIONS: Array<{ value: CommercialLead['status']; label: string }> = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'contactado', label: 'Contactado' },
  { value: 'en_proceso', label: 'En proceso' },
  { value: 'cerrado', label: 'Cerrado' },
  { value: 'descartado', label: 'Descartado' },
];

const ERROR_CODE_LABELS: Record<string, string> = {
  RATE_LIMIT_VISITOR_HOURLY: 'Límite horario por visitante',
  RATE_LIMIT_GLOBAL_DAILY: 'Límite diario global',
  RATE_LIMIT_BURST: 'Límite de ráfaga (1 min)',
  CONCURRENT_REQUEST: 'Solicitud concurrente en curso',
  RATE_LIMITER_UNAVAILABLE: 'Limitador no disponible',
  GEMINI_QUOTA: 'Cuota Gemini agotada',
  GEMINI_MODEL_UNAVAILABLE: 'Modelo Gemini no disponible',
  GEMINI_AUTH: 'Error de autenticación Gemini',
  GEMINI_EMPTY_RESPONSE: 'Respuesta vacía de Gemini',
  GEMINI_ERROR: 'Error técnico de Gemini',
  UNEXPECTED_ERROR: 'Error inesperado del servidor',
};

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('es-CO', {
      timeZone: 'America/Bogota',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

const Admin: React.FC = () => {
  const supabaseConfigured = isSupabaseBrowserConfigured();
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginPending, setLoginPending] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Navigation & filters
  const [activeTab, setActiveTab] = useState<AdminTab>('resumen');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [datePreset, setDatePreset] = useState<DatePreset>('7d');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  // Dashboard state
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState('');

  // Conversations state
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [convLoading, setConvLoading] = useState(false);
  const [convSearch, setConvSearch] = useState('');
  const [convStatusFilter, setConvStatusFilter] = useState('');
  const [convWhatsappOnly, setConvWhatsappOnly] = useState(false);
  const [convConsentOnly, setConvConsentOnly] = useState(true);
  const [selectedConv, setSelectedConv] = useState<ConversationSummary | null>(null);
  const [selectedMessages, setSelectedMessages] = useState<ConversationMessage[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [confirmDeleteConvId, setConfirmDeleteConvId] = useState<string | null>(null);

  // Contacts state
  const [leads, setLeads] = useState<CommercialLead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState('');
  const [leadNotesDraft, setLeadNotesDraft] = useState<Record<string, string>>({});
  const [leadSavingId, setLeadSavingId] = useState<string | null>(null);
  const [confirmDeleteLeadId, setConfirmDeleteLeadId] = useState<string | null>(null);

  // Config form state
  const [configDraft, setConfigDraft] = useState<{
    geminiModel: string;
    rateLimitHourly: string;
    rateLimitDailyGlobal: string;
    maxOutputTokens: string;
    maxInputChars: string;
    maxHistoryMessages: string;
    retentionDays: string;
    inputCostPer1mUsd: string;
    outputCostPer1mUsd: string;
    systemInstructionsExtra: string;
  } | null>(null);
  const [envDefaults, setEnvDefaults] = useState<EffectiveLimits | null>(null);
  const [configSaving, setConfigSaving] = useState(false);
  const [configFeedback, setConfigFeedback] = useState<{
    type: 'ok' | 'error';
    message: string;
  } | null>(null);
  const [cleanupRunning, setCleanupRunning] = useState(false);

  // Auth listener
  useEffect(() => {
    const client = getSupabaseBrowserClient();
    if (!client) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    client.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session ?? null);
        setAuthLoading(false);
      }
    });

    const { data: subscription } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession ?? null);
      }
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const authFetch = useCallback(
    async (url: string, init?: RequestInit) => {
      const token = session?.access_token;
      if (!token) {
        throw new Error('Sesión expirada. Inicia sesión nuevamente.');
      }

      const res = await fetch(url, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(init?.headers || {}),
        },
      });

      const json = await res.json().catch(() => ({}));
      if (res.status === 401 || res.status === 403) {
        throw new Error(
          json.error || 'Acceso denegado. Verifica que tu usuario sea administrador autorizado.'
        );
      }
      if (!res.ok) {
        throw new Error(json.error || 'Error consultando el servidor.');
      }
      return json;
    },
    [session?.access_token]
  );

  const loadDashboard = useCallback(async () => {
    if (!session) return;
    setDashboardLoading(true);
    setDashboardError('');
    try {
      const params = new URLSearchParams({ range: datePreset });
      if (datePreset === 'custom') {
        if (customFrom) params.set('from', customFrom);
        if (customTo) params.set('to', customTo);
      }
      const data = (await authFetch(
        `/api/admin/dashboard?${params.toString()}`
      )) as DashboardPayload;
      setDashboard(data);
    } catch (err) {
      setDashboardError(
        err instanceof Error ? err.message : 'No se pudieron cargar las analíticas.'
      );
    } finally {
      setDashboardLoading(false);
    }
  }, [session, datePreset, customFrom, customTo, authFetch]);

  const loadConversations = useCallback(async () => {
    if (!session) return;
    setConvLoading(true);
    try {
      const params = new URLSearchParams({
        consentOnly: String(convConsentOnly),
        whatsappOnly: String(convWhatsappOnly),
      });
      if (convStatusFilter) params.set('status', convStatusFilter);
      if (convSearch.trim()) params.set('search', convSearch.trim());

      const data = await authFetch(`/api/admin/conversations?${params.toString()}`);
      setConversations(data.conversations || []);
    } catch (err) {
      setDashboardError(
        err instanceof Error ? err.message : 'No se pudieron cargar las conversaciones.'
      );
    } finally {
      setConvLoading(false);
    }
  }, [session, convConsentOnly, convWhatsappOnly, convStatusFilter, convSearch, authFetch]);

  const loadLeads = useCallback(async () => {
    if (!session) return;
    setLeadsLoading(true);
    try {
      const params = new URLSearchParams();
      if (leadStatusFilter) params.set('status', leadStatusFilter);
      if (leadSearch.trim()) params.set('search', leadSearch.trim());

      const data = await authFetch(`/api/admin/contacts?${params.toString()}`);
      const list = (data.leads || []) as CommercialLead[];
      setLeads(list);
      const drafts: Record<string, string> = {};
      for (const l of list) {
        drafts[l.id] = l.seller_notes || '';
      }
      setLeadNotesDraft(drafts);
    } catch (err) {
      setDashboardError(
        err instanceof Error ? err.message : 'No se pudieron cargar los contactos.'
      );
    } finally {
      setLeadsLoading(false);
    }
  }, [session, leadStatusFilter, leadSearch, authFetch]);

  const loadConfig = useCallback(async () => {
    if (!session) return;
    try {
      const data = await authFetch('/api/admin/config');
      const l = data.limits as EffectiveLimits;
      setEnvDefaults(data.envDefaults as EffectiveLimits);
      setConfigDraft({
        geminiModel: l.geminiModel || 'auto',
        rateLimitHourly: String(l.rateLimitHourly),
        rateLimitDailyGlobal: String(l.rateLimitDailyGlobal),
        maxOutputTokens: String(l.maxOutputTokens),
        maxInputChars: String(l.maxInputChars),
        maxHistoryMessages: String(l.maxHistoryMessages),
        retentionDays: String(l.retentionDays),
        inputCostPer1mUsd: l.inputCostPer1mUsd !== null ? String(l.inputCostPer1mUsd) : '',
        outputCostPer1mUsd: l.outputCostPer1mUsd !== null ? String(l.outputCostPer1mUsd) : '',
        systemInstructionsExtra: l.systemInstructionsExtra || '',
      });
    } catch (err) {
      setConfigFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error cargando configuración.',
      });
    }
  }, [session, authFetch]);

  useEffect(() => {
    if (!session) return;
    if (activeTab === 'resumen' || activeTab === 'intereses' || activeTab === 'consumo') {
      loadDashboard();
    } else if (activeTab === 'conversaciones') {
      loadConversations();
    } else if (activeTab === 'contactos') {
      loadLeads();
    } else if (activeTab === 'configuracion') {
      loadConfig();
    }
  }, [session, activeTab, loadDashboard, loadConversations, loadLeads, loadConfig]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getSupabaseBrowserClient();
    if (!client) return;
    setLoginError('');
    setLoginPending(true);
    try {
      const { error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setLoginError('Credenciales inválidas o usuario no registrado en Supabase Auth.');
      }
    } catch {
      setLoginError('No se pudo conectar con Supabase Auth.');
    } finally {
      setLoginPending(false);
    }
  };

  const handleLogout = async () => {
    const client = getSupabaseBrowserClient();
    if (client) {
      await client.auth.signOut();
    }
    setDashboard(null);
    setConversations([]);
    setLeads([]);
  };

  const handleOpenConversation = async (conv: ConversationSummary) => {
    setSelectedConv(conv);
    setSelectedMessages([]);
    setDetailLoading(true);
    try {
      const data = await authFetch(`/api/admin/conversations?id=${conv.id}`);
      setSelectedMessages(data.messages || []);
    } catch {
      setSelectedMessages([]);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await authFetch(`/api/admin/conversations?id=${id}`, { method: 'DELETE' });
      setConfirmDeleteConvId(null);
      if (selectedConv?.id === id) {
        setSelectedConv(null);
        setSelectedMessages([]);
      }
      await loadConversations();
      await loadDashboard();
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'No se pudo eliminar.');
    }
  };

  const handleUpdateLead = async (
    leadId: string,
    status?: CommercialLead['status'],
    sellerNotes?: string
  ) => {
    setLeadSavingId(leadId);
    try {
      const data = await authFetch('/api/admin/contacts', {
        method: 'PATCH',
        body: JSON.stringify({
          id: leadId,
          ...(status ? { status } : {}),
          ...(typeof sellerNotes === 'string' ? { sellerNotes } : {}),
        }),
      });
      setLeads((prev) => prev.map((l) => (l.id === leadId ? data.lead : l)));
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'No se pudo actualizar.');
    } finally {
      setLeadSavingId(null);
    }
  };

  const handleDeleteLead = async (id: string) => {
    try {
      await authFetch(`/api/admin/contacts?id=${id}`, { method: 'DELETE' });
      setConfirmDeleteLeadId(null);
      setLeads((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'No se pudo eliminar.');
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configDraft) return;
    setConfigSaving(true);
    setConfigFeedback(null);
    try {
      const payload = {
        geminiModel: configDraft.geminiModel.trim() || 'auto',
        rateLimitHourly: Number.parseInt(configDraft.rateLimitHourly, 10),
        rateLimitDailyGlobal: Number.parseInt(configDraft.rateLimitDailyGlobal, 10),
        maxOutputTokens: Number.parseInt(configDraft.maxOutputTokens, 10),
        maxInputChars: Number.parseInt(configDraft.maxInputChars, 10),
        maxHistoryMessages: Number.parseInt(configDraft.maxHistoryMessages, 10),
        retentionDays: Number.parseInt(configDraft.retentionDays, 10),
        inputCostPer1mUsd: configDraft.inputCostPer1mUsd.trim()
          ? Number.parseFloat(configDraft.inputCostPer1mUsd)
          : null,
        outputCostPer1mUsd: configDraft.outputCostPer1mUsd.trim()
          ? Number.parseFloat(configDraft.outputCostPer1mUsd)
          : null,
        systemInstructionsExtra: configDraft.systemInstructionsExtra.trim() || null,
      };
      await authFetch('/api/admin/config', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setConfigFeedback({
        type: 'ok',
        message: 'Límites y configuración guardados en Supabase. Ya aplican en /api/chat.',
      });
      await loadConfig();
    } catch (err) {
      setConfigFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Error guardando configuración.',
      });
    } finally {
      setConfigSaving(false);
    }
  };

  const handleRunCleanup = async () => {
    setCleanupRunning(true);
    setConfigFeedback(null);
    try {
      const data = await authFetch('/api/admin/config', {
        method: 'POST',
        body: JSON.stringify({ action: 'cleanup_expired' }),
      });
      const deletedConvs = data.result?.deleted_conversations ?? 0;
      const deletedReqs = data.result?.deleted_requests ?? 0;
      setConfigFeedback({
        type: 'ok',
        message: `Limpieza completada: ${deletedConvs} conversaciones y ${deletedReqs} registros expirados eliminados.`,
      });
    } catch (err) {
      setConfigFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'No se pudo ejecutar la limpieza.',
      });
    } finally {
      setCleanupRunning(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
          Verificando sesión de administrador...
        </div>
      </div>
    );
  }

  // Unauthenticated view
  if (!session) {
    return (
      <div className="min-h-screen bg-[#09090b] text-slate-100 flex flex-col justify-between p-4 sm:p-8">
        <div className="max-w-md w-full mx-auto my-auto rounded-2xl border border-white/10 bg-[#111216] p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
                Actinexo · Panel Privado
              </p>
              <h1 className="text-xl font-bold text-white mt-0.5">Q&apos;Parche Analytics</h1>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
              <Lock className="w-5 h-5 text-orange-400" />
            </div>
          </div>

          {!supabaseConfigured ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200 space-y-2">
              <p className="font-bold text-white">Supabase Auth no configurado en el frontend</p>
              <p>
                Agrega <code className="text-amber-300">VITE_SUPABASE_URL</code> y{' '}
                <code className="text-amber-300">VITE_SUPABASE_ANON_KEY</code> en tus variables de
                entorno de Vercel o en <code className="text-amber-300">.env.local</code> y vuelve a
                desplegar.
              </p>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Correo de administrador
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@qparche.com"
                  className="w-full rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-black/60 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
                />
              </div>

              {loginError && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginPending}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#E10600] hover:bg-red-700 text-white font-bold text-sm py-3 transition disabled:opacity-60"
              >
                {loginPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                Ingresar al panel
              </button>

              <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                Solo cuentas autorizadas en Supabase Auth y registradas en{' '}
                <code>ADMIN_ALLOWED_EMAILS</code> o <code>business_admins</code> pueden consultar
                métricas.
              </p>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <a href="/#/" className="hover:text-white inline-flex items-center gap-1">
              Volver a la tienda <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <span>Powered by Actinexo</span>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'resumen', label: 'Resumen y gráficas', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'intereses', label: 'Intereses comerciales', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'conversaciones', label: 'Conversaciones', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'contactos', label: 'Contactos interesados', icon: <Users className="w-4 h-4" /> },
    { id: 'consumo', label: 'Consumo de IA', icon: <Cpu className="w-4 h-4" /> },
    { id: 'configuracion', label: 'Límites y retención', icon: <Settings className="w-4 h-4" /> },
  ];

  const ov = dashboard?.overview;

  return (
    <div className="min-h-screen bg-[#09090b] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col border-r border-white/10 bg-[#0d0e12] shrink-0">
        <div className="px-5 py-5 border-b border-white/10">
          <p className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
            Powered by Actinexo
          </p>
          <h1 className="text-base font-bold text-white mt-0.5">Q&apos;Parche Analytics</h1>
          <p className="text-[11px] text-slate-400 truncate mt-1">
            {dashboard?.adminEmail || session.user.email}
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition text-left ${
                activeTab === item.id
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1.5">
          <a
            href="/#/"
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/5 hover:text-white transition"
          >
            <span>Ir a Q&apos;Parche</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-300 hover:bg-red-500/10 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-[#0d0e12] border-r border-white/10 flex flex-col">
            <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-orange-400">
                  Powered by Actinexo
                </p>
                <p className="text-sm font-bold text-white">Q&apos;Parche Analytics</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition text-left ${
                    activeTab === item.id
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
            <div className="p-3 border-t border-white/10 space-y-1.5">
              <a
                href="/#/"
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-white/5"
              >
                <span>Ir a Q&apos;Parche</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-300 hover:bg-red-500/10"
              >
                <LogOut className="w-3.5 h-3.5" />
                Cerrar sesión
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090b]/95 backdrop-blur px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-white/10 bg-white/5 text-slate-200"
              aria-label="Abrir menú"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h2>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Negocio activo: <span className="text-slate-200 font-semibold">qparche</span> · Datos
                reales en Supabase
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(activeTab === 'resumen' || activeTab === 'intereses' || activeTab === 'consumo') && (
              <>
                <div className="inline-flex items-center rounded-lg border border-white/10 bg-[#111216] p-0.5">
                  {(
                    [
                      ['today', 'Hoy'],
                      ['7d', '7 días'],
                      ['30d', '30 días'],
                      ['custom', 'Rango'],
                    ] as const
                  ).map(([preset, label]) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDatePreset(preset)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition whitespace-nowrap ${
                        datePreset === preset
                          ? 'bg-[#E10600] text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {datePreset === 'custom' && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                    <input
                      type="date"
                      value={customFrom}
                      onChange={(e) => setCustomFrom(e.target.value)}
                      className="rounded-lg bg-[#111216] border border-white/10 px-2 py-1 text-xs text-white"
                    />
                    <span className="text-slate-500">–</span>
                    <input
                      type="date"
                      value={customTo}
                      onChange={(e) => setCustomTo(e.target.value)}
                      className="rounded-lg bg-[#111216] border border-white/10 px-2 py-1 text-xs text-white"
                    />
                  </div>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => {
                if (activeTab === 'conversaciones') loadConversations();
                else if (activeTab === 'contactos') loadLeads();
                else if (activeTab === 'configuracion') loadConfig();
                else loadDashboard();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#111216] hover:bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition whitespace-nowrap"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  dashboardLoading || convLoading || leadsLoading ? 'animate-spin' : ''
                }`}
              />
              Actualizar
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
          {dashboardError && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200 flex items-center justify-between gap-3">
              <span>{dashboardError}</span>
              <button
                type="button"
                onClick={() => setDashboardError('')}
                className="text-red-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* TAB 1: RESUMEN GENERAL & GRÁFICAS (A + B) */}
          {activeTab === 'resumen' && (
            <>
              <div className="rounded-xl border border-white/10 bg-[#111216] px-4 py-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong className="text-white">Medición comercial real:</strong> los clics a
                  WhatsApp indican intención directa hacia el vendedor; no representan ventas
                  confirmadas.
                </span>
                <span className="text-slate-400 tabular-nums">
                  Límite actual: {dashboard?.limits.rateLimitHourly ?? '—'}/h visitante ·{' '}
                  {dashboard?.limits.rateLimitDailyGlobal ?? '—'}/día global
                </span>
              </div>

              {dashboardLoading && !dashboard ? (
                <div className="py-16 flex items-center justify-center text-sm text-slate-400 gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
                  Cargando métricas de Supabase...
                </div>
              ) : (
                <>
                  {/* KPI Cards (Section A) */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {[
                      {
                        label: 'Conversaciones iniciadas',
                        value: ov?.conversationsStarted ?? 0,
                        sub: `${ov?.assistantOpenedCount ?? 0} aperturas del panel`,
                      },
                      {
                        label: 'Mensajes al asistente',
                        value: ov?.messagesSentToAssistant ?? 0,
                        sub: `${ov?.successfulQueries ?? 0} exitosos · ${ov?.failedQueries ?? 0} error`,
                      },
                      {
                        label: 'Sesiones únicas est.',
                        value: ov?.uniqueSessionsEstimated ?? 0,
                        sub: 'Por hash anónimo de sesión',
                      },
                      {
                        label: 'Clics hacia WhatsApp',
                        value: ov?.whatsappClicks ?? 0,
                        sub: `${ov?.whatsappConversionPct ?? 0}% de conversaciones`,
                        highlight: true,
                      },
                      {
                        label: 'Contactos registrados',
                        value: ov?.contactsRegistered ?? 0,
                        sub: 'Consentimiento Ley 1581',
                      },
                      {
                        label: 'Tokens consumidos',
                        value: ov?.totalTokens ?? 0,
                        sub: `Prom. ${ov?.avgTokensPerSuccessQuery ?? 0} / consulta`,
                      },
                      {
                        label: 'Tokens entrada',
                        value: ov?.promptTokens ?? 0,
                        sub: 'Prompt + historial + catálogo',
                      },
                      {
                        label: 'Tokens salida',
                        value: ov?.outputTokens ?? 0,
                        sub: 'Respuestas generadas',
                      },
                      {
                        label: 'Bloqueos por límite',
                        value: ov?.rateLimitedQueries ?? 0,
                        sub: 'Protección Upstash Redis',
                      },
                      {
                        label: 'Latencia promedio',
                        value: ov?.avgLatencyMs ?? 0,
                        suffix: ' ms',
                        sub: 'Tiempo total /api/chat',
                      },
                    ].map((card) => (
                      <div
                        key={card.label}
                        className="rounded-xl border border-white/10 bg-[#111216] p-4 flex flex-col justify-between"
                      >
                        <span className="text-[11px] font-medium text-slate-400">
                          {card.label}
                        </span>
                        <div
                          className={`text-2xl font-bold mt-1.5 tabular-nums ${
                            card.highlight ? 'text-emerald-400' : 'text-white'
                          }`}
                        >
                          {card.value.toLocaleString('es-CO')}
                          {card.suffix || ''}
                        </div>
                        <span className="text-[11px] text-slate-500 mt-1">{card.sub}</span>
                      </div>
                    ))}
                  </div>

                  {/* Charts (Section B) */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <ActivityTrendChart
                      daily={dashboard?.charts.daily || []}
                      weekly={dashboard?.charts.weekly || []}
                      monthly={dashboard?.charts.monthly || []}
                    />
                    <TokenSplitChart daily={dashboard?.charts.daily || []} />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <RankedBarList
                      title="Productos más consultados"
                      subtitle="Eventos de recomendación y selección en el período"
                      items={(dashboard?.charts.topProducts || []).map((p) => ({
                        label: p.name,
                        sublabel: p.team,
                        value: p.count,
                      }))}
                      emptyMessage="Aún no hay productos consultados en este rango."
                      accentColor="#f97316"
                    />
                    <RankedBarList
                      title="Categorías más solicitadas"
                      subtitle="Fórmula 1 vs Diseño Personalizado"
                      items={(dashboard?.charts.topCategories || []).map((c) => ({
                        label: c.category,
                        value: c.count,
                      }))}
                      emptyMessage="Sin registros de categorías en este rango."
                      accentColor="#38bdf8"
                    />
                    <RankedBarList
                      title="Errores y límites del asistente"
                      subtitle="Códigos registrados en ai_requests"
                      items={(dashboard?.charts.errorsBreakdown || []).map((e) => ({
                        label: ERROR_CODE_LABELS[e.code] || e.code,
                        value: e.count,
                      }))}
                      emptyMessage="Sin errores ni bloqueos en este rango."
                      accentColor="#ef4444"
                    />
                  </div>
                </>
              )}
            </>
          )}

          {/* TAB 2: INTERESES COMERCIALES (D) */}
          {activeTab === 'intereses' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: 'Consultas de tallas', val: dashboard?.interests.topics.tallas ?? 0 },
                  { label: 'Consultas de precio', val: dashboard?.interests.topics.precios ?? 0 },
                  { label: 'Para regalo', val: dashboard?.interests.topics.regalos ?? 0 },
                  { label: 'Uso personal', val: dashboard?.interests.topics.usoPersonal ?? 0 },
                  {
                    label: 'Disponibilidad / stock',
                    val: dashboard?.interests.topics.disponibilidad ?? 0,
                  },
                  { label: 'Envíos y entregas', val: dashboard?.interests.topics.envios ?? 0 },
                ].map((t) => (
                  <div
                    key={t.label}
                    className="rounded-xl border border-white/10 bg-[#111216] p-4"
                  >
                    <p className="text-[11px] text-slate-400">{t.label}</p>
                    <p className="text-2xl font-bold text-white mt-1 tabular-nums">
                      {t.val.toLocaleString('es-CO')}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <RankedBarList
                  title="Escuderías / equipos más buscados"
                  subtitle="Menciones detectadas en conversaciones"
                  items={(dashboard?.interests.topTeams || []).map((t) => ({
                    label: t.team,
                    value: t.count,
                  }))}
                  emptyMessage="Aún no hay escuderías registradas en este período."
                  accentColor="#E10600"
                />
                <RankedBarList
                  title="Tallas más solicitadas"
                  subtitle="Distribución de tallas (S a XXL)"
                  items={(dashboard?.interests.sizeDistribution || []).map((s) => ({
                    label: `Talla ${s.size}`,
                    value: s.count,
                  }))}
                  emptyMessage="Aún no hay tallas registradas en conversaciones."
                  accentColor="#10b981"
                />
                <RankedBarList
                  title="Top productos recomendados"
                  subtitle="Camisetas con mayor interés comercial"
                  items={(dashboard?.charts.topProducts || []).map((p) => ({
                    label: p.name,
                    sublabel: p.team,
                    value: p.count,
                  }))}
                  emptyMessage="Sin productos consultados en este rango."
                  accentColor="#f97316"
                />
              </div>
            </div>
          )}

          {/* TAB 3: REGISTRO DE CONVERSACIONES (C) */}
          {activeTab === 'conversaciones' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-[#111216] px-4 py-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong className="text-white">Privacidad por diseño:</strong> el texto completo
                  de mensajes solo se guarda cuando el visitante marca consentimiento explícito. Sin
                  consentimiento solo existen métricas anónimas de uso y tokens.
                </span>
                <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200 font-semibold">
                  <input
                    type="checkbox"
                    checked={!convConsentOnly}
                    onChange={(e) => setConvConsentOnly(!e.target.checked)}
                    className="rounded border-white/20 bg-black text-orange-500"
                  />
                  Incluir sesiones sin texto guardado
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={convSearch}
                    onChange={(e) => setConvSearch(e.target.value)}
                    placeholder="Buscar por ID, escudería o producto..."
                    className="w-full rounded-xl bg-[#111216] border border-white/10 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={convStatusFilter}
                    onChange={(e) => setConvStatusFilter(e.target.value)}
                    className="rounded-xl bg-[#111216] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none"
                  >
                    <option value="">Todos los estados</option>
                    <option value="active">Activa</option>
                    <option value="finalized">Finalizada</option>
                    <option value="error">Error</option>
                    <option value="rate_limited">Límite alcanzado</option>
                  </select>
                </div>

                <label className="inline-flex items-center gap-2 rounded-xl bg-[#111216] border border-white/10 px-3 py-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={convWhatsappOnly}
                    onChange={(e) => setConvWhatsappOnly(e.target.checked)}
                    className="rounded border-white/20 bg-black text-emerald-500"
                  />
                  Solo con clic WhatsApp
                </label>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111216] overflow-hidden">
                {convLoading ? (
                  <div className="py-12 flex items-center justify-center text-xs text-slate-400 gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
                    Cargando conversaciones...
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-500">
                    No hay conversaciones que coincidan con los filtros actuales.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-white/10 bg-black/40 text-slate-400">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Fecha</th>
                          <th className="py-3 px-4 font-semibold">Productos / Escudería</th>
                          <th className="py-3 px-4 font-semibold">Talla / Uso</th>
                          <th className="py-3 px-4 font-semibold">WhatsApp</th>
                          <th className="py-3 px-4 font-semibold text-right">Tokens</th>
                          <th className="py-3 px-4 font-semibold text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {conversations.map((c) => (
                          <tr key={c.id} className="hover:bg-white/[0.03]">
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-semibold text-white">
                                {formatDateTime(c.last_activity_at)}
                              </div>
                              <div className="text-[11px] text-slate-500 font-mono">
                                {c.id.slice(0, 8)} · {c.status}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-slate-200 font-medium">
                                {c.mentioned_product_ids?.length
                                  ? c.mentioned_product_ids.join(', ')
                                  : 'Sin producto fijado'}
                              </div>
                              {c.mentioned_teams?.length ? (
                                <div className="text-[11px] text-slate-400">
                                  {c.mentioned_teams.join(', ')}
                                </div>
                              ) : null}
                            </td>
                            <td className="py-3 px-4 text-slate-300">
                              <span>{c.size_requested ? `Talla ${c.size_requested}` : '—'}</span>
                              {c.purpose && (
                                <span className="block text-[11px] text-slate-400 capitalize">
                                  {c.purpose}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              {c.whatsapp_clicked ? (
                                <span className="text-emerald-400 font-semibold">Sí</span>
                              ) : (
                                <span className="text-slate-500">No</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right tabular-nums">
                              <div className="font-semibold text-white">
                                {(c.total_tokens || 0).toLocaleString('es-CO')}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {c.message_count} msgs
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenConversation(c)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white"
                                >
                                  Ver <ChevronRight className="w-3 h-3" />
                                </button>
                                {confirmDeleteConvId === c.id ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteConversation(c.id)}
                                    className="rounded-lg bg-red-600 hover:bg-red-700 px-2 py-1 text-[11px] font-bold text-white"
                                  >
                                    Confirmar
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteConvId(c.id)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                                    title="Eliminar conversación"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: CONTACTOS INTERESADOS (E) */}
          {activeTab === 'contactos' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Buscar por nombre, WhatsApp o producto..."
                    className="w-full rounded-xl bg-[#111216] border border-white/10 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <select
                  value={leadStatusFilter}
                  onChange={(e) => setLeadStatusFilter(e.target.value)}
                  className="rounded-xl bg-[#111216] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="">Todos los estados</option>
                  {LEAD_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {leadsLoading ? (
                <div className="py-12 flex items-center justify-center text-xs text-slate-400 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
                  Cargando contactos comerciales...
                </div>
              ) : leads.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-[#111216] py-12 text-center text-xs text-slate-500">
                  Aún no hay contactos registrados voluntariamente desde el asistente.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-xl border border-white/10 bg-[#111216] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-white">{lead.contact_name}</h3>
                          <p className="text-xs text-emerald-400 font-semibold tabular-nums">
                            {lead.contact_phone}
                          </p>
                        </div>

                        <select
                          value={lead.status}
                          disabled={leadSavingId === lead.id}
                          onChange={(e) =>
                            handleUpdateLead(
                              lead.id,
                              e.target.value as CommercialLead['status']
                            )
                          }
                          className="rounded-lg bg-black/60 border border-white/15 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          {LEAD_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs bg-black/30 rounded-lg p-2.5 border border-white/5">
                        <div>
                          <span className="text-slate-500 block text-[11px]">Producto</span>
                          <span className="text-slate-200 font-medium">
                            {lead.interested_product_name ||
                              lead.interested_product_id ||
                              'Por definir'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[11px]">Talla</span>
                          <span className="text-slate-200 font-medium">
                            {lead.preferred_size || 'Por confirmar'}
                          </span>
                        </div>
                      </div>

                      {lead.notes && (
                        <p className="text-xs text-slate-300 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                          {lead.notes}
                        </p>
                      )}

                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-semibold text-slate-400">
                          Notas internas del vendedor
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={leadNotesDraft[lead.id] ?? ''}
                            onChange={(e) =>
                              setLeadNotesDraft((prev) => ({
                                ...prev,
                                [lead.id]: e.target.value,
                              }))
                            }
                            placeholder="Ej: Ya cotizado envío a Medellín..."
                            className="flex-1 rounded-lg bg-black/50 border border-white/10 px-3 py-1.5 text-xs text-white placeholder-slate-500"
                          />
                          <button
                            type="button"
                            disabled={leadSavingId === lead.id}
                            onClick={() =>
                              handleUpdateLead(lead.id, undefined, leadNotesDraft[lead.id] || '')
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            <Save className="w-3.5 h-3.5" />
                            Guardar
                          </button>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          Ley 1581 aceptada · {formatDateTime(lead.consent_at)}
                        </span>
                        {confirmDeleteLeadId === lead.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead.id)}
                            className="rounded bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white"
                          >
                            Confirmar borrado
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteLeadId(lead.id)}
                            className="text-slate-400 hover:text-red-400 inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" /> Eliminar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: CONSUMO DE IA (F) */}
          {activeTab === 'consumo' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-white/10 bg-[#111216] p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-400">
                    Consumo de hoy (Hora Colombia)
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-3 tabular-nums">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Solicitudes</span>
                      <span className="text-xl font-bold text-white">
                        {(dashboard?.aiConsumption.today.requests ?? 0).toLocaleString('es-CO')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block">Entrada</span>
                      <span className="text-xl font-bold text-sky-400">
                        {(dashboard?.aiConsumption.today.promptTokens ?? 0).toLocaleString('es-CO')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block">Salida</span>
                      <span className="text-xl font-bold text-orange-400">
                        {(dashboard?.aiConsumption.today.outputTokens ?? 0).toLocaleString('es-CO')}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 mt-3 tabular-nums">
                    Total hoy:{' '}
                    <strong className="text-white">
                      {(dashboard?.aiConsumption.today.totalTokens ?? 0).toLocaleString('es-CO')}{' '}
                      tokens
                    </strong>{' '}
                    · Límite global: {dashboard?.limits.rateLimitDailyGlobal ?? '—'} req/día
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#111216] p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-sky-400">
                    Consumo del mes actual
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-3 tabular-nums">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Solicitudes</span>
                      <span className="text-xl font-bold text-white">
                        {(dashboard?.aiConsumption.month.requests ?? 0).toLocaleString('es-CO')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block">Entrada</span>
                      <span className="text-xl font-bold text-sky-400">
                        {(dashboard?.aiConsumption.month.promptTokens ?? 0).toLocaleString('es-CO')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block">Salida</span>
                      <span className="text-xl font-bold text-orange-400">
                        {(dashboard?.aiConsumption.month.outputTokens ?? 0).toLocaleString('es-CO')}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 mt-3 tabular-nums">
                    Total mes:{' '}
                    <strong className="text-white">
                      {(dashboard?.aiConsumption.month.totalTokens ?? 0).toLocaleString('es-CO')}{' '}
                      tokens
                    </strong>{' '}
                    · Exitosas: {dashboard?.aiConsumption.month.successRequests ?? 0}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111216] overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">Desglose por modelo Gemini</h3>
                    <p className="text-xs text-slate-400">
                      Conteo real obtenido de <code>usageMetadata</code> en Gemini API
                    </p>
                  </div>
                  {!dashboard?.aiConsumption.pricingConfigured && (
                    <span className="text-[11px] text-slate-400">
                      Tarifa USD no configurada (puedes definirla en Límites y retención)
                    </span>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 bg-black/40 text-slate-400">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Modelo</th>
                        <th className="py-3 px-4 font-semibold text-right">Solicitudes</th>
                        <th className="py-3 px-4 font-semibold text-right">Éxito / Error</th>
                        <th className="py-3 px-4 font-semibold text-right">Límite 429</th>
                        <th className="py-3 px-4 font-semibold text-right">Entrada</th>
                        <th className="py-3 px-4 font-semibold text-right">Salida</th>
                        <th className="py-3 px-4 font-semibold text-right">Total</th>
                        <th className="py-3 px-4 font-semibold text-right">Prom./req</th>
                        <th className="py-3 px-4 font-semibold text-right">Costo est. USD</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 tabular-nums">
                      {(dashboard?.aiConsumption.byModel || []).length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-10 text-center text-slate-500">
                            Sin solicitudes registradas en el rango seleccionado.
                          </td>
                        </tr>
                      ) : (
                        (dashboard?.aiConsumption.byModel || []).map((row) => (
                          <tr key={row.model} className="hover:bg-white/[0.03]">
                            <td className="py-3 px-4 font-mono text-white font-semibold">
                              {row.model}
                            </td>
                            <td className="py-3 px-4 text-right text-slate-200">{row.requests}</td>
                            <td className="py-3 px-4 text-right">
                              <span className="text-emerald-400">{row.successCount}</span> /{' '}
                              <span className="text-red-400">{row.errorCount}</span>
                            </td>
                            <td className="py-3 px-4 text-right text-amber-400">
                              {row.rateLimitedCount}
                            </td>
                            <td className="py-3 px-4 text-right text-sky-400">
                              {row.promptTokens.toLocaleString('es-CO')}
                            </td>
                            <td className="py-3 px-4 text-right text-orange-400">
                              {row.outputTokens.toLocaleString('es-CO')}
                            </td>
                            <td className="py-3 px-4 text-right font-bold text-white">
                              {row.totalTokens.toLocaleString('es-CO')}
                            </td>
                            <td className="py-3 px-4 text-right text-slate-300">
                              {row.avgTokensPerRequest.toLocaleString('es-CO')}
                            </td>
                            <td className="py-3 px-4 text-right text-slate-300">
                              {row.estimatedCostUsd !== null
                                ? `$${row.estimatedCostUsd.toFixed(6)}`
                                : 'No configurado'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: LÍMITES Y RETENCIÓN */}
          {activeTab === 'configuracion' && (
            <div className="max-w-3xl space-y-6">
              {!configDraft ? (
                <div className="py-12 flex items-center justify-center text-xs text-slate-400 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
                  Cargando parámetros de configuración...
                </div>
              ) : (
                <form
                  onSubmit={handleSaveConfig}
                  className="rounded-xl border border-white/10 bg-[#111216] p-5 sm:p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Límites de consumo, modelo y privacidad
                      </h3>
                      <p className="text-xs text-slate-400">
                        Se aplican dinámicamente en <code>/api/chat</code> sin necesidad de
                        redesplegar.
                      </p>
                    </div>
                    {envDefaults && (
                      <span className="text-[11px] text-slate-400">
                        Defaults env: {envDefaults.rateLimitHourly}/h ·{' '}
                        {envDefaults.rateLimitDailyGlobal}/día
                      </span>
                    )}
                  </div>

                  {configFeedback && (
                    <div
                      className={`rounded-xl px-4 py-3 text-xs border ${
                        configFeedback.type === 'ok'
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                          : 'border-red-500/30 bg-red-500/10 text-red-200'
                      }`}
                    >
                      {configFeedback.message}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Modelo Gemini (o <code>auto</code>)
                      </label>
                      <input
                        type="text"
                        value={configDraft.geminiModel}
                        onChange={(e) =>
                          setConfigDraft({ ...configDraft, geminiModel: e.target.value })
                        }
                        className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Retención de transcripciones (días)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={configDraft.retentionDays}
                        onChange={(e) =>
                          setConfigDraft({ ...configDraft, retentionDays: e.target.value })
                        }
                        className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Límite por visitante / hora
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={configDraft.rateLimitHourly}
                        onChange={(e) =>
                          setConfigDraft({ ...configDraft, rateLimitHourly: e.target.value })
                        }
                        className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Límite global diario (tienda)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={100000}
                        value={configDraft.rateLimitDailyGlobal}
                        onChange={(e) =>
                          setConfigDraft({
                            ...configDraft,
                            rateLimitDailyGlobal: e.target.value,
                          })
                        }
                        className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Máximo tokens de salida por respuesta
                      </label>
                      <input
                        type="number"
                        min={100}
                        max={4096}
                        value={configDraft.maxOutputTokens}
                        onChange={(e) =>
                          setConfigDraft({ ...configDraft, maxOutputTokens: e.target.value })
                        }
                        className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Máximo caracteres por mensaje
                      </label>
                      <input
                        type="number"
                        min={100}
                        max={4000}
                        value={configDraft.maxInputChars}
                        onChange={(e) =>
                          setConfigDraft({ ...configDraft, maxInputChars: e.target.value })
                        }
                        className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Mensajes de historial enviados al modelo
                      </label>
                      <input
                        type="number"
                        min={2}
                        max={30}
                        value={configDraft.maxHistoryMessages}
                        onChange={(e) =>
                          setConfigDraft({
                            ...configDraft,
                            maxHistoryMessages: e.target.value,
                          })
                        }
                        className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          USD / 1M entrada (opc.)
                        </label>
                        <input
                          type="number"
                          step="0.0001"
                          min={0}
                          placeholder="Ej. 0.10"
                          value={configDraft.inputCostPer1mUsd}
                          onChange={(e) =>
                            setConfigDraft({
                              ...configDraft,
                              inputCostPer1mUsd: e.target.value,
                            })
                          }
                          className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          USD / 1M salida (opc.)
                        </label>
                        <input
                          type="number"
                          step="0.0001"
                          min={0}
                          placeholder="Ej. 0.40"
                          value={configDraft.outputCostPer1mUsd}
                          onChange={(e) =>
                            setConfigDraft({
                              ...configDraft,
                              outputCostPer1mUsd: e.target.value,
                            })
                          }
                          className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Nota adicional para el asesor (opcional, máx. 600 caracteres)
                    </label>
                    <textarea
                      rows={3}
                      maxLength={600}
                      value={configDraft.systemInstructionsExtra}
                      onChange={(e) =>
                        setConfigDraft({
                          ...configDraft,
                          systemInstructionsExtra: e.target.value,
                        })
                      }
                      placeholder="Ej: Recordar que por temporada de carreras los envíos nacionales salen al día siguiente."
                      className="w-full rounded-lg bg-black/60 border border-white/15 px-3 py-2 text-xs text-white placeholder-slate-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      disabled={cleanupRunning}
                      onClick={handleRunCleanup}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/50 hover:bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition disabled:opacity-60"
                    >
                      {cleanupRunning ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      Purgar expirados ahora
                    </button>

                    <button
                      type="submit"
                      disabled={configSaving}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#E10600] hover:bg-red-700 px-5 py-2.5 text-xs font-bold text-white transition disabled:opacity-60"
                    >
                      {configSaving ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                      Guardar cambios
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Conversation Detail Modal */}
      {selectedConv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80"
            onClick={() => setSelectedConv(null)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[85vh] rounded-2xl border border-white/10 bg-[#111216] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Detalle de conversación · {selectedConv.id.slice(0, 8)}
                </h3>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  {formatDateTime(selectedConv.started_at)} ·{' '}
                  {selectedConv.total_tokens.toLocaleString('es-CO')} tokens · WhatsApp:{' '}
                  {selectedConv.whatsapp_clicked ? 'Sí' : 'No'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedConv(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {!selectedConv.consent_given ? (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-xs text-amber-200">
                  Esta sesión no otorgó consentimiento para guardar el texto de los mensajes. Solo
                  están disponibles sus métricas anónimas.
                </div>
              ) : detailLoading ? (
                <div className="py-10 flex items-center justify-center text-xs text-slate-400 gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
                  Cargando mensajes...
                </div>
              ) : selectedMessages.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-8">
                  No hay mensajes guardados en esta conversación.
                </p>
              ) : (
                selectedMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl p-3 text-xs space-y-1 ${
                      msg.role === 'user'
                        ? 'bg-white/10 text-white ml-8'
                        : 'bg-black/50 border border-white/10 text-slate-200 mr-8'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-bold uppercase tracking-wider flex items-center gap-1">
                        {msg.role === 'user' ? (
                          'Visitante'
                        ) : (
                          <>
                            <Bot className="w-3 h-3 text-orange-400" />
                            Q&apos;Parche AI
                          </>
                        )}
                      </span>
                      <span className="tabular-nums">
                        {formatDateTime(msg.created_at)}
                        {msg.role === 'assistant' && msg.total_tokens > 0
                          ? ` · ${msg.total_tokens} tok`
                          : ''}
                      </span>
                    </div>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    {msg.recommended_product_ids && msg.recommended_product_ids.length > 0 && (
                      <div className="pt-1 flex items-center gap-1.5 text-[11px] text-orange-300">
                        <Sparkles className="w-3 h-3" />
                        Recomendó: {msg.recommended_product_ids.join(', ')}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
