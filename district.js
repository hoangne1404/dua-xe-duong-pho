import {curbTree,perimeter,fenceLine} from './boundary.js'
import {boulevard} from './boulevard.js'
import * as T from 'three'
// The surveyed centre ends at ±2,100 m. New, fictional neighbourhoods form a continuous belt outside it.
const rim=2100,limit=4200
export function suburbs(scene,material,elevation,spawn){
 const fence=perimeter(scene)
 const blocks=new Map(),tiles=[],lots=new Map(),area=new T.Group()
 scene.add(area)
 let seed=2801
 const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 const key=(x,z)=>Math.floor(x/150)*128+Math.floor(z/150)
 function house(x,z,w,d,h,kind=5){
  const id=key(x,z),base=elevation(x,z)
  if(!lots.has(id))lots.set(id,[])
  lots.get(id).push({x,z,w:w/2,d:d/2,h:h+base})
  const n=Math.floor(x/450)*64+Math.floor(z/450)
  if(!blocks.has(n))blocks.set(n,[])
  const group=blocks.get(n)
  group.push([x,base+(h-4)/2,z,w,h+4,d,kind])
  group.push([x,base+h+.16,z,w+.68,.38,d+.68,7])
  if(h>13)group.push([x,base+h+1.32,z,w*.55,2,d*.63,7])
 }
 for(let u=-28;u<28;u++)for(let v=-28;v<28;v++){
  const x=u*150+75,z=v*150+75
  if(Math.max(Math.abs(x),Math.abs(z))<rim)continue
  const high=rnd()>.8
  if(high){
   for(let i of [-1,1])for(let j of [-1,1])house(x+i*31,z+j*31,32+12*rnd(),37,20+rnd()*61)
  }else{
   for(let side of [-1,1]){
    for(let i=-4;i<=4;i++)house(x+i*12.6,z+side*47,12.13,17+6*rnd(),6.7+3.25*Math.floor(5*rnd()))
    for(let i=-2;i<=2;i++)house(x+side*46,z+i*13,21,12.6,7+3.32*Math.floor(4*rnd()))
   }
  }
 }
 const box=new T.BoxGeometry()
 const m=new T.Matrix4()
 for(const [id,list] of blocks){
  const g=box.clone(),tint=new Uint8Array(24*4)
  for(let i=0;i<24;i++)tint.set([205,190,174,5],i*4)
  g.setAttribute('tint',new T.BufferAttribute(tint,4,true))
  const o=new T.InstancedMesh(g,material,list.length)
  let i=0
  for(let [x,y,z,w,h,d,type] of list){
   m.makeScale(w,h,d);m.setPosition(x,y,z)
   o.setMatrixAt(i++,m)
  }
  o.computeBoundingBox()
  area.add(o);tiles.push(o)
 }
 blocks.clear()
 for(const dir of [-1,1])for(let axis=0;axis<2;axis++){
  const geom=new T.PlaneGeometry(axis?4200:2100,axis?2100:8400,axis?168:84,axis?84:336)
  geom.rotateX(-Math.PI/2);geom.translate(axis?0:dir*3150,0,axis?dir*3150:0)
  const p=geom.attributes.position,colors=new Uint8Array(p.count*4)
  for(let i=0;i<p.count;i++){
   p.setY(i,elevation(p.getX(i),p.getZ(i))-.18);colors.set([87,91,93,22],i*4)
  }
  geom.setAttribute('tint',new T.BufferAttribute(colors,4,true))
  const plane=new T.Mesh(geom,material);area.add(plane)
 }
 function ceiling(x,z,r){
  if(Math.max(Math.abs(x),Math.abs(z))+r>fenceLine-.24)return 180
  if(r<4&&curbTree(x,z,r))return 1
  const list=lots.get(key(x,z));let h=0
  if(list)for(const b of list)if(Math.abs(b.x-x)<b.w+r&&Math.abs(b.z-z)<b.d+r)h=Math.max(h,b.h)
  return h
 }
 function update(cam,range){
  fence(cam,range)
  area.visible=Math.max(Math.abs(cam.position.x),Math.abs(cam.position.z))>rim-range-80
  if(area.visible)for(const o of tiles)o.visible=o.boundingBox.distanceToPoint(cam.position)<range
 }
 function map(ctx,sc){
  ctx.fillStyle='#203638';ctx.fillRect(-limit,-limit,limit*2,limit*2)
  ctx.beginPath()
  for(let i=-limit;i<=limit;i+=150){
   ctx.moveTo(i,-limit);ctx.lineTo(i,limit);ctx.moveTo(-limit,i);ctx.lineTo(limit,i)
  }
  ctx.strokeStyle='#788595';ctx.lineWidth=22;ctx.stroke()
  if(sc>.15){ctx.strokeStyle='#535966';ctx.lineWidth=15;ctx.stroke()}
  ctx.setLineDash([9/sc,4/sc]);ctx.strokeStyle='#f5b75c';ctx.lineWidth=2/sc
  ctx.strokeRect(-fenceLine,-fenceLine,2*fenceLine,2*fenceLine);ctx.setLineDash([])
 }
 const street=boulevard(scene,material.uniforms,elevation,lots,key,spawn)
 return {update,ceiling,map,street}
}
export const streetGLSL=`
 if(k==22.){
  vec2 q=abs(mod(p.xz+75.,150.)-75.);
  float side=min(q.x,q.y),along=q.x<q.y?p.z:p.x;
  vec3 asphaltColor=vec3(.095,.109,.123)*(.47+1.39*texture2D(asphalt,p.xz*.17).rgb);
  vec3 walkColor=vec3(.29,.28,.245)*(.53+texture2D(pave,p.xz*.32).rgb);
  c=mix(asphaltColor,walkColor,smoothstep(11.9,12.,side));
  if(max(q.x,q.y)>13.){
   if(side<.096)c=vec3(.88,.57,.12);
   if(abs(side-5.6)<.095&&mod(along,8.)<3.9||abs(side-11.2)<.1)c=vec3(.78);
  }else if(max(q.x,q.y)>9.&&mod(side,1.05)<.48)c=vec3(.7);
  c*=1.-.52*smoothstep(11.,22.,side);
 }
 if(k==5.&&abs(n.y)<.38&&dist<450.){
  float span=abs(n.x)>.65?p.z:p.x;
  vec2 st=vec2(span/3.06,p.y/3.36);
  vec2 f=fract(st);
  float door=step(.13,f.x)*step(f.x,.88)*step(.15,f.y)*step(f.y,.86);
  float railing=step(.17,f.y)*step(f.y,.4)*step(.83,fract(f.x*13.));
  float pane=step(.024,abs(f.x-.5))*step(.012,abs(f.y-.71));
  float awning=step(.045,f.y)*step(f.y,.08);
  c*=.54+.46*smoothstep(.03,.28,1.-f.y);
  c=mix(c,vec3(.079,.121,.138),door*pane*.55);
  c=mix(c,vec3(.044,.052,.054),max(railing,awning));
  if(p.y<4.1&&p.y>3.1&&max(abs(p.x),abs(p.z))<2100.)c=mix(vec3(.42,.056,.033),vec3(.024,.25,.243),step(.51,hash(vec2(floor(span/6.),floor(p.x+p.z-span)))));
 }
`

