import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {handle} from './api/park.js'
import {randomBytes} from 'node:crypto'
const db=new DatabaseSync('demo.sqlite')
db.exec(readFileSync('schema.sql','utf8').replace('visitor text','visitor text'))
db.exec('CREATE TABLE IF NOT EXISTS config(secret text)')
if(!db.prepare('SELECT * FROM config').get())db.prepare('INSERT INTO config VALUES (?)').run(randomBytes(32).toString('hex'))
const env={PHONE_SECRET:db.prepare('SELECT * FROM config').get().secret,ADMIN_PASSWORD:process.env.ADMIN_PASSWORD||readFileSync('.env.admin','utf8').trim()}
const store={
 contacts:()=>db.prepare('SELECT phone,count(*) visits,max(day) last FROM contacts JOIN visits USING(visitor) GROUP BY phone ORDER BY last DESC,phone').all(),
 visit(id,day,phone){
 db.exec('BEGIN')
 let added
 try{
 db.prepare('INSERT INTO contacts VALUES (?,?) ON CONFLICT(visitor) DO NOTHING').run(id,phone)
 added=db.prepare('INSERT OR IGNORE INTO visits VALUES (?,?)').run(id,day).changes
 db.exec('COMMIT')
 }catch(error){db.exec('ROLLBACK');throw error}
 return {added:!!added,...db.prepare('SELECT count(*) total FROM visits WHERE visitor=?').get(id)}
 },
 stats:dates=>dates.map(d=>db.prepare('SELECT count(distinct visitor) people,count(*) visits FROM visits WHERE day>=?').get(d||''))
}
createServer(async(req,res)=>{
 try{
 if(req.url==='/api/park'&&req.method==='POST'&&req.headers['content-type']==='application/json'){
 let body=''
 for await(const chunk of req){body+=chunk;if(body.length>2048)throw Error()}
 const [status,data]=await handle(JSON.parse(body),store,env)
 res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(data))
 return
 }
 const file=req.url==='/'?'index.html':req.url.slice(1)
 if(!/^[\w-]+\.(html|js|css|woff2|svg)$/.test(file))throw Error()
 const data=readFileSync('public/'+file)
 res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml',woff2:'font/woff2'})[file.split('.')[1]])
 res.end(data)
 }catch{res.writeHead(404).end()}
}).listen(3030,'127.0.0.1',()=>console.log('http://127.0.0.1:3030'))

