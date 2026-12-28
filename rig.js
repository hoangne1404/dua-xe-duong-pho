import {legs} from './stepmask.js'
import * as T from 'three'
const V=T.Vector3,sm=T.MathUtils.smoothstep
// Fit a rest pose in metres. All geometry is copied, including accessories.
export function fitRig(src,kind='AA',reverse=false){
 src.updateMatrixWorld(true)
 const group=new T.Group(),box=new T.Box3().setFromObject(src,true),mid=box.getCenter(new V()),height=box.max.y-box.min.y
 const tee=kind==="Townsman"||kind==="Android",visitor=kind==="Visitor"
 const raw=kind==='Alya'||kind==='Amy'
 const contacts=[]
 let meshes=[],heads=[],depths=[],soles=[],ankles=[],v=new V()
 function read(o,j){v.fromBufferAttribute(o.geometry.attributes.position,j);if(o.isSkinnedMesh)o.applyBoneTransform(j,v);return raw?v:v.applyMatrix4(o.matrixWorld)}
 src.traverse(o=>{
 if(!o.isMesh)return
 meshes.push(o)
 if(!raw)for(let i=0,n=o.geometry.attributes.position.count;i<n;i+=Math.max(1,Math.floor(n/4000))){
 read(o,i);let t=(v.y-box.min.y)/height
 if(kind==='Walker'){
 if(t<.05)soles.push(v.z)
 if(t>.07&&t<.12)ankles.push(v.z)
 }
 if(t>.84&&t<.97)heads.push(v.x)
 if(t>.44&&t<.6)depths.push(v.z)
 }
 })
 const median=(a,f)=>a.length?a.sort((p,q)=>p-q)[a.length>>1]:f
 const cx=median(heads,mid.x),cz=median(depths,mid.z)
 // Compare toe overhang with the ankle centre before binding the knees.
 let turn=false
 if(kind==='Walker'){
 const ankle=median(ankles,cz)
 soles.sort((a,b)=>a-b)
 const reach=soles.length>5?(soles[Math.floor(soles.length*.95)]+soles[Math.floor(soles.length*.05)])/2-ankle:0
 turn=(reach<-.012*height)!==reverse
 }
 const bones=[],bind=(parent,name,x,y,z=0)=>{
 let b=new T.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);bones.push(b);return b}
 const root=bind(group,'Pelvis',0,.9),spine=bind(root,'Spine',0,.11),head=bind(spine,'Head',0,.46)
 const limbs=[-1,1].map(s=>{
 let thigh=bind(root,'Thigh'+s,.104*s,0),shin=bind(thigh,'Shin'+s,.018*s,-.43),foot=bind(shin,'Foot'+s,0,-.397)
 let arm=bind(spine,'Arm'+s,.175*s,.374),fore=bind(arm,'Elbow'+s,.142*s,-.187),hand=bind(fore,'Wrist'+s,.135*s,-.17)
 if(tee){fore.position.set(.287*s,0,0);hand.position.set(.218*s,0,0)}
 if(kind==='Android'){arm.position.set(s*.163,.357,-.018);fore.position.set(.248*s,-.012,0);hand.position.set(.212*s,-.027,0)}
 if(visitor){fore.position.set(.042*s,-.23,0);hand.position.set(.011*s,-.226,0)}
 if(kind==='Alya'){
  arm.position.set(.214*s,.375,0)
  fore.position.set(.041*s,-.206,0)
  hand.position.set(.109*s,-.205,.01)
 }
 return {s,thigh,shin,foot,arm,fore,hand}
 })
 // Preserve the original limb indices. A distal joint curls the fingers
 // around the item while the wrist is positioned by the arm solver.
 const grasp=kind==='Walker'||kind==='Android'||kind==='Amy'
 if(grasp)for(const l of limbs){
  const forward=l.hand.position.clone().normalize()
  const inside=new V(0,0,1)
  inside.addScaledVector(forward,-inside.dot(forward)).normalize()
  l.finger=bind(l.hand,'Grip'+l.s,...forward.clone().multiplyScalar(.06))
  l.axis=new V().crossVectors(forward,inside).normalize()
  l.inside=inside;l.forward=forward
  l.base=l.arm.position.clone().add(l.fore.position).add(l.hand.position).add(root.position).add(spine.position)
 }
 function closeHand(amount){
  if(grasp)for(const l of limbs)l.finger.quaternion.setFromAxisAngle(l.axis,amount)
 }
 group.updateMatrixWorld(true)
 let skeleton=new T.Skeleton(bones)
 for(let o of meshes){
 let geo=o.geometry.clone(),p=geo.attributes.position,n=p.count,idx=new Uint16Array(n*4),weights=new Float32Array(n*4)
 let sword=/sword|weapon|blade|scabbard/i.test(o.name)
 geo.morphAttributes={}
 for(let j=0;j<n;j++){
 read(o,j)
 let x=(v.x-cx)*1.76/height,y=(v.y-box.min.y)*1.76/height,z=(v.z-cz)*1.76/height
 if(visitor&&legs[j]){
  let k=1-sm(y,.60,.78)
  if(legs[j]>0){x+=k*(.045+.06*(1-sm(y,.08,.33)));z+=k*(.048+.25*(1-sm(y,0,.79)))}
  else{x-=k*(.047+.054*(1-sm(y,0,.32)));z-=k*(.022+.078*(1-sm(y,0,.34)))}
 }
 if(turn){x=-x;z=-z}

 let sleeve=false,blend=0
 if(kind==='Amy'){
 x=v.z*.00965;y=(v.y+.2874)*.00965;z=v.x*.00965
 sleeve=Math.abs(v.z)>19&&v.y>78
 }
 if(kind==='Alya'){
 // Seated source uses -Z for height and Y along the thighs.
 const h=-v.z,t=v.y+.09,ax=Math.abs(v.x),side=Math.sign(v.x)
 blend=sm(ax-v.y*.5,.19,.234)*(1-sm(v.y,-.094,-.052))*(1-sm(h,.35,.449));sleeve=blend>0
 const k=(1-blend)*sm(t,.018,.145)*(1-sm(h,.16,.23))
 const rise=h-.092
 x=(v.x-side*k*Math.min(ax*.78,.011+.356*t))*1.29
 y=.943+1.31*(rise*(1-k)-t*k)
 z=1.29*((t-.005)*(1-k)+(rise+.038)*k)
 if(sleeve){
 const reach=sm(.39-h,0,.37)
 x+=side*reach*.046*blend
 z+=reach*.091*blend
 }
 }
 if(kind==='Alya'){
 const side=Math.sign(v.x)
 const bend=sm(Math.abs(v.x),.198,.269)*blend*1.31
 const wristX=Math.abs(x)-.336,wristY=y-.861
 x=side*(.336+wristX*Math.cos(bend)+wristY*Math.sin(bend))
 y=.861+wristY*Math.cos(bend)-wristX*Math.sin(bend)
 if(v.y>.405){
  const roll=sm(v.y,.405,.563)*1.08,dy=y-.111,dz=z+.009
  y=.111+dy*Math.cos(roll)+dz*Math.sin(roll)
  z=-.009-dy*Math.sin(roll)+dz*Math.cos(roll)
 }
 y+=.066*(1-sm(Math.abs(v.x),0,.067))*(1-sm(y,.779,.939))
 }
 p.setXYZ(j,x,y,z)
 let u=Math.abs(x),b=x<0?3:9,a=0,d=1,w=sm(y,.88,1.09)
 if(visitor&&legs[j])b=legs[j]<0?3:9
 if(tee&&y>1.2&&u>.13){
 const f=u-.155
 if(f<.14){a=1;d=b+3;w=sm(f,-.035,.085)}
 else if(f<.41){a=b+3;d=b+4;w=sm(f,.234,.328)}
 else{a=b+4;d=b+5;w=sm(f,.461,.534)}
 }
 else if(visitor&&y>.72&&y<1.46&&u>.174){
 const f=1.39-y
 if(f<.16){a=1;d=b+3;w=sm(u,.174,.223)*sm(f,-.04,.12)}
 else if(f<.35){a=b+3;d=b+4;w=sm(f,.188,.292)}
 else{a=b+4;d=b+5;w=sm(f,.41,.535)}
 }
 else if(sword||u>.59){a=d=1}
 else if(y>1.45){a=1;d=2;w=sm(y,1.45,1.56)}
 else if(raw?sleeve:y>.87&&u>.16&&u>.165+Math.max(0,1.35-y)*.27){
 let f=kind==='Alya'?1.385-y:Math.hypot(u-.175,y-1.384)
 if(f<.12){a=1;d=b+3;w=sm(f,0,.11)}
 else if(f<.38){a=b+3;d=b+4;w=sm(f,.19,.29)}
 else {a=b+4;d=b+5;w=sm(f,.4,.5)}
 }else if(kind==='Alya'&&y>.78&&u<.052){a=0;d=b;w=sm(u,0,.052)*(1-sm(y,.803,.968))}else if(y<.97){
 if(y>.63){a=0;d=b;w=1-sm(y,.803,.968)}
 else if(y>.22){a=b;d=b+1;w=1-sm(y,.40,.535)}
 else {a=b+1;d=b+2;w=1-sm(y,.06,.15)}
 }
 if(kind==='Alya'&&sleeve){
 const waist=sm(y,.94,1.09)
 idx[4*j+2]=0;idx[4*j+3]=1
 weights[4*j+2]=(1-blend)*(1-waist);weights[4*j+3]=(1-blend)*waist
 }else blend=1
 if(grasp&&d===b+5){
  const l=limbs[x<0?0:1]
  const f=(x-l.base.x)*l.forward.x+(y-l.base.y)*l.forward.y+(z-l.base.z)*l.forward.z
  if(f>.042){a=d;d=15+(x<0?0:1);w=sm(f,.042,.09)}
 }
 idx[4*j]=a;idx[4*j+1]=d;weights[4*j]=(1-w)*blend;weights[4*j+1]=w*blend
 }
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(idx,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox()
 let model=new T.SkinnedMesh(geo,o.material);model.name=o.name;model.frustumCulled=false;model.bind(skeleton,new T.Matrix4());group.add(model)
 if(raw){for(let i=0;i<n;i+=kind==='Alya'?43:3)if(p.getY(i)<.125)contacts.push([model,i])}
 }
 function sit(car,turn=0){
 closeHand(.5)
 root.position.y=.9;root.rotation.set(0,0,0)
 let bike=car===0
 spine.rotation.x=bike?.48:.05;head.rotation.set(-spine.rotation.x*.78,-turn*.25,0)
 for(let {s,thigh,shin,foot,arm,fore,hand} of limbs){
 thigh.rotation.set(bike?-1.04:-1.39,s*(bike?.31:.055),0,'YXZ')
 shin.rotation.x=bike?1.91:.91;foot.rotation.x=-thigh.rotation.x-shin.rotation.x
 arm.rotation.set(kind==='Alya'?-.39:-.71,0,-s*(kind==='Alya'?.23:bike?.4:.61))
 fore.rotation.set(-.94+s*turn*.12,0,-s*.08);hand.rotation.set(.31,0,0)
 if(tee){arm.rotation.set(bike?-1.09:-.81,0,-s*1.34);fore.rotation.set(0,-s*(bike?.37:.79),0);hand.rotation.set(0,s*.23,0)}
 }
 }
 function walk(t,k,run=false){
 closeHand(.06)
 let phase=t*2*Math.PI
 root.position.y=.9+.034*k*Math.abs(Math.sin(phase))
 root.rotation.y=.115*k*Math.cos(phase);spine.rotation.set(.06*k,-root.rotation.y*1.55,.04*k*Math.sin(phase))
 head.rotation.set(-.04*k,0,0)
 for(let {s,thigh,shin,foot,arm,fore,hand} of limbs){
 hand.rotation.set(0,0,0)
 let q=Math.sin(phase)*s
 thigh.rotation.set(-q*(run?.79:.49)*k-.09*k,0,-s*.012)
 shin.rotation.x=(.11+(run?1.05:.68)*Math.max(0,-Math.cos(phase)*s))*k
 foot.rotation.x=-thigh.rotation.x-shin.rotation.x+.1*q*k
 arm.rotation.set(q*(run?.63:.39)*k,0,-s*(kind==='Alya'?.155:.5))
 fore.rotation.set(-.18-(run?.86:.19)*k,0,-s*.09)
 if(tee){arm.rotation.z=-s*1.35;fore.rotation.set(0,-s*(.17+(run?.94:.19)*k),0)}
 }
 if(contacts.length){
 // Measure the actual skinned sole relative to the character root, including on the scaled ice map.
 group.updateWorldMatrix(true,false);group.updateMatrixWorld(true)
 const inverse=group.matrixWorld.clone().invert()
 let floor=Infinity
 for(const [mesh,index] of contacts){
 mesh.getVertexPosition(index,v).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse)
 floor=Math.min(floor,v.y)
 }
 root.position.y-=T.MathUtils.clamp(floor,-.12,.19)
 }
 }
 function leap(h,v){
  let w=sm(h,0,.52)
  spine.rotation.x=.23*w
  for(const {s,thigh,shin,foot,arm} of limbs){
   thigh.rotation.x=-w*(s>0?.96:.42);shin.rotation.x=w*(s>0?1.24:.92);foot.rotation.x=.14*w
   arm.rotation.x=w*(s*.69-.2);arm.rotation.z+=s*w*.48
  }
 }
 // Two-bone inverse kinematics. Targets are in the character's local frame.
 function reach({s,arm,fore,hand},target,dirPalm){
   target.sub(root.position).sub(spine.position).applyQuaternion(spine.quaternion.clone().invert()).sub(arm.position)
   const l=fore.position.length(),r=hand.position.length(),d=T.MathUtils.clamp(target.length(),Math.abs(l-r)+.001,l+r-.001)
   const dir=target.normalize(),hinge=new V(s*.51,-1,-.18)
   hinge.addScaledVector(dir,-hinge.dot(dir)).normalize()
   const along=(l*l-r*r+d*d)/(2*d)
   const elbow=dir.clone().multiplyScalar(along).addScaledVector(hinge,Math.sqrt(Math.max(0,l*l-along*along)))
   arm.quaternion.setFromUnitVectors(fore.position.clone().normalize(),elbow.clone().normalize())
   const lower=dir.multiplyScalar(d).sub(elbow).applyQuaternion(arm.quaternion.clone().invert())
   fore.quaternion.setFromUnitVectors(hand.position.clone().normalize(),lower.normalize())
   dirPalm.normalize().applyQuaternion(spine.quaternion.clone().multiply(arm.quaternion).multiply(fore.quaternion).invert())
   hand.quaternion.setFromUnitVectors(hand.position.clone().normalize(),dirPalm)
 }
 function mount(t,bank,progress){
  sit(0);closeHand(1.03);const grip=sm(progress,0,.42),swing=sm(progress,.22,.88)
  spine.rotation.set(.64+.06*Math.sin(3*t)+.32*(1-progress),0,-.26*bank)
  head.rotation.set(-.51,-bank*.28,.12*bank)
  for(const l of limbs){
   let {s,thigh,shin,foot}=l
   thigh.rotation.set(-.99,s*(.91+.45*(1-swing)),(s===1?.96:0)*Math.sin(swing*Math.PI),'YXZ')
   shin.rotation.x=1.69;foot.rotation.x=-.33
   reach(l,new V(.23*s,.93+.16*(1-grip),.61),new V(-s*.3,-.66,.75))
  }
 }
 function activity(mode,t,keys){
  if(mode==='snack'){
   walk(0,0)
   const f=sm(t,.17,1.32)
   head.rotation.x=.21-.14*f;closeHand(.84)
   reach(limbs[1],new V(.29-.24*f,1.12+.393*f,.33-.14*f),new V(-.4,.6*f,.8-1.3*f))
   return
  }
  if(mode==='sleep'){
   walk(0,0)
   const sit=sm(t,0,.93),lie=sm(t,1.16,2.8)
   spine.rotation.x=.34*Math.sin(sit*Math.PI)+.14*(sit-lie)-.022*lie+.014*Math.sin(1.68*t)
   head.rotation.y=.32*lie;head.rotation.x=.23*(sit-lie)
   for(let {s,arm,fore,thigh,shin} of limbs){
    arm.rotation.x=-.62*(sit-lie);fore.rotation.x=-.09-.21*(sit-lie)
    thigh.rotation.x=-1.46*(sit-lie)-(s>0?.16:0)*lie
    shin.rotation.x=1.46*(sit-lie)+(s>0?.29:0)*lie
   }
   return
  }
  sit(1)
  const eating=mode==='eat',cycle=t%4.1,lift=sm(cycle,.65,1.78)*(1-sm(cycle,2.42,3.68))
  closeHand(eating?.96*sm(cycle,.74,.95)*(1-sm(cycle,2.36,2.6)):.08)
  spine.rotation.x=eating?.25-.17*lift:.13
  head.rotation.x=eating?.31-.2*lift:.12+.035*Math.sin(3*t)
  head.rotation.y=eating?0:.14+(keys.KeyA?.08:keys.KeyD?-.08:0)
  for(let l of limbs){
   let {s,shin,foot,thigh}=l
   shin.rotation.x=1.46;foot.rotation.x=-thigh.rotation.x-shin.rotation.x
   const f=eating&&s===1?lift:0
   const target=eating?new V(s*(s===1?.055-.01*f:.225),1.3+.217*f,.314-.082*f):new V(s>0?.097:-.165,1.247+.012*Math.sin(17*t+s),.376+.016*Math.sin(9*t+s))
   reach(l,target,eating?new V(-s*(.13+.49*f),-.25+.74*f,1-1.38*f):new V(-s*.12,-.28,1))
  }
  if(mode==='pc'||mode==='eat'){
   let down=sm(t,0,.82)
   for(let {thigh,shin,arm,fore} of limbs){
    thigh.rotation.x*=down;shin.rotation.x*=down
    if(down<1){arm.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(0,0,-Math.sign(arm.position.x)*(tee?1.36:.45))),1-down);fore.quaternion.slerp(new T.Quaternion(),1-down)}
   }
  }
 }
 function palm(target){
  const joint=limbs[1].hand
  target.copy(joint.position).normalize().multiplyScalar(.059)
  if(grasp)target.addScaledVector(limbs[1].inside,.021)
  return joint.localToWorld(target)
 }
 return {group,sit,walk,activity,palm,mount,leap,wrist:limbs[1].hand,dispose(){skeleton.dispose();group.traverse(o=>o.geometry?.dispose())}}
}


