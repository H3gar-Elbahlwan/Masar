import type { MzKey } from './mzText'
import { deleteAccountEverywhere } from './accountDelete'
import { clearAdminCache } from './adminCache'
import { supabase } from './supabase'
import { checkEmail, checkName, checkPassword } from './validators'

/** Results carry a text KEY so the page can show it in the chosen language. */
export type Result = { ok: true; key?: MzKey } | { ok: false; key: MzKey }

const NOT_READY: Result = { ok: false, key: 'notReady' }
const GENERIC: Result = { ok: false, key: 'generic' }
const origin = () => window.location.origin

// Messages never say whether an email exists, and never repeat server text.

export async function signInWithGoogle(): Promise<Result> {
  if (!supabase) return NOT_READY
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: origin() } })
  return error ? GENERIC : { ok: true }
}

export async function signUpWithEmail(name: string, email: string, password: string): Promise<Result> {
  if (!supabase) return NOT_READY
  const n = checkName(name), e = checkEmail(email)
  if (!n.ok) return n
  if (!e.ok) return e
  const p = checkPassword(password, e.value)
  if (!p.ok) return p
  const { error } = await supabase.auth.signUp({ email: e.value, password: p.value, options: { data: { full_name: n.value }, emailRedirectTo: origin() } })
  return error ? GENERIC : { ok: true, key: 'signupSent' }
}

export async function signInWithEmail(email: string, password: string): Promise<Result> {
  if (!supabase) return NOT_READY
  const e = checkEmail(email)
  if (!e.ok || password.length === 0) return { ok: false, key: 'badLogin' }
  const { error } = await supabase.auth.signInWithPassword({ email: e.value, password })
  return error ? { ok: false, key: 'badLogin' } : { ok: true }
}

export async function requestPasswordReset(email: string): Promise<Result> {
  if (!supabase) return NOT_READY
  const e = checkEmail(email)
  if (!e.ok) return e
  await supabase.auth.resetPasswordForEmail(e.value, { redirectTo: `${origin()}/reset-password` })
  return { ok: true, key: 'resetSent' }
}

export async function setNewPassword(password: string): Promise<Result> {
  if (!supabase) return NOT_READY
  const p = checkPassword(password)
  if (!p.ok) return p
  const { error } = await supabase.auth.updateUser({ password: p.value })
  return error ? GENERIC : { ok: true, key: 'pwChanged' }
}

export async function updateDisplayName(userId: string, name: string): Promise<Result> {
  if (!supabase) return NOT_READY
  const n = checkName(name)
  if (!n.ok) return n
  const { error } = await supabase.from('profiles').update({ display_name: n.value }).eq('id', userId)
  return error ? GENERIC : { ok: true, key: 'nameSaved' }
}

/**
 * Deletes the signed-in account: the rows and the auth user on the server, then the local session.
 * Success is reported only when the server confirmed the delete; see lib/accountDelete.ts for why
 * the browser cannot do this on its own.
 */
export async function deleteAccount(): Promise<Result> {
  const outcome = await deleteAccountEverywhere(supabase)
  return outcome.ok ? { ok: true, key: 'deleteDone' } : { ok: false, key: outcome.key }
}

export async function signOut(): Promise<void> {
  clearAdminCache()
  await supabase?.auth.signOut()
}
