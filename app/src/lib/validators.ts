// Input checks used before anything is sent. The database enforces the same limits again.
export const NAME_MAX = 60
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 72 // bcrypt limit used by Supabase Auth
const CARD_ID = /^[a-z0-9-]+\.[A-Za-z0-9._-]+$/

export type Check = { ok: true; value: string } | { ok: false; message: string }

export function checkName(raw: string): Check {
  const v = raw.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  if (v.length < 1) return { ok: false, message: 'اكتب اسمك' }
  if (v.length > NAME_MAX) return { ok: false, message: 'الاسم طويل، الحد الأقصى ٦٠ حرف' }
  return { ok: true, value: v }
}

export function checkEmail(raw: string): Check {
  const v = raw.trim().toLowerCase()
  if (v.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return { ok: false, message: 'الإيميل مش مكتوب صح' }
  return { ok: true, value: v }
}

export function checkPassword(pw: string, email = ''): Check {
  if (pw.length < PASSWORD_MIN) return { ok: false, message: 'الباسورد لازم يكون ٨ حروف على الأقل' }
  if (pw.length > PASSWORD_MAX) return { ok: false, message: 'الباسورد طويل، الحد الأقصى ٧٢ حرف' }
  if (email && pw.toLowerCase() === email.trim().toLowerCase()) return { ok: false, message: 'الباسورد مينفعش يطابق الإيميل' }
  if (/^(.)\1+$/.test(pw)) return { ok: false, message: 'الباسورد ضعيف، جرّب حاجة أصعب' }
  return { ok: true, value: pw }
}

export function isValidCardId(id: string): boolean {
  return id.length <= 120 && CARD_ID.test(id)
}
