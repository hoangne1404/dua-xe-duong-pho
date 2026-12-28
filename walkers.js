import * as T from 'three'
import {clone} from './SkeletonUtils.js'
import {fitRig} from './rig.js'

const pi=Math.PI,sm=T.MathUtils.smoothstep
// Each pedestrian has independent bones but uses shared geometry and textures.
function makeActor(template,variant){
 const group=clone(template),get=n=>group.getObjectByName(n)
 const pelvis=get('Pelvis'),spine=get('Spine'),head=get('Head')
 const limbs=[-1,1].map(s=>({s,hip:get('Thigh'+s),knee:get('Shin'+s),foot:get('Foot'+s),arm:get('Arm'+s),elbow:get('Elbow'+s),hand:get('Wrist'+s)}))
 const tPose=template.userData.tee
 const color=[0xe6eaff,0xb6e4eb,0xffe5dc,0xffc087,0xffffff,0xf9cfd6][variant%6]
 group.traverse(o=>{
  if(!o.isMesh)return
  o.frustumCulled=false
  if(o.isSkinnedMesh){
   o.material=o.material.clone();o.material.metalness=0;o.material.roughness=.79;if(!tPose||/outfit/.test(o.name))o.material.color.multiply(new T.Color(color))
  }
 })
 function pose(distance,w,fall){
  const stride=w.stride,phase=distance/stride%1,cycle=phase*2*pi
  const roll=Math.sin(cycle),breath=Math.sin(distance*2.4+w.phase)
  pelvis.position.set(.023*roll,.831+.051*roll*roll+.002*breath,0)
  pelvis.rotation.set(0,.085*Math.cos(cycle),.035*roll)
  spine.rotation.set(.063+.018*breath+fall*.42,-.205*Math.cos(cycle),-.057*roll)
  head.rotation.set(-.048+.021*Math.sin(cycle*2),.13*Math.sin(.82*distance+w.phase)+.055*Math.cos(cycle),.024*roll)
  for(const {s,hip,knee,foot,arm,elbow,hand} of limbs){
   const q=(phase+(s<0?.5:0))%1,k=Math.max(0,2*q-1)
   const f=stride*(q<.5?.25-q:-.25+.5*k*k*(3-2*k))
   const raise=.119*Math.sin(k*pi)**2
   const h=pelvis.position.y-.073-raise
   const d=Math.min(.8269,Math.hypot(f,h)),a=.43,b=.397
   hip.rotation.x=-Math.atan2(f,h)-Math.acos((a*a+d*d-b*b)/(2*a*d))-.27*fall
   knee.rotation.x=Math.acos((d*d-a*a-b*b)/(2*a*b))+.54*fall
   foot.rotation.x=-hip.rotation.x-knee.rotation.x+.31*Math.sin(k*2*pi)
   const swing=.345*s*Math.cos(cycle)*w.speed/1.44
   arm.rotation.set(swing-.43*fall,0,-s*((tPose?1.439:.01)+.05*roll+.37*fall),'XYZ')
   const flex=.23+.105*Math.cos(cycle)*s+.32*fall
   if(tPose)elbow.rotation.y=-s*flex
   else elbow.rotation.x=-flex
   hand.rotation.x=.076*Math.sin(cycle+.3)*s
  }
 }
 return {group,pose}
}

export function walkersIn(scene,scale=1){
 const sources=[],people=[],pools=[[],[]]
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,1,32,32,31)
 g.addColorStop(0,'rgba(5,9,24,.6)');g.addColorStop(1,'rgba(5,9,24,0)');c.fillStyle=g;c.fillRect(0,0,64,64)
 const shadow=new T.Mesh(new T.PlaneGeometry(.86,1.16),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}))
 shadow.rotation.x=-pi/2;shadow.position.y=.014
 function source(model,tee=false){
  const rig=fitRig(model,tee?'Townsman':'Visitor')
  rig.group.userData.tee=tee
  rig.group.add(shadow.clone());sources[tee?1:0]=rig.group
  return rig.group
 }
 function street(x,y,z,length,seed,horizontal=false){
  const speed=1.02+((seed*31)%49)*.012
  people.push({x,y,z,len:length/scale,seed,speed,horizontal,stride:1.17+.21*(speed-1),phase:seed*2.399,
   distance:(seed*13.417)%(2*length/scale),fall:0,side:1,last:-1,type:seed%4===1?1:0})
 }
 function release(w){
  if(!w.actor)return
  w.actor.group.removeFromParent();pools[w.kind].push(w.actor);w.actor=null
 }
 function hit(x,z,v){
  if(Math.abs(v)<.1)return false
  for(const w of people)if(w.actor&&!w.fall){
   const p=w.actor.group.position
   if(Math.hypot(p.x-x,p.z-z)<1.49*scale){w.fall=.001;w.side=x>p.x?-1:1;return true}
  }
  return false
 }
 function update(dt,x,z,t){
  if(!sources[0])return
  for(const w of people){
   if(w.fall){w.fall+=dt;if(w.fall>3.6)w.fall=0}
   else w.distance+=dt*w.speed
   const nearby=(x-w.x)**2+(z-w.z)**2
   if(nearby>((w.len*.5+93)*scale)**2){release(w);continue}
   let r=.67,L=w.len,half=L+r*pi,a=w.distance%(2*half),sign=a<half?1:-1
   a%=half
   let bend=Math.max(0,a-L)/r,side=sign*r*Math.cos(bend),long=sign*(Math.min(L,a)-L/2+r*Math.sin(bend))
   const px=w.x+scale*(w.horizontal?long:side),pz=w.z+scale*(w.horizontal?-side:long)
   let dist=Math.hypot(x-px,z-pz)/scale
   if(dist>89){release(w);continue}
   if(!w.actor){
    w.kind=sources[w.type]?w.type:0
    w.actor=pools[w.kind].pop()||makeActor(sources[w.kind],w.seed)
    scene.add(w.actor.group);w.last=-1
   }
   const o=w.actor.group,fall=sm(w.fall,0,.52)*(1-sm(w.fall,2.13,3.35))
   o.scale.setScalar(scale*(.953+.016*(w.seed%6)))
   o.position.set(px+scale*w.side*fall*1.06,w.y+scale*(.19*fall+.51*Math.sin(fall*pi)),pz)
   o.rotation.set(0,(w.horizontal?pi/2:0)+(sign<0?pi:0)-bend,-w.side*fall*1.5,'ZXY')
   if(w.last<0||dist<24||w.fall||t-w.last>(dist<47?.042:.075)){
    w.actor.pose(w.distance,w,fall);w.last=t
   }
  }
 }
 return {street,source,update,hit}
}
