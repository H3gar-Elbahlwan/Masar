import type { Card } from './types'

// The master has no field that marks attack labs, so this is a decision of the platform:
// every pentest card with a lab, plus any other card whose lab text names an attack tool or technique.
// Over-warning is the safe side. The build check lists the non-pentest matches for review.
const ATTACK = /(penetration|pentest|exploit|metasploit|kali|sqlmap|burp|hydra|hashcat|john the ripper|reverse shell|privilege escalation|\bxss\b|sql injection|\bctf\b|اختراق|هجوم|استغلال|ثغر)/i

export function isAttackLab(c: Card): boolean {
  if (!c.practical_lab) return false
  if (c.track === 'pentest') return true
  const text = `${c.practical_lab.description ?? ''} ${c.title_en ?? ''}`
  return ATTACK.test(text)
}
