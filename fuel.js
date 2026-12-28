import * as T from 'three'
import {FBXLoader} from './FBXLoader.js'
import {phone} from './touch.js'

// Reuse the same FBX geometry and textures in all three worlds.
let source
export function petrolModel(){
 if(source)return source
 const tex=new T.TextureLoader(),load=name=>tex.load('GasStation_'+name+'.tga.png')
 const gm=new T.MeshStandardMaterial({map:load('basecolor'),normalMap:load('normal'),roughnessMap:load('roughness'),metalnessMap:load('metallic'),metalness:1,side:T.DoubleSide})
 gm.map.colorSpace=T.SRGBColorSpace
 const loader=new FBXLoader(new T.LoadingManager())
 loader.manager.setURLModifier(u=>/\.(tga|png|jpg)$/i.test(u)?'GasStation_basecolor.tga.png':u)
 source=loader.loadAsync('G.fbx').then(g=>{
  g.traverse(o=>{if(o.isMesh)o.material=gm})
  return g
 })
 return source
}
const iceSites=[[52,57],[-1,37],[-65,37],[57,-52],[-75,-66],[27,-105]]
// This order is also used by the routing grid in bd-fuel.bin.
const central=[[99,49],[-488,17],[58,-576],[-46,560],[-1637,-1958],[262,-1550],[1458,-1552],[-1555,18],[1176,46],[-1447,1429],[-36,1548],[1303,1516],[681,-634],[711,722],[-683,-594],[-827,848]]
const outer=[]
for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
 if(Math.max(Math.abs(i),Math.abs(j))===2)outer.push([i*1500+14,j*1500+45])
}
const dirs=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[1,-1],[-1,1]]
function trace(grid,width,step,x,z,sites){
 const mid=width/2,ix=Math.round(x/step)+mid,iz=Math.round(z/step)+mid
 let a=ix,b=iz
 if(!grid[b*width+a]){
  let nearest=Infinity
  for(let i=ix-6;i<=ix+6;i++)for(let j=iz-6;j<=iz+6;j++){
   const d=(i-ix)**2+(j-iz)**2
   if(d<nearest&&i>=0&&j>=0&&i<width&&j<width&&grid[j*width+i]){nearest=d;a=i;b=j}
  }
 }
 const path=[]
 let last=0
 for(let k=0;k<4500;k++){
  const tag=grid[b*width+a]
  if(!tag)return null
  if(tag>=32)return [...path,sites[tag-32]]
  if(tag!==last)path.push({x:(a-mid)*step,z:(b-mid)*step})
  last=tag
  a+=dirs[tag-1][0];b+=dirs[tag-1][1]
 }
 return null
}
function snowGrid(sites,open){
 const size=650,N=size*size,field=new Uint8Array(N),done=new Uint8Array(N),queue=new Int32Array(N)
 let end=0
 for(const [i,p] of sites.entries()){
  const k=(Math.round(p.z)+325)*size+Math.round(p.x)+325
  queue[end++]=k;done[k]=1;field[k]=32+i
 }
 for(let n=0;n<end;n++){
  const k=queue[n],x=k%size-325,z=Math.floor(k/size)-325
  for(let j=0;j<8;j++){
   const [a,b]=dirs[j],h=k+a+b*size
   if(done[h])continue
   if(j>=4&&(!field[k+a]||!field[k+b*size]))continue
   done[h]=1
   if(!open(x+a,z+b,.66))continue
   field[h]=(j^1)+1;queue[end++]=h
  }
 }
 return field
}
function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
function pathLength(q){let total=0;for(let i=1;i<q.length;i++)total+=distance(q[i-1],q[i]);return total}
function outerPath(x,z,sites){
 let best,len=Infinity
 const lane=t=>Math.max(-4192,Math.min(4192,150*Math.round(t/150)))
 const u=lane(x),v=lane(z)
 for(const p of sites){
  if(!p.outer)continue
  const px=p.x-9,pz=p.z-45
  const options=[[{x:px,z:v}],[{x:u,z:pz}]]
  for(const [corner] of options){
   const s=[{x,z},Math.abs(u-x)<Math.abs(v-z)?{x:u,z}:{x,z:v},{x:u,z:v},corner,{x:px,z:pz},{x:px,z:p.z},p]
   const ok=s.slice(3,5).every((pt,i)=>{
    const prev=s[i+2]
    return Math.min(pt.x,prev.x)>=2100||Math.max(pt.x,prev.x)<=-2100||Math.min(pt.z,prev.z)>=2100||Math.max(pt.z,prev.z)<=-2100
   })
   for(let i=s.length-2;i>=1;i--){
    const a=s[i-1],b=s[i+1]
    if(a.x===b.x&&s[i].x===a.x||a.z===b.z&&s[i].z===a.z)s.splice(i,1)
   }
   const d=pathLength(s)
   if(ok&&d<len){len=d;best=s.slice(1)}
  }
 }
 return best
}
let board
function stationKit(){
 const root=new T.Group(),box=new T.BoxGeometry()
 const part=(color,x,y,z,w,h,d,lit=false)=>{
  const m=lit?new T.MeshBasicMaterial({color,toneMapped:false}):new T.MeshStandardMaterial({color,roughness:.73})
  const o=new T.Mesh(box,m);o.position.set(x,y,z);o.scale.set(w,h,d);root.add(o);return o
 }
 part(0x424e5a,-2,-.081,0,8,.19,8.6)
 part(0x879196,0,.073,0,3.05,.13,7.12)
 for(const side of [-1,1]){
  part(0x40edbc,-4,.026,4*side,4,.023,.135,true)
  part(0xf8e7a2,-1.74,.026,2.22*side,.13,.023,3.53,true)
  part(0x334458,-1.22,.56,3.58*side,.21,1.1,.21)
  part(0xffce54,-1.22,.93,3.58*side,.23,.21,.23,true)
 }
 if(!board){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
  const c=canvas.getContext('2d')
  c.fillStyle='#073b32';c.fillRect(0,0,512,128);c.strokeStyle='#67ffce';c.lineWidth=8;c.strokeRect(5,5,502,118)
  c.fillStyle='#6dffd0';c.fillRect(21,20,87,87);c.fillStyle='#07372e';c.font='900 68px Arial';c.fillText('F',44,88)
  c.fillStyle='white';c.font='800 55px Arial';c.fillText('XĂNG',134,85)
  c.fillStyle='#ffcf69';c.fillText('400 ◆',325,85)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  board=new T.SpriteMaterial({map,toneMapped:false})
 }
 const sign=new T.Sprite(board);sign.position.set(0,8.25,0);sign.scale.set(6.4,1.6,1);sign.name='pump';root.add(sign)
 return root
}
export function forecourts(scene,snow,height,flow){
 const sc=snow?.25:1,kit=stationKit(),sites=(snow?iceSites:central.concat(outer)).map(([cx,z],i)=>{
  const group=kit.clone(),rim=!snow&&i>=central.length
  group.position.set(cx,height(cx,z)-(rim?.16:0),z)
  group.scale.setScalar(sc);group.visible=false;scene.add(group)
  return {group,cx,z,x:cx-5*sc,outer:rim,sign:group.getObjectByName('pump')}
 })
 petrolModel().then(g=>{
  for(const {group} of sites){
   const o=g.clone();o.scale.setScalar(1.24);o.rotation.y=-Math.PI/2;o.position.set(.1,.14,-.33);group.add(o)
  }
 }).catch(console.error)
 function hit(x,z,r){
  for(const p of sites)if(Math.abs(p.cx-x)<1.54*sc+r&&Math.abs(p.z-z)<3.69*sc+r)return true
  return false
 }
 function update(cam){
  for(const p of sites){
   const d=(cam.position.x-p.cx)**2+(cam.position.z-p.z)**2
   p.group.visible=d<((phone?235:425)*sc)**2
   p.sign.visible=d>(20*sc)**2
  }
 }
 let lastKey,lastNav
 function route(x,z,open,gate){
  const cell=Math.round(x/(3*sc))+','+Math.round(z/(3*sc))
  if(lastKey===cell)return lastNav
  lastKey=cell
  const at=gate.local(x,z),fromBridge=at.d>=0&&at.d<=gate.L+9&&Math.abs(at.v)<7
  const path=[{x,z}]
  if(fromBridge){x=gate.x;z=gate.z;path.push({x,z})}
  let points
  if(snow){
   flow??=snowGrid(sites,open)
   points=trace(flow,650,1,x,z,sites)
  }else if(Math.max(Math.abs(x),Math.abs(z))<2097&&flow)points=trace(flow,2100,2,x,z,sites)
  else points=outerPath(x,z,sites)
  if(points?.length)path.push(...points)
  else path.push(sites.reduce((a,b)=>distance(a,{x,z})<distance(b,{x,z})?a:b))
  lastNav={best:path,len:pathLength(path)/sc,direct:!points?.length}
  return lastNav
 }
 return {sites,route,hit,update,near:(x,z)=>sites.some(p=>(x-p.x)**2+(z-p.z)**2<(8*sc)**2)}
}
export function drawPetrol(ctx,scale,sites,nav,full,x,z){
 ctx.save()
 if(nav){
  ctx.beginPath();ctx.strokeStyle='#ffbb46';ctx.lineWidth=3.5/scale
  if(nav.direct)ctx.setLineDash([5/scale,5/scale])
  for(const p of nav.best)ctx.lineTo(p.x,p.z)
  ctx.stroke();ctx.setLineDash([])
 }
 function mark(u,v){
  ctx.fillStyle='#102938';ctx.fillRect(u-9/scale,v-9/scale,18/scale,18/scale)
  ctx.fillStyle='#51ecc0';ctx.fillRect(u-7.5/scale,v-7.5/scale,15/scale,15/scale)
  ctx.font='900 '+12/scale+'px Arial';ctx.textAlign='center';ctx.fillStyle='#062e2b';ctx.fillText('F',u,v+4/scale)
 }
 for(const p of sites)mark(p.x,p.z)
 if(nav&&!full){
  const dx=nav.best.at(-1).x-x,dz=nav.best.at(-1).z-z
  const a=Math.max(Math.abs(dx*scale)/92,Math.abs(dz*scale)/60)
  if(a>1)mark(x+dx/a,z+dz/a)
 }
 ctx.restore()
}
