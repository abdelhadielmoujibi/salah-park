import {neon} from '@neondatabase/serverless'
import {createHmac,timingSafeEqual} from 'node:crypto'
import parse from 'libphonenumber-js/max'

export function periods(now){
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Casablanca'}).format(now)
 const d=new Date(today)
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7)
 return [today,d.toISOString().slice(0,10),today.slice(0,8)+'01']
}
export async function handle(body,db,env,now=new Date()){
 const {PHONE_SECRET,ADMIN_PASSWORD}=env
 if(!PHONE_SECRET || !ADMIN_PASSWORD) throw Error('Missing configuration')
 const hash=s=>createHmac('sha256',PHONE_SECRET).update(s).digest()
 const [today,week,month]=periods(now)
 if(body?.action==='stats'){
  if(typeof body.password!=='string'||!timingSafeEqual(hash(body.password),hash(ADMIN_PASSWORD)))return [403,{}]
  return [200,{today,rows:await db.stats([today,week,month,null]),contacts:await db.contacts()}]
 }
 const raw=String(body?.phone??'').replace(/[٠-٩]/g,n=>n.charCodeAt(0)-1632).replace(/[\s()-]/g,'')
 const p=parse(raw.replace(/^00/,'+'),{defaultCountry:'MA',extract:false})
 if(!p?.isValid()||p.country!=='MA'||p.ext||!/^\+212[67]/.test(p.number)) return [400,{}]
 return [200,await db.visit(hash(p.number).toString('hex'),today,p.number)]
}
function postgres(){
 const sql=neon(process.env.DATABASE_URL)
 return {
  contacts:()=>sql`SELECT phone,count(*)::int visits,to_char(max(day),'YYYY-MM-DD') AS last FROM contacts JOIN visits USING(visitor) GROUP BY phone ORDER BY last DESC,phone`,
  async visit(id,day,phone){
   const added=await sql`WITH saved AS (INSERT INTO contacts VALUES (${id},${phone}) ON CONFLICT(visitor) DO NOTHING)
    INSERT INTO visits VALUES (${id},${day}) ON CONFLICT DO NOTHING RETURNING day`
   const [row]=await sql`SELECT count(*)::int AS total FROM visits WHERE visitor=${id}`
   return {added:!!added.length,total:row.total}
  },
  stats:dates=>sql`SELECT count(distinct visitor)::int AS people,count(visitor)::int AS visits
   FROM (VALUES (1,${dates[0]}::date),(2,${dates[1]}::date),(3,${dates[2]}::date),(4,NULL)) AS periods(n,start_day)
   LEFT JOIN visits ON start_day IS NULL OR day>=start_day
   GROUP BY n ORDER BY n`
 }
}
export default async function park(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return res.status(405).end()
 try{
  const [status,data]=await handle(req.body,postgres(),process.env)
  res.status(status).json(data)
 }catch{res.status(503).json({})}
}

