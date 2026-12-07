/// <reference types="vite/client" />
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

export function getSupabaseBrowserEnv(): { url: string; anonKey: string; configured: boolean } {
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/^["']|["']$/g, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim().replace(/^["']|["']$/g, '');
  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey),
  };
}

export function isSupabaseBrowserConfigured(): boolean {
  return getSupabaseBrowserEnv().configured;
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient;
  const { url, anonKey, configured } = getSupabaseBrowserEnv();
  if (!configured) return null;

  cachedClient = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return cachedClient;
}
