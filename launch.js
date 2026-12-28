async function prepareCache(){
 if(!navigator.serviceWorker)return
 try{
  await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  await navigator.serviceWorker.ready
  if(!navigator.serviceWorker.controller)await new Promise(done=>navigator.serviceWorker.addEventListener('controllerchange',done,{once:true}))
 }catch{}
}
const cacheWarm=prepareCache()
const button=document.getElementById('playWeb'), status=document.getElementById('authError')
button.disabled=false
button.onclick=async()=>{
 button.disabled=true
 button.textContent='Đang vào game…'
 status.textContent='Đang chuẩn bị đường đua'
 let failed=false
 function fail(message){
  if(failed||document.getElementById('auth').hidden)return
  failed=true
  status.textContent=message
  button.textContent='Thử lại'
  button.onclick=()=>location.reload()
  button.disabled=false
 }
 if(!('DecompressionStream' in window)||!window.WebGL2RenderingContext)return fail('Hãy cập nhật trình duyệt và bật tăng tốc đồ họa để chơi.')
 const progress=event=>{if(!failed)status.textContent=event.detail.online?'Đã tải qua mạng · '+Math.ceil(event.detail.online/1048576)+' MB':'Đang mở dữ liệu đã lưu…'}
 window.addEventListener('game-progress',progress)
 const check=()=>{
  if(!document.getElementById('go').disabled){
   document.getElementById('auth').hidden=true
   document.body.classList.remove('locked')
   window.removeEventListener('game-progress',progress)
   obs.disconnect()
   dispatchEvent(new Event('resize'))
  }else if(document.getElementById('msg').textContent.includes('Chưa tải được model'))fail('Không tải được model. Kiểm tra mạng và thử lại.')
 }
 const obs=new MutationObserver(check)
 obs.observe(document.getElementById('go'),{attributes:true,attributeFilter:['disabled']})
 obs.observe(document.getElementById('msg'),{childList:true,subtree:true})
 try{
  await Promise.race([cacheWarm,new Promise(done=>setTimeout(done,3000))])
  await import('./game.js');check()
 }catch(e){
  console.error(e)
  fail(/WebGL/i.test(e.message)?'Không mở được WebGL 2. Hãy bật tăng tốc đồ họa.':'Tải game bị gián đoạn. Kiểm tra mạng và thử lại.')
 }
}
