import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { cleanEnvValue } from './env.js';

export interface SupabaseAdminResolution {
  configured: boolean;
  client: SupabaseClient | null;
  url: string;
  missingVars: string[];
}

let cachedSignature = '';
let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseAdminResolution {
  const url = cleanEnvValue(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL);
  const serviceRoleKey = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);

  const missingVars: string[] = [];
  if (!url) missingVars.push('SUPABASE_URL');
  if (!serviceRoleKey) missingVars.push('SUPABASE_SERVICE_ROLE_KEY');

  if (missingVars.length > 0) {
    return {
      configured: false,
      client: null,
      url,
      missingVars,
    };
  }

  let validUrl = false;
  try {
    const parsed = new URL(url);
    validUrl = parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    validUrl = false;
  }

  if (!validUrl) {
    return {
      configured: false,
      client: null,
      url: '',
      missingVars: ['SUPABASE_URL (formato inválido)'],
    };
  }

  const signature = `${url}::${serviceRoleKey.slice(0, 8)}:${serviceRoleKey.length}`;
  if (!cachedClient || cachedSignature !== signature) {
    cachedClient = createClient(url, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });
    cachedSignature = signature;
  }

  return {
    configured: true,
    client: cachedClient,
    url,
    missingVars: [],
  };
}
