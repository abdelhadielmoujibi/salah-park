import test from 'node:test'
import assert from 'node:assert/strict'
import {handle,periods} from './api/park.js'
const env={ADMIN_PASSWORD:'test',PHONE_SECRET:'secret'}
test('Casablanca midnight, Monday and month boundary',()=>{
 assert.deepEqual(periods(new Date('2026-05-31T23:01Z')),['2026-06-01','2026-06-01','2026-06-01'])
})
test('Moroccan formats share one daily identity',async()=>{
 const seen=new Set()
 const db={visit(id,date){const size=seen.size;seen.add(id+date);return seen.size>size}}
 for(const [phone,added] of [['0612345678',true],['٦١٢٣٤٥٦٧٨',false],['+212612345678',false]])
 assert.deepEqual(await handle({phone},db,env),[200,added])
 assert.equal((await handle({phone:'123'},db,env))[0],400)
 assert.equal((await handle({action:'stats',password:'bad'},db,env))[0],403)
})
