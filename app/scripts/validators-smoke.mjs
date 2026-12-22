import { checkName, checkEmail, checkPassword, isValidCardId } from '../src/lib/validators.ts'
import { completedSet } from '../src/lib/progressModel.ts'
let f = 0; const ok = (c, m) => { if (!c) { f++; console.log('FAIL', m) } }
ok(checkName('  هاجر ').ok && checkName('  هاجر ').value === 'هاجر', 'name trim')
ok(!checkName('   ').ok && !checkName('a'.repeat(61)).ok, 'name limits')
ok(!checkName('x\u0000y').ok === false && checkName('x\u0000y').value === 'xy', 'control chars removed')
ok(checkEmail(' A@b.co ').value === 'a@b.co' && !checkEmail('a@b').ok, 'email')
ok(!checkPassword('short').ok && !checkPassword('aaaaaaaaaa').ok && !checkPassword('a'.repeat(73)).ok && !checkPassword('me@x.com', 'me@x.com').ok && checkPassword('Cairo-2026-ok').ok, 'password')
ok(isValidCardId('cloud.p0-04-lab') && isValidCardId('devops.top-01-01-01') && isValidCardId('net.f01') && !isValidCardId("x'; drop") && !isValidCardId('a'.repeat(130)), 'card id')
ok(completedSet([{ card_id: 'a.b', done: true }, { card_id: 'a.c', done: false }]).size === 1, 'completedSet')
console.log(f ? f + ' failures' : 'validators smoke ok'); process.exit(f ? 1 : 0)
