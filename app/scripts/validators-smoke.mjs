import { checkName, checkEmail, checkPassword, isValidCardId } from '../src/lib/validators.ts'
import { completedSet, emptyRow, mergeForSync, parseLocal, serializeLocal } from '../src/lib/progressModel.ts'
let f = 0; const ok = (c, m) => { if (!c) { f++; console.log('FAIL', m) } }
ok(checkName('  هاجر ').ok && checkName('  هاجر ').value === 'هاجر', 'name trim')
ok(!checkName('   ').ok && !checkName('a'.repeat(61)).ok, 'name limits')
ok(!checkName('x\u0000y').ok === false && checkName('x\u0000y').value === 'xy', 'control chars removed')
ok(checkEmail(' A@b.co ').value === 'a@b.co' && !checkEmail('a@b').ok, 'email')
ok(!checkPassword('short').ok && !checkPassword('aaaaaaaaaa').ok && !checkPassword('a'.repeat(73)).ok && !checkPassword('me@x.com', 'me@x.com').ok && checkPassword('Cairo-2026-ok').ok, 'password')
ok(isValidCardId('cloud.p0-04-lab') && isValidCardId('devops.top-01-01-01') && isValidCardId('net.f01') && !isValidCardId("x'; drop") && !isValidCardId('a'.repeat(130)), 'card id')
ok(completedSet([{ card_id: 'a.b', done: true }, { card_id: 'a.c', done: false }]).size === 1, 'completedSet')
// device copy: round trip, bad data dropped, unknown cards dropped
const known = (id) => id.startsWith('net.')
const a = new Map([['net.f01', { ...emptyRow('net.f01'), done: true, seconds_spent: 50 }]])
const back = parseLocal(serializeLocal(a), known)
ok(back.get('net.f01')?.done === true && back.get('net.f01')?.seconds_spent === 50, 'local round trip')
ok(parseLocal('not json', known).size === 0 && parseLocal(null, known).size === 0 && parseLocal('{"rows":5}', known).size === 0, 'bad local ignored')
ok(parseLocal(JSON.stringify({ rows: [{ card_id: 'zzz.x', done: true }, { card_id: 'net.f02', done: 'yes', seconds_spent: -9 }] }), known).get('net.f02')?.done === false, 'untrusted rows cleaned')
// merge on first sign-in: nothing lost, only missing parts are sent
const local = new Map([['net.f01', { ...emptyRow('net.f01'), done: true }], ['net.f02', { ...emptyRow('net.f02'), lab_done: true }]])
const remote = new Map([['net.f01', { ...emptyRow('net.f01'), done: true }], ['net.f03', { ...emptyRow('net.f03'), done: true }]])
const { merged, toSave } = mergeForSync(local, remote)
ok(merged.size === 3 && merged.get('net.f03').done && merged.get('net.f02').lab_done, 'merge keeps both sides')
ok(toSave.length === 1 && toSave[0].card_id === 'net.f02', 'only the missing row is saved')
console.log(f ? f + ' failures' : 'validators smoke ok'); process.exit(f ? 1 : 0)
