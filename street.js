import {terraceFans} from './crowd.js'
import {phone} from './touch.js'
import {GOLD_END,goldDeck,streetLevel} from './surface.js'
import {grandstand,seatedModel} from './stands.js'
import {fitRig} from './rig.js'
import {walkersIn} from './walkers.js'
import * as T from 'three'
import {petrolModel} from './fuel.js'
import {GLTFLoader} from './GLTFLoader.js'
import {W,H,path,near,heading,bridges,edge} from './track.js'
export const pumps=[[-7,5],[-4,24],[1,42],[6,55],[19,29],[25,7],[28,46],[22,55],[8,0],[10,4],[6,8],[14,2],[12,12],[8,17],[15,18]].map(([i,j])=>({x:i*W,z:j*123-24}))
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
export function route(x,z){
 let opts=[],p={x,z}
 if(z< -100&&Math.abs(x-830)<15&&z>=GOLD_END){opts.push([p,{x:830,z:-55}])}
 else if(z< -100){
 let [idx,d]=near(x,z)
 bridges.forEach((bx,k)=>{
 let a={x:bx,z:edge[k]},b={x:bx,z:-55}
 if(d>10&&Math.abs(x-bx)>10)return
 let r=[p]
 if(d<=10){let [j]=near(a.x,a.z),n=(j-idx+720)%720,dir=n>360?-1:1
 for(let l=0;l<Math.min(n,720-n);l+=3)r.push(path[(idx+dir*l+720)%720]);r.push(a)}
 opts.push([...r,b])
 })
 }else{
 let u=Math.round(x/W)*W,v=Math.round((z+55)/123)*123-55
 if(Math.abs(x-u)<18)opts.push([p,{x:u,z}])
 if(Math.abs(v-z)<18)opts.push([p,{x,z:v}])
 }
 let best=[],len=Infinity
 for(let r of opts)for(let s of pumps){
 let a=r.at(-1),b=[...r]
 if(Math.abs(a.x-s.x)>.1){
 let v=Math.round((a.z+55)/123)*123-55
 if(Math.abs(a.z-v)>.01)v=(s.z>a.z?Math.ceil((a.z+55)/123):Math.floor((a.z+55)/123))*123-55
 b.push({x:a.x,z:v},{x:s.x,z:v})
 }
 b.push(s);let l=b.slice(1).reduce((t,q,i)=>t+distance(b[i],q),0)
 if(l<len){best=b;len=l}
 }
 return {best,len}
}
export function environment(scene){
 const mat=c=>new T.MeshStandardMaterial({color:c}),lit=c=>new T.MeshBasicMaterial({color:c}),dark=mat(0x131b2a),box=new T.BoxGeometry()
 function put(parent,m,x,y,z,w,h,d){let o=new T.Mesh(box,m);o.scale.set(w,h,d);o.position.set(x,y,z);parent.add(o);return o}
 const stations=[]
 petrolModel().then(g=>{
 for(let p of pumps){let o=g.clone();o.scale.setScalar(3);o.rotation.y=-Math.PI/2;o.position.set(p.x+22,2.59,p.z);scene.add(o);stations.push(o);lastZone=null}
 })
 for(let p of pumps){
 put(scene,mat(0x616978),p.x+38,2.51,p.z+14,60,.06,74)
 put(scene,lit(0x24ffb5),p.x+13,2.57,p.z,1,.04,17)
 let canvas=document.createElement('canvas');canvas.width=256;canvas.height=80;let ctx=canvas.getContext('2d');ctx.fillStyle='#007556';ctx.fillRect(0,0,256,80);ctx.font='bold 46px Arial';ctx.fillStyle='white';ctx.fillText('F • 400 ◆',21,56)
 let sign=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas)}));sign.position.set(p.x+14,8,p.z);sign.scale.set(8,2.5,1);scene.add(sign)
 }
 let red=lit(0xff1729),green=lit(0x25ff8b),clock=0,lights=[],cars=[],people=[]
 const signals=[]
 const junction=(i,j)=>i>=-19&&i<=41&&j>=0&&j<=60&&i%4===0&&j%4===0
 let mounts=[[],[]]
 for(let axis=0;axis<2;axis++){
 for(let i=-19;i<=41;i++)for(let j=0;j<=60;j++)if(junction(i,j))for(let s of [-1,1]){
 let x=i*W+(axis?17:14.4)*s,z=j*123-55+(axis?-14.4:17)*s
 mounts[axis].push({x,z,angle:(axis?Math.PI/2:0)+(s<0?Math.PI:0)})
 }
 let lamp=new T.InstancedMesh(new T.SphereGeometry(.265,7,5),green,mounts[axis].length)
 mounts[axis].forEach(({x,z,angle},k)=>lamp.setMatrixAt(k,new T.Matrix4().setPosition(x+.5*Math.sin(angle),6.81,z+.5*Math.cos(angle))))
 lights.push(lamp);scene.add(lamp);signals.push([lamp,lamp.instanceMatrix.array.slice()]);lamp.frustumCulled=false
 }
 new GLTFLoader().load('light.glb',({scene:g})=>g.traverse(o=>{
 if(!o.isMesh)return
 let a=mounts.flat(),m=new T.InstancedMesh(o.geometry,o.material,a.length)
 a.forEach(({x,z,angle},k)=>m.setMatrixAt(k,new T.Matrix4().makeRotationY(angle+Math.PI/2).scale(new T.Vector3(10,10,10)).setPosition(x,2.55,z)))
 scene.add(m);signals.push([m,m.instanceMatrix.array.slice()]);m.frustumCulled=false;lastZone=null
 }))
 for(let i=0;i<240;i++){
 let o=new T.Group(),axis=i%2,s=i%4<2?1:-1,lane=axis?(i*7%60)*123-55:(-19+i*7%61)*W
 let slot=i%6
 if(i===0){lane=bridges[0];s=1}
 if(i===1){lane=-55;s=-1}
 o.rotation.y=(axis?Math.PI/2:0)+(s<0?Math.PI:0)
 let pos=i===0?8:i===1?bridges[0]+90:axis?W*(-19)+34+i*193%(W*60-66):-20+i*211%7300
 o.position.set(axis?pos:lane-s*5.6,2.56,axis?lane+s*5.6:pos);cars.push({o,axis,s,slot})
 }
 // The quays and the circuit share the real fleet, rider skeletons and collision checks.
 for(let i=0;i<44;i++){
  const o=new T.Group(),s=i%2?1:-1,axis=i<30,slot=[0,1,0,1,1,0][i%6]
  o.rotation.y=(axis?Math.PI/2:0)+(s<0?Math.PI:0)
  o.position.set(axis?-485+i*48:830-s*5.4,2.77,axis?-70+4.8*s:GOLD_END+11+(i-30)*49)
  cars.push({o,axis,s,slot,bank:true})
 }
 const gl=new GLTFLoader(),fleet=[],models=[],pool=Array.from({length:6},()=>[])
 function prepare(slot){
 if(fleet[slot])return
 fleet[slot]=gl.loadAsync('fleet-'+'DYSFMP'[slot]+'.glb').then(({scene:g})=>{
 let pivot=new T.Group();pivot.add(g)
 g.scale.setScalar([100,1,1,.755,1,1][slot])
 g.position.set(...[[0,.004,0],[0,.397,.223],[5,0,9.912],[0,.009,0],[0,.133,0],[0,-.015,0]][slot])
 pivot.rotation.y=slot===1?Math.PI:slot===3?Math.PI/2:0
 g.traverse(o=>{if(!o.isMesh)return;let m=o.material
 if(/windows|^glass$|Light_Glass/i.test(m.name)){m.transparent=true;m.opacity=.28;m.alphaTest=0;m.depthWrite=false}
 else if(slot===0&&!/badges|emiss/i.test(m.name)){m.transparent=false;m.depthWrite=true;m.opacity=1;m.alphaTest=0}
 })
 let bounds=new T.Box3().setFromObject(pivot,true)
 let hx=Math.max(Math.abs(bounds.max.x),Math.abs(bounds.min.x)),hz=Math.max(Math.abs(bounds.max.z),Math.abs(bounds.min.z))
 models[slot]=pivot
 for(let car of cars)if(car.slot===slot){car.hx=hx;car.hz=hz;car.loaded=true}
 }).catch(console.error)
 }
 prepare(0)
 const crowd=walkersIn(scene)
 // Distribute patrols over both sides of the blocks, including the first street.
 for(let i=0;i<183;i++)for(let k=0;k<3;k++){
 const lane=i<6?1:i%61-19,z=i<6?6:((i*11+k*7)%60)*123+6
 crowd.street(lane*W+((k+i)%2?-16:15.05),2.655,z,77,3*i+k)
 }
 const seats=[],navy=mat(0x384049),silver=mat(0x999992),seatMat=mat(0x3e5366)
 let parts=[],stands=[]
 function piece(p,a,d,l,h,w,b,t,m){
 let obj=new T.Object3D();obj.position.set(p.x-d*Math.cos(a)+l*Math.sin(a),H+h,p.z+d*Math.sin(a)+l*Math.cos(a));obj.rotation.y=a;obj.scale.set(w,b,t);obj.updateMatrix();parts.push([obj.matrix,m,p])
 }
 for(let n of [0,3,6,-3,-6,90,180,270,360,455,540,675]){
 let p=path[Math.abs(n)],a=heading(Math.abs(n))+(n<0?Math.PI:0)
 for(let row=0;row<9;row++){
 let d=15+row*1.26,h=.9+row*.73
 piece(p,a,d,0,h/2-1,1.32,h+2,38,navy)
 for(let j=-18;j<=18;j++){
 piece(p,a,d,j,h+.42,.74,.15,.78,row%2?seatMat:silver)
 piece(p,a,d+.34,j,h+.78,.14,.72,.78,seatMat)
 if((j+18)%12!==0&&(j*17+row*3+36)%9!==0)seats.push({p,a,d,j,h})
 }
 }
 for(let j=-18;j<=18;j+=6){
  piece(p,a,26,j,6,.23,13,.23,silver)
  piece(p,a,20,j,12,13,.24,.21,silver)
  piece(p,a,13.75,j,1.33,.08,2.75,.08,silver)
 }
 for(let h of [1.2,1.52,1.86,2.23])piece(p,a,13.75,0,h,.06,.05,38,silver)
 for(let j=-18;j<18;j+=3){
  piece(p,a,13.67,j+1.5,11.56,.072,.74,.067,silver)
  for(let side of [-1,1]){
   piece(p,a,13.62,j+1.5+side*.75,11.54,.068,.057,1.71,silver)
   const v=parts[parts.length-1]
   const m=new T.Object3D();v[0].decompose(m.position,m.quaternion,m.scale);m.rotateX(side*.43);m.updateMatrix();v[0]=m.matrix
  }
 }
 for(let j=-18;j<=18;j+=6){
  piece(p,a,14.07,j,11.04,.6,.17,2.4,navy)
  piece(p,a,14.06,j,10.91,.53,.081,2.18,silver)
 }
 piece(p,a,13.67,0,11.15,.11,.119,39,silver)
 piece(p,a,20,0,12.21,13.2,.25,39,navy)
 piece(p,a,13.43,0,12,.18,.55,39,silver)
 piece(p,a,13.6,0,11.69,.15,.12,39,green)
 for(let j=-16;j<=16;j+=8)piece(p,a,13.5,j,1.44,.08,1.18,4,seatMat)
 }
 people.push(terraceFans(scene,seats,H))
 for(const m of [navy,silver,seatMat,green]){
  const blocks=new Map()
  for(const [matrix,material,p] of parts)if(material===m){
   const origin=Math.hypot(p.x-path[0].x,p.z-path[0].z)<120?path[0]:p
   if(!blocks.has(origin))blocks.set(origin,[])
   blocks.get(origin).push(matrix)
  }
  for(const [p,list] of blocks){
   const group=new T.InstancedMesh(box,m,list.length)
   list.forEach((matrix,i)=>group.setMatrixAt(i,matrix));scene.add(group)
   stands.push({group,p})
  }
 }
 parts=null
 ;['cast6','cast1.eco','npc.lod'].forEach((f,k)=>gl.load(''+f+'.glb',({scene:g})=>{

 let b=new T.Box3().setFromObject(g),v=b.getCenter(new T.Vector3()),sc=1.68/(b.max.y-b.min.y)
 g.scale.setScalar(sc);g.position.set(-v.x*sc,-b.min.y*sc,-v.z*sc)
 const rig=k<2?crowd.source(g,k===1):fitRig(g,'Seated').group
 const restAngle=[0,Math.PI/2,.66][k]
 const seated=seatedModel(rig,restAngle,false)
 
 for(let car of cars)if(car.slot%3===k){
 let seat=seated.clone();seat.scale.multiplyScalar(.87)
 let m=car.slot
 seat.position.set(...[[.245,-.116,-.36],[0,.45,-.03],[.38,.01,-.55],[0,.21,0],[.38,-.045,-.48],[.302,.403,-.194]][m])
 seat.rotation.x=m===1?.36:0;car.o.add(seat)
 }
 people.push(grandstand(scene,seatedModel(rig,restAngle,true),seats.filter((_,i)=>i%3===k),H))
 }))
 let lastZone=null
 function blocked(x,z,u,v){
 if(Math.max(z,v)<-100)return false
 let axis=+(Math.abs(u-x)>Math.abs(v-z)),delta=axis?W:123,offset=axis?0:-55,a=(axis?x:z)-offset,b=(axis?u:v)-offset,s=Math.sign(b-a),cross=Math.round(a/delta)*delta
 if(!junction(Math.round(x/W),Math.round((z+55)/123)))return false
 if((axis?Math.abs(z+55-Math.round((z+55)/123)*123):Math.abs(x-Math.round(x/W)*W))>14)return false
 return axis!==Math.floor(clock/8)%2&&(cross-a)*s>=17&&(cross-b)*s<17
 }
 function gap(car,x,z,p=car.o.position){
 const a=Math.abs(x-p.x),b=Math.abs(z-p.z)
 return Math.hypot(Math.max(0,(car.axis?b:a)-(car.hx||1.2)),Math.max(0,(car.axis?a:b)-(car.hz||2.7)))
 }
 return {blocked,cars,
 replica(slot){
  prepare(slot)
  const example=cars.find(c=>c.loaded&&c.slot===slot&&c.o.children.some(o=>o!==c.body&&o!==c.shade))
  if(!example)return
  const group=new T.Group()
  group.add(models[slot].clone())
  for(const part of example.o.children)if(part!==example.body)group.add(part.clone())
  return group
 },
 cheer(x,z){let d=Infinity;for(let n of [0,90,180,270,360,455,540,675])d=Math.min(d,distance(path[n],{x,z}));return Math.max(0,1-d/95)},
 pedestrian(x,z,u,v){return crowd.hit(u,v,1)},
 collision(x,z,u,v,radius=2.85){
 return cars.some(car=>{
 let p=car.o.position
 if(!car.loaded||!car.o.visible||Math.abs(p.x-u)>15||Math.abs(p.z-v)>15)return false
 let d=gap(car,u,v)
 return d<radius&&d<=gap(car,x,z)
 })
 },
 update(dt,x,z,t,park,radius=2.85){
 const zone=Math.floor(x/60)*4096+Math.floor(z/60)
 if(zone!==lastZone){
  lastZone=zone
  for(const {group,p} of stands)group.visible=(p.x-x)**2+(p.z-z)**2<(phone?460:750)**2
  for(const o of stations)o.visible=(o.position.x-x)**2+(o.position.z-z)**2<(phone?270:510)**2
  for(const [mesh,src] of signals){
   let n=0
   for(let i=0;i<src.length;i+=16)if((src[i+12]-x)**2+(src[i+14]-z)**2<(phone?210:345)**2){
    mesh.instanceMatrix.array.set(src.subarray(i,i+16),n*16);n++
   }
   mesh.count=n;mesh.instanceMatrix.needsUpdate=true
  }
 }
 clock+=dt;lights.forEach((l,i)=>l.material=i===Math.floor(clock/8)%2?green:red)
 for(const cheer of people)cheer(x,z,t)
 crowd.update(dt,x,z,t)
 const buckets=new Map()
 function key(p){return Math.floor(p.x/10)*4096+Math.floor(p.z/10)}
 function reserve(car){let k=key(car.o.position);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(car)}
 function busy(a,car){let cell=key(a);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
 let neighbors=buckets.get(cell+i*4096+j);if(!neighbors)continue
 for(const c of neighbors){
  if(c===car)continue
  const p=c.o.position,b=car.o.position,dx=Math.abs(p.x-a.x),dz=Math.abs(p.z-a.z)
  if(dx>8||dz>8)continue
  const w=car.hx||(car.slot===1?.5:1.1),l=car.hz||(car.slot===1?1.25:2.65)
  const cw=c.hx||(c.slot===1?.5:1.1),cl=c.hz||(c.slot===1?1.25:2.65)
  // Compare parallel lanes by vehicle width. Vehicles on the quay travel
  // only 4.6 m from oncoming traffic on the road from the house.
  const parallel=!!car.axis===!!c.axis
  const along=car.axis?dx:dz,across=car.axis?dz:dx
  if(across>=w+(parallel?cw:cl)+.35||along>=l+(parallel?cl+.95:cw+.45))continue
  const before=car.axis?Math.abs(p.x-b.x):Math.abs(p.z-b.z)
  if(along<before)return true
 }
 }return false}
 for(let car of cars)reserve(car)
 for(let car of cars){
 let {o,axis,s}=car,p=o.position,q=axis?'x':'z',lo=axis?-19*W:-55,hi=axis?41*W:7325
 if(car.bank){lo=axis?-485:GOLD_END+7;hi=axis?950:-67}
 let dst=distance(p,{x,z})
 if(dst<165)prepare(car.slot)
 o.visible=!!car.loaded&&dst<128
 if(o.visible&&!car.shade){
  const sh=new T.Mesh(new T.CircleGeometry(1,22),new T.MeshBasicMaterial({color:0x11131d,transparent:true,opacity:.53,depthWrite:false}))
  sh.rotation.x=-Math.PI/2;sh.position.y=.05;sh.scale.set(car.slot===1?.51:1.24,car.slot===1?1.3:2.45,1);o.add(sh);car.shade=sh
 }
 if(o.visible&&!car.body){car.body=pool[car.slot].pop()||models[car.slot].clone();o.add(car.body)}
 if(!o.visible&&car.body){car.body.removeFromParent();pool[car.slot].push(car.body);car.body=null}
 if(o.visible&&!o.parent)scene.add(o);else if(!o.visible&&o.parent)o.removeFromParent()

 let a=p.clone();a[q]+=s*dt*12
 
 if(a[q]>hi||a[q]<lo)a[q]=s>0?lo:hi
 if(car.bank&&!axis){a.y=goldDeck(a.z)+.05;o.rotation.x=-s*Math.atan((goldDeck(a.z+1)-goldDeck(a.z-1))*.5)}
 else if(a.z<-39||p.z<-39)a.y=streetLevel(a.x,a.z,false)+.023
 const clears=(u,v,r)=>{const d=gap(car,u,v,a);return d>r||d>gap(car,u,v,p)}
 if(!blocked(p.x,p.z,a.x,a.z)&&clears(x,z,park?.38:radius)&&(!park||clears(park.x,park.z,radius))&&!busy(a,car)){let before=key(p);p.copy(a);if(key(a)!==before)reserve(car)}
 }
 }}
}
