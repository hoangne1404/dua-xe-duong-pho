import * as T from 'three'
const $=id=>document.getElementById(id)
export function television(profile,save,playlist,keys){
 const local=false
 const player=$('movie'),theater=$('theater'),dialog=$('tvAsk'),scaled=$('movieScale')
 const timer=$('timeline'),volume=$('filmVolume'),quality=$('resolution')
 const settings=$('filmSettings'),file=$('openFilm')
 let board,glow,texture,enabled=false,near=false,prompt='',muted=false,idleTimer,hintTimer,blob,drawID,lastSave=0
 let lastFrame=-1,change=true,returnLock=false,prePause=false
 const center=new T.Vector3(-1.85,2.034,-2.38)
 const clear=()=>{for(let k in keys)keys[k]=false}
 const unlock=()=>{
  clear()
  if(document.pointerLockElement){returnLock=true;document.exitPointerLock()}
 }
 function restore(){
  clear()
  if(!returnLock||dialog.open||!theater.hidden)return
  returnLock=false
  document.querySelector('body>canvas:not(#cockpit)')?.requestPointerLock?.()?.catch(()=>{})
 }
 function mount(scene){
  const bezel=new T.Mesh(new T.BoxGeometry(1.986,1.133,.043),new T.MeshStandardMaterial({color:0x13151f,metalness:.6,roughness:.3}))
  bezel.position.copy(center);bezel.position.z-=.027;scene.add(bezel)
  const panel=new T.MeshBasicMaterial({color:0x080b11,toneMapped:false})
  board=new T.Mesh(new T.PlaneGeometry(1.937,1.0896),panel);board.position.copy(center);scene.add(board)
  glow=new T.PointLight(0xc5dbff,0,3);glow.position.copy(center);glow.position.z+=.27;scene.add(glow)
  const dot=new T.Mesh(new T.SphereGeometry(.004,8,5),new T.MeshBasicMaterial({color:0xff6940}))
  dot.position.copy(center);dot.position.y-=.555;scene.add(dot)
 }
 function screen(on){
  if(!board)return
  if(on&&!texture){
   texture=new T.VideoTexture(player);texture.colorSpace=T.SRGBColorSpace
  }
  board.material.map=on?texture:null;board.material.color.setHex(on?0xffffff:0x080b11);board.material.needsUpdate=true
  glow.intensity=on?.68:0
  change=true
 }
 function persist(){
  if(local&&enabled&&Number.isFinite(player.duration)){
   profile.filmAt=player.ended?0:Math.floor(player.currentTime)
   save()
  }
 }
 function config(){
  player.muted=muted||$('silence').checked
  player.volume=+volume.value/100
  $('muteFilm').textContent=player.muted||!player.volume?'Bật tiếng':'Tắt tiếng'
 }
 function clock(s){
  s=Math.max(0,Math.floor(s||0))
  return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')
 }
 function update(){
  if(!Number.isFinite(player.duration))return
  timer.max=player.duration;timer.value=player.currentTime
  $('filmClock').textContent=clock(player.currentTime)+' / '+clock(player.duration)
  if(performance.now()-lastSave>10000){lastSave=performance.now();persist()}
 }
 function show(){
  theater.classList.remove('idle');clearTimeout(idleTimer)
  if(!player.paused&&settings.hidden)idleTimer=setTimeout(()=>theater.classList.add('idle'),2600)
 }
 function skip(seconds){
  if(!Number.isFinite(player.duration))return
  player.currentTime=Math.max(0,Math.min(player.currentTime+seconds,player.duration))
  const label=$('seekHint');label.hidden=false;label.textContent=(seconds>0?'+':'')+seconds+' giây'
  clearTimeout(hintTimer);hintTimer=setTimeout(()=>label.hidden=true,760);show();update()
 }
 function present(){
  if(theater.hidden||!quality.selectedIndex||player.readyState<2)return
  scaled.getContext('2d',{alpha:false}).drawImage(player,0,0,scaled.width,scaled.height)
 }
 function nextFrame(){
  if(theater.hidden||!quality.selectedIndex)return
  present()
  if(player.requestVideoFrameCallback)drawID=player.requestVideoFrameCallback(nextFrame)
  else drawID=requestAnimationFrame(nextFrame)
 }
 function resolution(){
  if(drawID!=null){
   if(player.cancelVideoFrameCallback)player.cancelVideoFrameCallback(drawID)
   else cancelAnimationFrame(drawID)
   drawID=null
  }
  const h=[0,720,480][quality.selectedIndex]
  scaled.hidden=theater.hidden||!h
  player.style.visibility=scaled.hidden?'':'hidden'
  if(!scaled.hidden){
   scaled.height=h;scaled.width=Math.round(h*(player.videoWidth||1920)/(player.videoHeight||1080))
   nextFrame()
  }
 }
 function large(){
  unlock();document.body.classList.add('cinema');theater.hidden=false;settings.hidden=true
  update();resolution();show()
 }
 function small(){
  if(document.fullscreenElement===theater)document.exitFullscreen().catch(()=>{})
  theater.hidden=true;document.body.classList.remove('cinema');settings.hidden=true;resolution();change=true;restore()
 }
 function stop(reset=false){
  if(reset)near=false
  if(!enabled&&!dialog.open&&theater.hidden)return
  persist();enabled=false;player.pause();playlist.duck(false)
  if(dialog.open)dialog.close()
  small();screen(false);prompt=''
 }
 function ask(what){
  if(dialog.open||!theater.hidden)return
  unlock();prompt=what
  $('tvQuestion').textContent=what==='on'?'Bạn muốn bật TV?':'Xem phim chính diện?'
  $('tvYes').textContent='Có';$('tvNo').textContent='Không'
  dialog.showModal()
 }
 function play(){
  config();$('filmError').hidden=true
  player.play().catch(e=>{
   if(e.name==='AbortError'||!enabled)return
   if(theater.hidden)large()
   $('filmError').textContent=e.name==='NotAllowedError'?'Nhấn ▶ để phát':'Không phát được tệp phim'
   $('filmError').hidden=false
  })
 }
 function start(){
  enabled=true
  if(!player.getAttribute('src')){
   player.src=local?'/media/film.mp4':blob
   player.load()
  }
  screen(true);play();ask('view')
 }
 function answer(yes){
  const q=prompt;dialog.close();prompt=''
  if(yes&&q==='on'){
   if(local||blob)start()
   else file.click()
  }else if(yes)large()
  else restore()
  change=true
 }
 $('tvYes').onclick=()=>answer(true);$('tvNo').onclick=()=>answer(false)
 dialog.oncancel=e=>{e.preventDefault();answer(false)}
 file.oncancel=restore
 file.onchange=()=>{
  if(!file.files[0])return restore()
  if(blob)URL.revokeObjectURL(blob)
  blob=URL.createObjectURL(file.files[0]);$('filmName').textContent=file.files[0].name
  start()
 }
 function toggle(){if(player.paused)play();else player.pause()}
 function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else theater.requestFullscreen?.().catch(()=>{})
 }
 player.onloadedmetadata=()=>{
  if(local&&profile.filmAt>0&&profile.filmAt<player.duration-5)player.currentTime=profile.filmAt
  update();resolution()
 }
 player.onplaying=()=>{playlist.duck(true);$('playFilm').textContent='Ⅱ';show()}
 player.onpause=()=>{playlist.duck(false);$('playFilm').textContent='▶';show();persist()}
 player.ontimeupdate=update;player.onseeked=()=>{update();present();change=true}
 player.onended=()=>{persist();show()}
 $('playFilm').onclick=toggle;$('leaveFilm').onclick=small;$('offFilm').onclick=()=>stop()
 $('rewindFilm').onclick=()=>skip(-10);$('forwardFilm').onclick=()=>skip(10)
 $('fullFilm').onclick=fullscreen
 $('muteFilm').onclick=()=>{muted=!player.muted;if(!muted&&$('silence').checked){$('silence').checked=false;$('silence').dispatchEvent(new Event('input'))}config()}
 $('filmPrefs').onclick=()=>{settings.hidden=!settings.hidden;show()}
 timer.oninput=()=>{player.currentTime=+timer.value;show()}
 volume.oninput=()=>{muted=false;profile.tvVolume=+volume.value;config();save()}
 quality.onchange=()=>{profile.tvQuality=quality.selectedIndex;resolution();save()}
 $('filmRate').onchange=e=>player.playbackRate=parseFloat(e.target.value)
 volume.value=profile.tvVolume??80;quality.selectedIndex=profile.tvQuality||0
 theater.onpointermove=show
 for(const el of [player,scaled]){
  el.onclick=()=>{if(!settings.hidden){settings.hidden=true;show()}else toggle()}
  el.ondblclick=fullscreen
 }
 window.addEventListener('keydown',e=>{
  if(dialog.open){
   e.stopImmediatePropagation()
   if(e.code==='KeyY'||e.code==='KeyN'||e.code==='Escape'){e.preventDefault();answer(e.code==='KeyY')}
   return
  }
  if(theater.hidden)return
  e.stopImmediatePropagation()
  if(e.target.tagName==='SELECT'&&/^(Arrow|Enter)/.test(e.code))return
  if(e.repeat&&/^(Shift|Control|Space)/.test(e.code))return
  switch(e.code){
   case 'ShiftLeft':case 'ShiftRight':case 'ArrowRight':skip(10);break
   case 'ControlLeft':case 'ControlRight':case 'ArrowLeft':skip(-10);break
   case 'KeyK':case 'Space':toggle();break
   case 'KeyF':fullscreen();break
   case 'KeyM':$('muteFilm').click();break
   case 'Escape':case 'KeyV':if(!settings.hidden)settings.hidden=true;else small();break
   default:return
  }
  e.preventDefault();show()
 },true)
 addEventListener('pagehide',persist,true)
 return {mount,stop(){stop(true)},config,
  get busy(){return dialog.open||!theater.hidden},
  get wide(){return !theater.hidden},
  get active(){return enabled},
  get redraw(){
   const f=enabled&&Math.abs(lastFrame-player.currentTime)>.035
   if(f)lastFrame=player.currentTime
   const result=f||change;change=false;return result
  },
  pause(value){
   if(value){prePause=enabled&&!player.paused;if(prePause)player.pause()}
   else if(prePause&&enabled){prePause=false;play()}
  },
  key(code){
   if(code==='KeyV'){if(enabled)large();else ask('on');return true}
   if(code==='KeyX'&&enabled){stop();return true}
   return false
  },
  proximity(p){
   const d=Math.hypot(p.x-center.x,p.z-center.z)
   if(d>2.85)near=false
   if(d<2.28&&!near){near=true;if(!enabled){ask('on');return true}}
  }}
}
