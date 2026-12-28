const $=id=>document.getElementById(id)
export function playlist(){
 const player=new Audio()
 player.preload='none';player.crossOrigin='anonymous'
 let started=false,duck=false,current='',track=-1,offset=0,waiting=false
 function config(){
  const mix=$('mix').selectedIndex,idx=$('song').selectedIndex
  if(track!==idx){offset=0;track=idx}
  else if(current&&!waiting)offset=player.currentTime||0
  player.volume=Number($('music').value)/100
  player.muted=$('silence').checked
  if(!started||mix===3||duck||player.muted||!player.volume){player.pause();return}
  const src='https://dua-xe-duong-pho.pages.dev/'+(idx+1)+'-'+['full','music','voice'][mix]+'.mp3'
  if(src!==current){
   current=src;waiting=true
   player.onloadedmetadata=()=>{
    if(src!==current)return
    player.currentTime=Math.min(offset,Math.max(0,player.duration-.05))
    waiting=false
   }
   player.src=src
  }
  if(player.paused)player.play().then(()=>{$('musicNote').textContent=''}).catch(e=>{
   if(src!==current||e.name==='AbortError')return
   $('musicNote').textContent=e.name==='NotAllowedError'?'Chạm để phát nhạc':'Không tải được bài hát'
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
