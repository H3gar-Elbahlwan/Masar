/**
 * Reads environment variables in one place.
 * Only variables starting with VITE_ reach the browser, and they are PUBLIC.
 * The Supabase URL and the anon (publishable) key are public by design: Row Level Security
 * is what protects the data. The service_role key must NEVER be placed here or anywhere in the repo.
 */
export const env = {
  appName: import.meta.env.VITE_APP_NAME ?? 'MASAR',
  supabaseUrl: (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '',
  supabaseAnonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '',
} as const
