import { supabase } from './supabase'
import { checkEmail, checkName, checkPassword } from './validators'

export type Result = { ok: true; message?: string } | { ok: false; message: string }

const NOT_READY: Result = { ok: false, message: 'الحسابات مش متفعلة دلوقتي. تقدر تتصفح المسارات عادي.' }
const GENERIC: Result = { ok: false, message: 'حصلت مشكلة، حاول تاني بعد شوية' }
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
  if (error) return GENERIC
  return { ok: true, message: 'بعتنالك رسالة على الإيميل. افتحها وأكد الحساب عشان تدخل.' }
}

export async function signInWithEmail(email: string, password: string): Promise<Result> {
  if (!supabase) return NOT_READY
  const e = checkEmail(email)
  if (!e.ok || password.length === 0) return { ok: false, message: 'الإيميل أو الباسورد غلط' }
  const { error } = await supabase.auth.signInWithPassword({ email: e.value, password })
  return error ? { ok: false, message: 'الإيميل أو الباسورد غلط' } : { ok: true }
}

export async function requestPasswordReset(email: string): Promise<Result> {
  if (!supabase) return NOT_READY
  const e = checkEmail(email)
  if (!e.ok) return e
  await supabase.auth.resetPasswordForEmail(e.value, { redirectTo: `${origin()}/reset-password` })
  return { ok: true, message: 'لو الإيميل ده متسجل عندنا، هتوصلك رسالة فيها رابط تغيير الباسورد.' }
}

export async function setNewPassword(password: string): Promise<Result> {
  if (!supabase) return NOT_READY
  const p = checkPassword(password)
  if (!p.ok) return p
  const { error } = await supabase.auth.updateUser({ password: p.value })
  return error ? GENERIC : { ok: true, message: 'اتغير الباسورد' }
}

export async function updateDisplayName(userId: string, name: string): Promise<Result> {
  if (!supabase) return NOT_READY
  const n = checkName(name)
  if (!n.ok) return n
  const { error } = await supabase.from('profiles').update({ display_name: n.value }).eq('id', userId)
  return error ? GENERIC : { ok: true, message: 'اتحدث الاسم' }
}

export async function signOut(): Promise<void> {
  await supabase?.auth.signOut()
}
