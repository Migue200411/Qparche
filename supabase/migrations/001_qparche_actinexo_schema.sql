-- Actinexo / Q'Parche AI — Migración inicial PostgreSQL para Supabase
-- Ejecuta este script completo en el SQL Editor de tu proyecto Supabase.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Negocios registrados en Actinexo (multi-tenant por business_id)
CREATE TABLE IF NOT EXISTS public.businesses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  domain TEXT,
  whatsapp_number TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'COP',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Configuración, límites y retención por negocio
CREATE TABLE IF NOT EXISTS public.business_configs (
  business_id TEXT PRIMARY KEY REFERENCES public.businesses(id) ON DELETE CASCADE,
  gemini_model TEXT NOT NULL DEFAULT 'auto',
  rate_limit_hourly INTEGER NOT NULL DEFAULT 10 CHECK (rate_limit_hourly > 0 AND rate_limit_hourly <= 1000),
  rate_limit_daily_global INTEGER NOT NULL DEFAULT 100 CHECK (rate_limit_daily_global > 0 AND rate_limit_daily_global <= 100000),
  max_output_tokens INTEGER NOT NULL DEFAULT 300 CHECK (max_output_tokens >= 100 AND max_output_tokens <= 4096),
  max_input_chars INTEGER NOT NULL DEFAULT 600 CHECK (max_input_chars >= 100 AND max_input_chars <= 4000),
  max_history_messages INTEGER NOT NULL DEFAULT 6 CHECK (max_history_messages >= 2 AND max_history_messages <= 30),
  retention_days INTEGER NOT NULL DEFAULT 30 CHECK (retention_days >= 1 AND retention_days <= 365),
  input_cost_per_1m_usd NUMERIC(10, 6),
  output_cost_per_1m_usd NUMERIC(10, 6),
  system_instructions_extra TEXT,
  catalog_snapshot JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT
);

-- 3. Lista de administradores autorizados por negocio
CREATE TABLE IF NOT EXISTS public.business_admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id TEXT NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id UUID,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin', 'viewer')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (business_id, email)
);

