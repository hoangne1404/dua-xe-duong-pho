import * as T from 'three'
export const names=['Đồi Thông','Cánh Cung','Đỉnh Gió','Đường Chân Trời','Vệt Nắng','Mũi Đông','Bờ Xa','Mặt Hồ','Cầu Đôi','Bến Tây','Khúc Cua Cuối','Về đích']
const $=id=>document.getElementById(id)
function clock(t){
 const digits=Math.floor(t*100)
 return String(Math.floor(digits/6000)).padStart(2,'0')+':'+String(Math.floor(digits/100)%60).padStart(2,'0')+'.'+String(digits%100).padStart(2,'0')
}
let until=0,finish=false
export function announce(next){
 finish=next===13
 until=performance.now()+(finish?4500:2700)
 $('banner').textContent=finish?'VỀ ĐÍCH!':next===12?'Tiếp theo  ·  Về đích':'Tiếp theo  ·  '+names[next-1]
 $('banner').getAnimations().forEach(a=>a.cancel())
 $('banner').animate([{opacity:0,translate:'0 -9px'},{opacity:1,translate:'0 0',offset:.14},{opacity:1,offset:.8},{opacity:0}],{duration:finish?4500:2700,fill:'forwards'})
}
export function clearBanner(){until=0;finish=false}
export function lapHud(racing,next,time,best,driving){
 const showing=performance.now()<until&&driving&&(racing||finish&&next===13)
 const active=driving&&(racing||showing)
 document.body.classList.toggle('motorHud',!!driving)
 $('timing').hidden=!active;$('record').hidden=!active;$('banner').hidden=!showing
 if(!active)return
 $('checkpoint').textContent=finish&&next===13?'VỀ ĐÍCH':'CHỐT '+Math.min(next,12)+'/12'
 $('lapClock').textContent=clock(time)
 $('lapBest').textContent=best?clock(best):'—'
}
export function signs(scene,path,heading,H){
 const plane=new T.PlaneGeometry(14.4,1.89)
 const steel=new T.MeshStandardMaterial({color:0x293340,roughness:.47,metalness:.52})
 const lamp=new T.MeshBasicMaterial({color:0x34ffc1})
 const box=new T.BoxGeometry()
 for(let n=1;n<=12;n++){
  const i=n*60%720,g=new T.Group(),p=path[i]
  g.name='Chốt '+n+' · '+names[n-1];g.position.copy(p);g.rotation.y=heading(i);scene.add(g)
  const tex=document.createElement('canvas');tex.width=1536;tex.height=200
  const c=tex.getContext('2d')
  const grad=c.createLinearGradient(0,0,0,200);grad.addColorStop(0,'#193342');grad.addColorStop(1,'#09151f')
  c.fillStyle=grad;c.fillRect(0,0,1536,200)
  const ink=n===12?'#fff0ab':'#7bffcd'
  c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=6;c.strokeRect(5,5,1526,190)
  for(let j=0;j<4;j++)for(let s of [-1,1]){
   c.save();c.translate(s===1?0:1536,0);c.scale(s,1);c.transform(1,0,-.36,1,0,0)
   c.fillRect(96+32*j,16,15,168);c.restore()
  }
  c.textAlign='center';c.textBaseline='middle';c.shadowColor='#42fdb9';c.shadowBlur=12;c.font='900 100px Arial'
  c.fillText(n===12?'VỀ ĐÍCH':'CHỐT '+String(n).padStart(2,'0')+'   /   '+names[n-1].toLocaleUpperCase('vi'),768,106,1060)
  const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const board=new T.Mesh(plane,new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false}))
  board.position.set(0,5.9,.325);g.add(board)
  function beam(x,y,z,w,h,d,m=steel,rot=0){
   const o=new T.Mesh(box,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=rot;g.add(o)
  }
  beam(0,5.89,0,19.6,2.09,.6)
  for(const side of [-1,1]){
   beam(side*9.54,2.54,0,.64,5.12,.63)
   for(let j=0;j<6;j++)beam(side*9.54,.57+j*.7,.335,.075,.86,.07,lamp,(j%2?.61:-.61))
   beam(side*8.4,5.86,.34,1.69,.14,.12,lamp)
  }
 }
}
