// Server-side account deletion for MASAR.
//
// Why this exists: a browser cannot delete a Supabase auth user. The only key that can is the
// service_role key, and shipping it to the browser would hand every visitor the whole database. So the
// delete runs here, where that key lives in the function's own environment.
//
// Deploy (from the project root, once):
//   supabase functions deploy delete-account
// Nothing else to configure: SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are
// provided to every Edge Function by Supabase.
//
// The function deletes only the caller's own account. Who the caller is comes from their JWT, never
// from the request body.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })

/** Every table that stores something for a user. `profiles` is keyed by `id`, the rest by `user_id`. */
const OWNED_ROWS: readonly { table: string; column: string }[] = [
  { table: 'card_progress', column: 'user_id' },
  { table: 'saved_opportunities', column: 'user_id' },
  { table: 'xp_events', column: 'user_id' },
  { table: 'quiz_results', column: 'user_id' },
  { table: 'profiles', column: 'id' },
]

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return reply({ error: 'method_not_allowed' }, 405)

  const url = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !anonKey || !serviceKey) return reply({ error: 'not_configured' }, 500)

  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim()
  if (!token) return reply({ error: 'not_signed_in' }, 401)

  // The token decides whose account this is.
  const asCaller = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  })
  const { data: caller, error: callerError } = await asCaller.auth.getUser(token)
  const userId = caller?.user?.id
  if (callerError || !userId) return reply({ error: 'not_signed_in' }, 401)

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })

  // Rows first. If the auth delete then fails, the account still exists and can be retried, rather
  // than the login disappearing while data stays behind.
  const removed: Record<string, number> = {}
  for (const { table, column } of OWNED_ROWS) {
    const { error, count } = await admin.from(table).delete({ count: 'exact' }).eq(column, userId)
    if (error) return reply({ error: 'rows_failed', table, message: error.message }, 500)
    removed[table] = count ?? 0
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(userId)
  if (deleteError) return reply({ error: 'auth_failed', message: deleteError.message }, 500)

  // Only a gone user counts as gone: ask again before telling the browser it was deleted.
  const { data: check } = await admin.auth.admin.getUserById(userId)
  if (check?.user) return reply({ error: 'auth_survived' }, 500)

  return reply({ deleted: true, userId, rows: removed })
})
