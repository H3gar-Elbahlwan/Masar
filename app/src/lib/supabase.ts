import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env } from './env'
import { safeStorage } from './safeStorage'

/**
 * Single browser client. Uses only the public URL and anon key from .env.
 * Returns null when they are missing, so the app still opens for browsing without an account.
 * The session is kept in safeStorage: a browser that blocks storage falls back to memory instead of
 * throwing while the client starts, which would break every screen for a visitor who is not signed in.
 */
export const supabase: SupabaseClient | null =
  env.supabaseUrl && env.supabaseAnonKey
    ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: safeStorage },
      })
    : null

export const accountsEnabled = supabase !== null
