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

test('Postgres upgrades the visits-only schema and keeps historic visits',async t=>{
 const {PGlite}=await import('@electric-sql/pglite')
 const {postgres}=await import('./api/park.js')
 const pg=new PGlite()
 t.after(()=>pg.close())
 const db=postgres(async (strings,...params)=>{
  const query=strings.reduce((s,part,i)=>s+'$'+i+part)
  return (await pg.query(query,params)).rows
 })
 await pg.exec("CREATE TABLE visits(visitor text,day date,PRIMARY KEY(visitor,day)); INSERT INTO visits VALUES ('existing','2025-01-01')")
 const stats=()=>handle({action:'stats',password:env.ADMIN_PASSWORD},db,env)
 const [status,first]=await stats()
 assert.equal(status,200)
 assert.equal(first.rows[3].visits,1)
 assert.deepEqual(first.contacts,[])
 for(const phone of ['0612345678','+212612345678'])await handle({phone},db,env)
 const [,after]=await stats()
 assert.equal(after.rows[3].visits,2)
 assert.equal(after.contacts.length,1)
})