-- 4. Metadatos agregados de conversaciones (sin contenido textual salvo consentimiento explícito)
CREATE TABLE IF NOT EXISTS public.ai_conversations (
  id UUID PRIMARY KEY,
  business_id TEXT NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  session_hash TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'finalized', 'error', 'rate_limited')),
  primary_product_id TEXT,
  mentioned_product_ids TEXT[] NOT NULL DEFAULT '{}',
  mentioned_teams TEXT[] NOT NULL DEFAULT '{}',
  purpose TEXT CHECK (purpose IN ('personal', 'regalo') OR purpose IS NULL),
  size_requested TEXT,
  asked_price BOOLEAN NOT NULL DEFAULT false,
  asked_availability BOOLEAN NOT NULL DEFAULT false,
  asked_sizes BOOLEAN NOT NULL DEFAULT false,
  asked_shipping BOOLEAN NOT NULL DEFAULT false,
  whatsapp_clicked BOOLEAN NOT NULL DEFAULT false,
  consent_given BOOLEAN NOT NULL DEFAULT false,
  consent_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  message_count INTEGER NOT NULL DEFAULT 0,
  prompt_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  total_tokens INTEGER NOT NULL DEFAULT 0,
  model_used TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_activity_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_biz_activity
  ON public.ai_conversations (business_id, last_activity_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_biz_consent
  ON public.ai_conversations (business_id, consent_given, last_activity_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_biz_session
  ON public.ai_conversations (business_id, session_hash);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_expires
  ON public.ai_conversations (expires_at)
  WHERE expires_at IS NOT NULL;

-- 5. Historial de mensajes (se inserta ÚNICAMENTE cuando el visitante autoriza consent_given = true)
CREATE TABLE IF NOT EXISTS public.ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
  business_id TEXT NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  recommended_product_ids TEXT[] NOT NULL DEFAULT '{}',
  model_used TEXT,
  prompt_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  total_tokens INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ai_messages_conv_created
  ON public.ai_messages (conversation_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_ai_messages_biz_created
  ON public.ai_messages (business_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_messages_expires
  ON public.ai_messages (expires_at);

-- 6. Registro técnico de solicitudes y consumo de tokens de Gemini (sin PII)
CREATE TABLE IF NOT EXISTS public.ai_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id TEXT NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES public.ai_conversations(id) ON DELETE SET NULL,
  session_hash TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('success', 'error', 'rate_limited', 'rejected')),
  error_code TEXT,
  http_status INTEGER NOT NULL,
  model_used TEXT,
  prompt_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  total_tokens INTEGER NOT NULL DEFAULT 0,
  tokens_source TEXT NOT NULL DEFAULT 'unavailable' CHECK (tokens_source IN ('gemini_usage_metadata', 'unavailable')),
  latency_ms INTEGER,
  rate_limit_store TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_requests_biz_created
  ON public.ai_requests (business_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_requests_biz_status_created
  ON public.ai_requests (business_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_requests_biz_model_created
  ON public.ai_requests (business_id, model_used, created_at DESC);

-- 7. Eventos comerciales idempotentes (apertura, productos consultados, clics a WhatsApp, etc.)
CREATE TABLE IF NOT EXISTS public.commercial_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id TEXT NOT NULL,
  business_id TEXT NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES public.ai_conversations(id) ON DELETE SET NULL,
  session_hash TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (
    event_type IN (
      'assistant_opened',
      'conversation_started',
      'message_processed',
      'query_failed',
      'product_consulted',
      'whatsapp_clicked',
      'contact_registered',
      'consent_withdrawn'
    )
  ),
  product_id TEXT,
  team TEXT,
  category TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (business_id, event_id)
);

CREATE INDEX IF NOT EXISTS idx_commercial_events_biz_created
  ON public.commercial_events (business_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_commercial_events_biz_type_created
  ON public.commercial_events (business_id, event_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_commercial_events_biz_product
  ON public.commercial_events (business_id, product_id, created_at DESC)
  WHERE product_id IS NOT NULL;

-- 8. Contactos comerciales capturados voluntariamente con consentimiento expreso (Ley 1581 Colombia)
CREATE TABLE IF NOT EXISTS public.commercial_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id TEXT NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES public.ai_conversations(id) ON DELETE SET NULL,
  session_hash TEXT,
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  interested_product_id TEXT,
  interested_product_name TEXT,
  preferred_size TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'nuevo' CHECK (
    status IN ('nuevo', 'contactado', 'en_proceso', 'cerrado', 'descartado')
  ),
  seller_notes TEXT,
  consent_given BOOLEAN NOT NULL CHECK (consent_given = true),
  consent_text_version TEXT NOT NULL DEFAULT 'ley1581-co-v1',
  consent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  retention_until TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '180 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_commercial_leads_biz_created
  ON public.commercial_leads (business_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_commercial_leads_biz_status
  ON public.commercial_leads (business_id, status, created_at DESC);

-- Seed inicial único para Q'Parche
INSERT INTO public.businesses (id, name, slug, domain, whatsapp_number, currency, is_active)
VALUES ('qparche', 'Q''Parche', 'qparche', 'https://qparche.vercel.app', '573004945790', 'COP', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.business_configs (
  business_id,
  gemini_model,
  rate_limit_hourly,
  rate_limit_daily_global,
  max_output_tokens,
  max_input_chars,
  max_history_messages,
  retention_days
)
VALUES ('qparche', 'auto', 10, 100, 300, 600, 6, 30)
ON CONFLICT (business_id) DO NOTHING;

-- Función de verificación administrativa para Row Level Security
CREATE OR REPLACE FUNCTION public.is_business_admin(target_business_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.business_admins ba
    WHERE ba.business_id = target_business_id
      AND ba.is_active = true
      AND lower(ba.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Función de limpieza de historiales y contactos vencidos según retención
CREATE OR REPLACE FUNCTION public.cleanup_expired_assistant_data(target_business_id TEXT DEFAULT NULL)
RETURNS TABLE (deleted_messages BIGINT, cleared_conversations BIGINT, deleted_leads BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted_messages BIGINT := 0;
  v_cleared_conversations BIGINT := 0;
  v_deleted_leads BIGINT := 0;
BEGIN
  DELETE FROM public.ai_messages
  WHERE expires_at <= now()
    AND (target_business_id IS NULL OR business_id = target_business_id);
  GET DIAGNOSTICS v_deleted_messages = ROW_COUNT;

  UPDATE public.ai_conversations
  SET consent_given = false,
      expires_at = NULL
  WHERE expires_at IS NOT NULL
    AND expires_at <= now()
    AND (target_business_id IS NULL OR business_id = target_business_id);
  GET DIAGNOSTICS v_cleared_conversations = ROW_COUNT;

  DELETE FROM public.commercial_leads
  WHERE retention_until <= now()
    AND (target_business_id IS NULL OR business_id = target_business_id);
  GET DIAGNOSTICS v_deleted_leads = ROW_COUNT;

  RETURN QUERY SELECT v_deleted_messages, v_cleared_conversations, v_deleted_leads;
END;
$$;

-- Activar Row Level Security en todas las tablas
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commercial_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commercial_leads ENABLE ROW LEVEL SECURITY;

-- Políticas RLS: solo administradores autenticados de cada business_id (anon no tiene acceso)
DROP POLICY IF EXISTS admin_select_businesses ON public.businesses;
CREATE POLICY admin_select_businesses ON public.businesses
  FOR SELECT TO authenticated
  USING (public.is_business_admin(id));

DROP POLICY IF EXISTS admin_all_configs ON public.business_configs;
CREATE POLICY admin_all_configs ON public.business_configs
  FOR ALL TO authenticated
  USING (public.is_business_admin(business_id))
  WITH CHECK (public.is_business_admin(business_id));

DROP POLICY IF EXISTS admin_select_admins ON public.business_admins;
CREATE POLICY admin_select_admins ON public.business_admins
  FOR SELECT TO authenticated
  USING (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) OR public.is_business_admin(business_id));

DROP POLICY IF EXISTS admin_all_conversations ON public.ai_conversations;
CREATE POLICY admin_all_conversations ON public.ai_conversations
  FOR ALL TO authenticated
  USING (public.is_business_admin(business_id))
  WITH CHECK (public.is_business_admin(business_id));

DROP POLICY IF EXISTS admin_all_messages ON public.ai_messages;
CREATE POLICY admin_all_messages ON public.ai_messages
  FOR ALL TO authenticated
  USING (public.is_business_admin(business_id))
  WITH CHECK (public.is_business_admin(business_id));

DROP POLICY IF EXISTS admin_select_requests ON public.ai_requests;
CREATE POLICY admin_select_requests ON public.ai_requests
  FOR SELECT TO authenticated
  USING (public.is_business_admin(business_id));

DROP POLICY IF EXISTS admin_select_events ON public.commercial_events;
CREATE POLICY admin_select_events ON public.commercial_events
  FOR SELECT TO authenticated
  USING (public.is_business_admin(business_id));

DROP POLICY IF EXISTS admin_all_leads ON public.commercial_leads;
CREATE POLICY admin_all_leads ON public.commercial_leads
  FOR ALL TO authenticated
  USING (public.is_business_admin(business_id))
  WITH CHECK (public.is_business_admin(business_id));
