// Fails when something that looks like a secret is in the repo files (outside node_modules and .env).
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const skip = new Set(['node_modules', 'dist', '.git', 'reference'])
const ext = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.md', '.sql', '.html', '.css', '.example', ''])
const rules = [
  [/service_role\s*[:=]\s*['"`]?[A-Za-z0-9._-]{20,}/i, 'service_role value'],
  [/sb_secret_[A-Za-z0-9_-]{10,}/, 'Supabase secret key'],
  [/eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/, 'JWT'],
  [/client_secret['"]?\s*[:=]\s*['"`][^'"`]{8,}/i, 'OAuth client secret'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
]
const hits = []
const walk = (dir) => { for (const n of readdirSync(dir)) {
  if (skip.has(n) || n === '.env') continue
  const p = join(dir, n); const s = statSync(p)
  if (s.isDirectory()) walk(p)
  else if (s.size < 5e6 && ext.has(extname(n)) && n !== 'masar-master.json') {
    const t = readFileSync(p, 'utf8'); for (const [re, label] of rules) if (re.test(t)) hits.push(`${p.replace(root, '')}: ${label}`) } } }
walk(root)
console.log(hits.length ? 'SECRETS FOUND:\n' + hits.join('\n') : 'secret scan: clean')
process.exit(hits.length ? 1 : 0)
