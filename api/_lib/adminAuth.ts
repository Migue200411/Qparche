import { cleanEnvValue, getDefaultBusinessId } from './env.js';
import { getSupabaseAdmin } from './supabaseAdmin.js';

export interface VerifiedAdminContext {
  userId: string;
  email: string;
  businessId: string;
  role: string;
}

export interface AdminAuthResult {
  ok: boolean;
  status?: number;
  code?: string;
  error?: string;
  admin?: VerifiedAdminContext;
}

function getAllowedEmailsFromEnv(): Set<string> {
  const raw = cleanEnvValue(process.env.ADMIN_ALLOWED_EMAILS);
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
  );
}

export async function verifyAdminRequest(
  headers: Record<string, string | string[] | undefined>,
  requestedBusinessId?: string
): Promise<AdminAuthResult> {
  const businessId = (requestedBusinessId || '').trim() || getDefaultBusinessId();
  const supabase = getSupabaseAdmin();

  if (!supabase.configured || !supabase.client) {
    return {
      ok: false,
      status: 503,
      code: 'SUPABASE_NOT_CONFIGURED',
      error: `Falta configurar Supabase en el servidor (${supabase.missingVars.join(', ')}).`,
    };
  }

  const authHeaderRaw = headers.authorization || headers.Authorization;
  const authHeader = Array.isArray(authHeaderRaw) ? authHeaderRaw[0] : authHeaderRaw;

  if (!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
    return {
      ok: false,
      status: 401,
      code: 'MISSING_AUTH_TOKEN',
      error: 'Debes iniciar sesión como administrador para acceder a este recurso.',
    };
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return {
      ok: false,
      status: 401,
      code: 'MISSING_AUTH_TOKEN',
      error: 'Token de sesión inválido o vacío.',
    };
  }

  try {
    const { data, error } = await supabase.client.auth.getUser(token);
    if (error || !data?.user) {
      return {
        ok: false,
        status: 401,
        code: 'INVALID_OR_EXPIRED_SESSION',
        error: 'Tu sesión expiró o no es válida. Inicia sesión nuevamente.',
      };
    }

    const email = (data.user.email || '').trim().toLowerCase();
    if (!email) {
      return {
        ok: false,
        status: 403,
        code: 'ADMIN_EMAIL_REQUIRED',
        error: 'La cuenta autenticada no tiene un correo electrónico verificado.',
      };
    }

    const allowedEnvEmails = getAllowedEmailsFromEnv();
    const isInEnvAllowlist = allowedEnvEmails.has(email);

    const { data: adminRow, error: adminErr } = await supabase.client
      .from('business_admins')
      .select('id, role, is_active, user_id')
      .eq('business_id', businessId)
      .ilike('email', email)
      .maybeSingle();

    const isInDbAllowlist = Boolean(!adminErr && adminRow && adminRow.is_active);

    if (!isInEnvAllowlist && !isInDbAllowlist) {
      return {
        ok: false,
        status: 403,
        code: 'FORBIDDEN_ADMIN',
        error:
          'Tu cuenta no está autorizada para administrar Q\'Parche Analytics. Verifica business_admins o ADMIN_ALLOWED_EMAILS.',
      };
    }

    // Backfill user_id on business_admins if row exists without user_id
    if (adminRow && !adminRow.user_id) {
      await supabase.client
        .from('business_admins')
        .update({ user_id: data.user.id })
        .eq('id', adminRow.id);
    }

    return {
      ok: true,
      admin: {
        userId: data.user.id,
        email,
        businessId,
        role: adminRow?.role || 'admin',
      },
    };
  } catch (err) {
    console.error('[QParche][AdminAuth]', err);
    return {
      ok: false,
      status: 500,
      code: 'AUTH_VERIFICATION_FAILED',
      error: 'No fue posible verificar la sesión administrativa en Supabase.',
    };
  }
}
