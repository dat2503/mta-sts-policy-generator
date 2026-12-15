import assert from 'node:assert/strict'
import {generate} from './docs/policy.mjs'
const sample = {domain:'Example.ORG.', mode:'testing', age:'86400', patterns:'*.example.org, mx.other.org.\nMX.other.org',current:'a.example.org,b.a.example.org,example.org,mx.other.org',email:'tls@example.org',id:'A42'}
const run = opts => generate({...sample,...opts})
const r = run()
assert.deepEqual(r.missing,['b.a.example.org','example.org'])
assert.equal(r.file,'version: STSv1\r\nmode: testing\r\nmx: *.example.org\r\nmx: mx.other.org\r\nmax_age: 86400\r\n')
assert.equal(r.url,'https://mta-sts.example.org/.well-known/mta-sts.txt')
assert.equal(r.sts,'v=STSv1; id=A42')
assert.equal(r.tls,'v=TLSRPTv1; rua=mailto:tls@example.org')
assert.equal(r.tlsHost,'_smtp._tls.example.org')
assert.equal(r.stsHost,'_mta-sts.example.org')
assert.equal(run({email:''}).tls,'')
assert.equal(run({mode:'none',patterns:'',age:'0'}).file,'version: STSv1\r\nmode: none\r\nmax_age: 0\r\n')
assert.match(run({mode:'enforce',age:'31557600'}).file,/mode: enforce/)
for(const [field, values] of Object.entries({
  domain:['','127.0.0.1','bad..com','@example.org','-a.com','a-.com','a'.repeat(64)+'.org','localhost','https://example.org','*.example.org'],
  patterns:['','*.*.org','mx*.example.org','10 mx.example.org','*.com','1.2.3.4','*. example.org'],
  current:['*.example.org'],mode:['bad'],id:['','a-1','a'.repeat(33)],age:['-1','31557601','1.2','1e5'],email:['x@@example.org','a..b@test.com','a@example.com;rua=x']
})) for(const value of values) assert.throws(()=>run({[field]:value}), field+' '+value)
console.log('Policy, DNS, coverage and invalid input checks passed')
