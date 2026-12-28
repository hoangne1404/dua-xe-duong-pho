function guest(){
 const key='dua-xe-duong-pho:save:v1'
 let old
 try{old=JSON.parse(localStorage.getItem(key))}catch{}
 const data=old&&Array.isArray(old.lv)&&Array.isArray(old.best)&&old.prefs?old:{gold:1000,lv:[],car:0,id:0,prefs:{},best:[]}
 if(data.id>1)data.id=0
 let timer,last=''
 $('profileName').textContent='Chơi trên thiết bị này'
 $('logout').textContent='Màn hình đầu'
 function flush(){
  clearTimeout(timer)
  try{
   const json=JSON.stringify(data)
   if(json!==last)localStorage.setItem(key,json)
   last=json
   $('sync').hidden=true
  }catch{
   $('sync').textContent='Trình duyệt không cho lưu tiến trình'
   $('sync').hidden=false
  }
 }
 function save(){if(!timer)timer=setTimeout(()=>{timer=null;flush()},450)}
 $('logout').onclick=()=>{flush();location.reload()}
 addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();timer=null}})
 return {data,save,flush}
}

const $=id=>document.getElementById(id)
async function request(path,body){
 const r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true}:{cache:'no-store'})
 const reply=await r.json()
 if(!r.ok)throw Object.assign(new Error(reply.error),{status:r.status})
 return reply
}
const local=location.hostname==='127.0.0.1'
export async function account(){
 if($('playWeb'))return guest()
 const form=$('auth'),status=$('authError')
 let session
 try{session=await request('me')}catch{status.textContent='Máy chủ chưa sẵn sàng. Mở lại PLAY.cmd.';return new Promise(()=>{})}
 if(!session.name)session=await new Promise(resolve=>{
  let register=false
  $('switchAuth').onclick=()=>{
   register=!register
   $('password').autocomplete=register?'new-password':'current-password'
   $('submitAuth').textContent=register?'Tạo tài khoản':'Đăng nhập'
   $('switchAuth').textContent=register?'Đã có tài khoản':'Đăng ký'
   $('importOld').hidden=!(local&&register&&localStorage.vetsang01)
   status.textContent=''
  }
  form.onsubmit=async e=>{
   e.preventDefault();status.textContent=''
   const creating=register
   $('submitAuth').disabled=$('switchAuth').disabled=true
   try{
    const profile=await request(creating?'register':'login',{name:$('username').value,password:$('password').value})
    if(creating&&local&&$('oldSave').checked&&localStorage.vetsang01)profile.progress=JSON.parse(localStorage.vetsang01)
    resolve(profile)
   }catch(err){status.textContent=err.status?err.message:'Không kết nối được máy chủ'}
   finally{$('submitAuth').disabled=$('switchAuth').disabled=false}
  }
 })
 form.reset();form.hidden=true;document.body.classList.remove('locked')
 $('profileName').textContent=session.name
 const data=session.progress||{gold:1000,lv:[],car:0,id:0,prefs:{},best:[]}
 let rev=session.rev,queued=false,sending,last='',timer,closed=false
 async function flush(){
  if(closed)return
  clearTimeout(timer)
  if(sending){queued=true;return sending}
  const json=JSON.stringify(data)
  if(json===last)return
  queued=false
  sending=request('save',{name:session.name,progress:data,rev}).then(result=>{
   rev=result.rev;last=json;$('sync').hidden=true
  }).catch(e=>{
   const retry=!e.status||e.status>=500
   $('sync').textContent=retry?'Chờ kết nối để lưu':e.message
   $('sync').hidden=false
   if(retry)timer=setTimeout(flush,5000)
   else closed=true
  }).finally(()=>{sending=null;if(queued&&!closed)return flush()})
  return sending
 }
 function save(){if(closed)return;clearTimeout(timer);timer=setTimeout(flush,450)}
 $('logout').onclick=async()=>{
  try{
   await flush()
   if(!closed&&JSON.stringify(data)!==last)return
   await request('logout',{})
   closed=true;location.reload()
  }catch{$('sync').hidden=false;$('sync').textContent='Mất kết nối'}
 }
 addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 return {data,save,flush}
}
