import * as T from 'three'
import {treeCards} from './promenade.js'

export function circuit(scene,path,normals,bridges,height){
 const group=new T.Group();scene.add(group)
 const u={night:{value:0},wet:{value:0},dusk:{value:0},sky:{value:new T.Color()},fog:{value:.0015},tm:{value:0}}
 const tex=document.createElement('canvas');tex.width=1024;tex.height=128
 const c=tex.getContext('2d')
 c.fillStyle='#132133';c.fillRect(0,0,1024,128)
 c.font='italic 900 86px Arial';c.fillStyle='white';c.fillText('HỒ',66,94);c.fillStyle='#d6ff42';c.fillText('GƯƠM',223,94)
 c.font='italic 800 56px Arial';c.fillStyle='#fff';c.fillText('MOTORSPORT',572,83)
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const ad=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 const sign=new T.PlaneGeometry(10.8,1.35)
 const grid=document.createElement('canvas');grid.width=grid.height=128
 const g=grid.getContext('2d')
 g.strokeStyle='#16202a';g.lineWidth=1.7
 for(let j=-8;j<=8;j++){
  g.beginPath();g.moveTo(16*j,0);g.lineTo(16*j+128,128);g.moveTo(16*j+128,0);g.lineTo(16*j,128);g.stroke()
 }
 const net=new T.CanvasTexture(grid);net.wrapS=net.wrapT=T.RepeatWrapping
 const fence=new T.MeshBasicMaterial({map:net,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.69})
 let seed=8193
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const sector=Array.from({length:30},()=>({points:[],vertices:[],uv:[],indices:[],boards:[]}))
 for(let i=0;i<path.length;i++)for(const side of [-1,1]){
  let j=(i+1)%720,q=path[i].clone().addScaledVector(normals[i],13.28*side),r=path[j].clone().addScaledVector(normals[j],13.28*side)
  if(q.z>-2550&&bridges.some(x=>Math.abs(q.x-x)<34))continue
  const s=sector[Math.floor(i/24)],n=s.vertices.length/3
  for(const p of [q,r])s.vertices.push(p.x,p.y+.91,p.z,p.x,p.y+3.67,p.z)
  s.uv.push(0,0,0,1.7,8,0,8,1.7);s.indices.push(n,n+1,n+2,n+2,n+1,n+3)
  if(i%7===2||i%60===1){
   const b=new T.Mesh(sign,ad)
   b.position.copy(q).lerp(r,.5).addScaledVector(normals[i],-.25*side)
   b.position.y=height+2.04;b.rotation.y=Math.atan2(-normals[i].x*side,-normals[i].z*side);s.boards.push(b)
  }
  for(let k=0;k<4;k++){
   let v=path[i].clone().lerp(path[j],rnd()).addScaledVector(normals[i],side*(33+31*rnd()))
   const h=8+13*rnd()
   s.points.push([v.x,1.3,v.z,h,h])
  }
 }
 for(let i=0;i<sector.length;i++){
  const s=sector[i],g=s.group=new T.Group(),geo=new T.BufferGeometry()
  group.add(g);geo.setAttribute('position',new T.Float32BufferAttribute(s.vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(s.uv,2));geo.setIndex(s.indices)
  g.add(new T.Mesh(geo,fence),...s.boards)
  const cards=treeCards(g,s.points.length,u,i%3)
  s.points.forEach((a,j)=>cards.place(j,...a));cards.flush(s.points.length)
 }
 return (x,z,t,mood)=>{
  u.tm.value=t;u.sky.value.copy(scene.fog.color);u.dusk.value=+(mood===1);u.night.value=+(mood===0||mood===4)
  group.visible=z< -1080
  if(group.visible)sector.forEach((s,i)=>{let p=path[i*24+12];s.group.visible=(p.x-x)**2+(p.z-z)**2<990*990})
 }
}
