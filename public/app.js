const card=document.querySelector('#card'),nav=document.querySelector('#nav')
const ticket=`<svg width="122" height="89" viewBox="0 0 122 89" aria-hidden="true">
<path fill="#ffb527" d="M12 13l3 8 8 3-8 3-3 8-3-8-8-3 8-3M110 51l3 9 9 3-9 3-3 9-3-9-9-3 9-3"/>
<g transform="rotate(-12 61 44)" stroke="#192e57" stroke-width="3" stroke-linejoin="round"><path fill="#ff9153" d="M19 29q0-6 6-6h72q6 0 6 6v12a8 8 0 0 0 0 16v12q0 6-6 6H25q-6 0-6-6V57a8 8 0 0 0 0-16Z"/>
<path fill="#ffd458" d="M19 24q0-6 6-6h72q6 0 6 6v12a8 8 0 0 0 0 16v12q0 6-6 6H25q-6 0-6-6V52a8 8 0 0 0 0-16Z"/>
<path stroke-dasharray="5 4" d="M81 19v50"/><path stroke-linecap="round" fill="none" d="M44 39v4m22-4v4m-16 5q5 9 11 0"/><path stroke="#ff8566" stroke-linecap="round" stroke-width="5" d="M37 47h3m30 0h3"/></g></svg>`
let timer
function render(){
 clearTimeout(timer)
 const admin=location.hash==='#admin'
 nav.href=admin?'#':'#admin'
 nav.lastChild.textContent=admin?'تسجيل الزيارة':'الإدارة'
 card.className=''
 card.innerHTML=ticket+'<h1>'+(admin?'دخول الإدارة':'مرحبا بك في ملاهي<br><em>عمو صلاح</em>')+'</h1>'+
 '<p>'+(admin?'أدخل كلمة المرور لعرض إحصائيات الزيارات':'أدخل رقم هاتفك لتسجيل زيارتك ومعرفة عدد زياراتك')+'</p>'+
 `<form><label for="value">${admin?'كلمة المرور':'رقم الهاتف'}</label><div class="field" dir="ltr">${admin?'':'<span><i aria-hidden="true"></i> &nbsp;+212</span>'}<input id="value" required maxlength="128" ${admin?'type="password" autocomplete="current-password"':'type="tel" autocomplete="tel" placeholder="6 12 34 56 78"'}></div>
 <div role="alert"></div><button>${admin?'دخول':'تسجيل الزيارة'} <b>←</b></button></form>`+
 (admin?'':'<small>زيارة واحدة في اليوم لكل رقم. تحفظ إدارة الملاهي رقم هاتفك ضمن قائمة الزوار ويمكنها تصديره.</small>')
 const form=card.querySelector('form')
 form.onsubmit=async e=>{
 e.preventDefault()
 const value=form.querySelector('input').value, button=form.querySelector('button')
 button.disabled=true
 try{
 const res=await fetch('/api/park',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(admin?{action:'stats',password:value}:{phone:value})})
 if(!form.isConnected)return
 if(res.status===503 && admin){
  const details=await res.json().catch(()=>({}))
  if(details.error==='configuration')throw Error('إعدادات الخادم غير مكتملة. راجع متغيرات البيئة في Vercel.')
  if(details.error==='database')throw Error('تعذر الوصول إلى قاعدة البيانات. راجع سجل الخادم في Vercel.')
 }
 if(!res.ok)throw Error(({400:'أدخل رقم هاتف مغربيا صحيحا يبدأ بـ 06 أو 07',403:'كلمة المرور غير صحيحة'})[res.status]||'تعذر الاتصال بالخدمة، حاول مجددا')
 const data=await res.json()
 if(!form.isConnected)return
 if(admin){
 card.className='wide'
 card.innerHTML=`<h1>إحصائيات الملاهي</h1><p>بتوقيت المغرب · ${data.today}</p><table><tr><th>الفترة</th><th>الزوار الفريدون</th><th>الزيارات</th></tr>${data.rows.map((r,i)=>'<tr><td>'+['اليوم','هذا الأسبوع','هذا الشهر','منذ البداية'][i]+'</td><td>'+r.people+'</td><td>'+r.visits+'</td></tr>').join('')}</table><button>تسجيل الخروج</button>`
 showContacts(data.contacts)
 timer=setTimeout(render,300000)
 }else{
 card.innerHTML=ticket+'<h1>'+(data.added?'تم تسجيل زيارتك!':'سجّلت زيارتك اليوم بالفعل')+'</h1><p>مجموع زياراتك لملاهي عمو صلاح</p><strong>'+data.total+'</strong><button>تسجيل زائر آخر</button>'
 timer=setTimeout(render,20000)
 }
 card.querySelector(':scope > button').onclick=render
 }catch(err){form.querySelector('[role=alert]').textContent=err.message.includes(' ' )&&/[؀-ۿ]/.test(err.message)?err.message:'تعذر الاتصال، حاول مجددا'}
 finally{button.disabled=false}
 }
}
function showContacts(contacts){
 const panel=document.createElement('div')
 panel.className='contacts'
 panel.innerHTML=`<h2>أرقام الهواتف (${contacts.length})</h2>
 <button type="button" disabled>تصدير جميع الأرقام (CSV)</button>
 <div class="scroll"><table><thead><tr><th>رقم الهاتف</th><th>الزيارات</th><th>آخر زيارة</th></tr></thead><tbody></tbody></table></div>`
 card.lastElementChild.before(panel)
 const list=panel.querySelector('tbody')
 if(!contacts.length){
  list.innerHTML='<tr><td colspan="3">لا توجد أرقام محفوظة بعد</td></tr>'
  return
 }
 for(const contact of contacts){
  const row=list.insertRow()
  for(const value of [contact.phone,contact.visits,contact.last]){
   const cell=row.insertCell()
   cell.dir='ltr'
   cell.textContent=value
  }
 }
 const download=panel.querySelector('button')
 download.disabled=false
 download.onclick=()=>{
  const csv=['Phone',...contacts.map(c=>c.phone)].join('\r\n')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
  link.download='salah-contacts.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),10000)
 }
}
onhashchange=render
render()

