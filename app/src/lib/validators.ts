// Input checks used before anything is sent. The database enforces the same limits again.
export const NAME_MAX = 60
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 72 // bcrypt limit used by Supabase Auth
const CARD_ID = /^[a-z0-9-]+\.[A-Za-z0-9._-]+$/

import type { MzKey } from './mzText'

export type Check = { ok: true; value: string } | { ok: false; key: MzKey }

export function checkName(raw: string): Check {
  // eslint-disable-next-line no-control-regex -- deliberate: the range is exactly the control characters we strip from a typed name
  const v = raw.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  if (v.length < 1) return { ok: false, key: 'nameEmpty' }
  if (v.length > NAME_MAX) return { ok: false, key: 'nameLong' }
  return { ok: true, value: v }
}

export function checkEmail(raw: string): Check {
  const v = raw.trim().toLowerCase()
  if (v.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return { ok: false, key: 'emailBad' }
  return { ok: true, value: v }
}

export function checkPassword(pw: string, email = ''): Check {
  if (pw.length < PASSWORD_MIN) return { ok: false, key: 'pwShort' }
  if (pw.length > PASSWORD_MAX) return { ok: false, key: 'pwLong' }
  if (email && pw.toLowerCase() === email.trim().toLowerCase()) return { ok: false, key: 'pwEmail' }
  if (/^(.)\1+$/.test(pw)) return { ok: false, key: 'pwWeak' }
  return { ok: true, value: pw }
}

export function isValidCardId(id: string): boolean {
  return id.length <= 120 && CARD_ID.test(id)
}
