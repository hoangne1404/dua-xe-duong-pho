const $=id=>document.getElementById(id)
export function playlist(){
 const local=false
 const player=new Audio()
 player.preload='metadata'
 let started=false,duck=false,current='',track=0,offset=0,waiting=false
 function config(){
  if(!local){$('songs').hidden=true;return}
  const mix=$('mix').selectedIndex,idx=$('song').selectedIndex
  if(track!==idx){offset=0;track=idx}
  else if(current&&!waiting)offset=player.currentTime||0
  player.volume=Number($('music').value)/100
  player.muted=$('silence').checked
  if(mix===3||duck){player.pause();return}
  const src='/media/'+(idx+1)+'-'+['full','music','voice'][mix]+'.mp3'
  if(src!==current){
   current=src;waiting=true
   player.src=src
   player.onloadedmetadata=()=>{
    if(src!==current)return
    player.currentTime=Math.min(offset,Math.max(0,player.duration-.05))
    waiting=false
   }
  }
  if(started&&player.paused)player.play().then(()=>{$('musicNote').textContent=''}).catch(e=>{
   if(e.name!=='AbortError')$('musicNote').textContent=e.name==='NotAllowedError'?'Nhấn để phát nhạc':'Chưa đọc được bản nhạc'
  })
 }
 function start(){started=true;config()}
 player.onended=()=>{
  const next=$('song');next.selectedIndex=1-next.selectedIndex
  next.dispatchEvent(new Event('input'))
 }
 document.addEventListener('pointerdown',()=>{if(player.paused&&!duck)start()})
 document.addEventListener('keydown',()=>{if(!started)start()})
 return {start,config,duck(value){if(duck!==value){duck=value;config()}},player}
}
