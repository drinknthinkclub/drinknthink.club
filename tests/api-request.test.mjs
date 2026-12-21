import assert from 'node:assert/strict'
import test from 'node:test'
import { sameOrigin, eventFormData } from '../lib/api-request.ts'
const target='https://drinknthink.club/api/events'
test('same-origin writes allowed',()=>assert.doesNotThrow(()=>sameOrigin(new Request(target,{headers:{origin:'https://drinknthink.club'}}))))
for (const origin of ['https://drinknthink.club', 'https://www.drinknthink.club']) test(`allow public origin behind proxy ${origin}`,()=>assert.doesNotThrow(()=>sameOrigin(new Request('http://localhost:3000/api/events',{headers:{origin}}))))
for (const origin of ['http://drinknthink.club','https://drinknthink.club.attacker.example','https://attacker.example']) test(`reject untrusted proxy origin ${origin}`,()=>assert.throws(()=>sameOrigin(new Request('http://localhost:3000/api/events',{headers:{origin,'x-forwarded-host':new URL(origin).host,'x-forwarded-proto':'https'}})),{status:403}))
for(const origin of [null,'https://attacker.example','null']) test(`reject origin ${origin}`,()=>assert.throws(()=>sameOrigin(new Request(target,{headers:origin?{origin}:{}})),{status:403}))
test('reject JSON for multipart endpoint',async()=>assert.rejects(eventFormData(new Request(target,{method:'POST',body:'{}',headers:{'content-type':'application/json'}})),{status:415}))
test('reject oversized declared body',async()=>assert.rejects(eventFormData(new Request(target,{method:'POST',body:'x',headers:{'content-type':'multipart/form-data; boundary=x','content-length':String(7*1024*1024)}})),{status:413}))
test('reject malformed multipart body',async()=>assert.rejects(eventFormData(new Request(target,{method:'POST',body:'not multipart',headers:{'content-type':'multipart/form-data; boundary=x'}})),{status:400}))
test('parse form fields and image payload',async()=>{const form=new FormData();form.set('name','A pub talk');form.set('cover',new File([new Uint8Array([137,80,78,71])],'cover.png',{type:'image/png'}));const parsed=await eventFormData(new Request(target,{method:'POST',body:form}));assert.equal(parsed.get('name'),'A pub talk');assert.equal(parsed.get('cover').size,4)})
