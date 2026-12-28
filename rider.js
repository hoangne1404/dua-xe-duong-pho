import {unpack} from './companion.js'
let distanceData
// Keep the complete source and skin. Only switch the element list while moving
// under a heavy load. The close camera, showroom and highest preset retain it all.
function distanceMode(group){
 let alive=true,sets=[]
 ;(distanceData??=unpack('rider-distance')).then(buf=>{
  if(!alive)return
  const view=new DataView(buf);let cursor=0
  group.traverse(o=>{
   if(!o.isSkinnedMesh||cursor+8>buf.byteLength)return
   const n=view.getUint32(cursor,true),m=view.getUint32(cursor+4,true)
   if(o.geometry.index?.count!==n||cursor+8+2*m>buf.byteLength)return
   const full=o.geometry,low=new T.BufferGeometry()
   for(const key in full.attributes)low.setAttribute(key,full.attributes[key])
   low.setIndex(new T.BufferAttribute(new Uint16Array(buf,cursor+8,m),1))
   sets.push({o,full,low});cursor+=8+2*m
  })
 }).catch(console.warn)
 return use=>{
  if(use===null)alive=false
  for(const {o,full,low} of sets){o.geometry=use?low:full;if(use===null)low.dispose()}
 }
}
import {fitRig} from './rig.js'
import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
import {OBJLoader} from './OBJLoader.js'
const cache=[],load=new T.TextureLoader()
async function source(i){
 if(!i)return (await new GLTFLoader().loadAsync('android18.glb')).scene
 let g=await new OBJLoader().loadAsync('B.obj'),map=await load.loadAsync('B.png')
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 g.traverse(o=>{if(o.isMesh)o.material=new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.36})});return g
}
function sourceFor(i){
 const key=i|| (document.getElementById('quality').selectedIndex===3?'full':'balanced')
 return cache[key]??=source(i).catch(error=>{delete cache[key];throw error})
}
export function warmDriver(){sourceFor(0).catch(()=>{})}
export async function driver(i,c){
 const bike=!c,g=(await sourceFor(i)).clone(),root=new T.Group(),smooth=T.MathUtils.smoothstep
 root.position.set(...[[0,.872,.055],[-.38,.365,.48],[-.38,.416,.55],[-.302,.827,.194],[-.244,.308,.35],[0,.59,.1]][c])
 if(!i){
  const rig=fitRig(g,'Android'),detail=g.userData.compact?undefined:distanceMode(rig.group)
  const place=()=>{rig.group.position.set(0,-.9,0);rig.group.rotation.set(0,Math.PI,0);rig.group.scale.setScalar(1);root.add(rig.group)}
  place()
  return {group:root,detail,wrist:rig.wrist,makeWalker(){
   rig.group.removeFromParent();rig.group.position.set(0,0,0);rig.group.rotation.set(0,0,0)
   return {...rig,dispose:place}
  },animate(turn){if(rig.group.parent===root)rig.sit(c,turn)},dispose(){detail?.(null);rig.dispose()}}
 }
 if(c===4)g.scale.setScalar(.92)
 if(c===5)g.scale.setScalar(.94)
 root.add(g)
 if(bike){
 const steel=new T.MeshStandardMaterial({color:0x87929e,metalness:.83,roughness:.32}),rubber=new T.MeshStandardMaterial({color:0x161d29,roughness:.73})
 for(let side of [-1,1]){
 let a=new T.Vector3(.23*side,0,-.428),b=new T.Vector3(.28*side,.163,-.46)
 let rod=new T.Mesh(new T.CylinderGeometry(.016,.022,a.distanceTo(b),16),steel)
 rod.position.lerpVectors(a,b,.5);rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());root.add(rod)
 let grip=new T.Mesh(new T.CylinderGeometry(.018,.018,.165,20),rubber)
 grip.rotation.z=Math.PI/2;grip.position.copy(b);root.add(grip)
 let glove=new T.Mesh(new T.SphereGeometry(1,20,14),rubber)
 glove.position.copy(b);glove.position.y+=.019;glove.scale.set(.056,.04,.057);root.add(glove)
 for(let k=0;k<4;k++){
 let finger=new T.Mesh(new T.CapsuleGeometry(.011,.033,5,8),rubber)
 finger.position.set(b.x+.022*(k-1.5),b.y+.004,b.z-.035);finger.rotation.x=-.23;root.add(finger)
 }
 }
 }
 g.traverse(o=>{
 if(!o.isMesh)return
 o.quaternion.identity();let a=o.geometry=o.geometry.clone(),p=a.attributes.position,mask=[],look=new Float32Array(p.count*3),lean=new Float32Array(p.count*3)
 for(let j=0;j<p.count;j++){
 let u=p.getX(j),v=p.getY(j),w=p.getZ(j),x,y,z
 if(i){
 x=w*.009;y=(v-94)*.009;z=-u*.009
 let sleeve=smooth(Math.abs(w),19,31)*smooth(v,71,84)
 let d=Math.max(0,-y),f=Math.min(1,d/.43),a=smooth(Math.abs(x),.15,.46)*smooth(v,72,84)
 let knee=Math.max(0,d-.43)
 z+=(-Math.min(d,.43)*(bike?.79:1)+knee*(bike?.76:-.58))*(1-sleeve)-a*(bike?.458:.50)
 x*=1+f*(bike?.06:-.53)*(1-sleeve)-a*(bike?.42:.67)
 y+=(d-d*(bike?.44:.13)-knee*(bike?.48:.62))*(1-sleeve)+a*(bike?.24:.465)
 }else{
 let h=-w,t=v+.09
 x=-u*1.29;y=(h-.092)*1.29;z=-t*1.29
 let ax=Math.abs(u),dir=Math.sign(x)
 let limit=.17+.047*(1-smooth(h,.045,.175))
 let arm=smooth(ax-v*.5,limit-.006,limit+.005)*(1-smooth(h,.33,.458))
 let wrist=smooth(.14-h,.01,.094),reach=(.42-h)*1.23+Math.max(0,ax-.19)*.64
 let targetX=dir*((ax-.15)*1.1+.208+(bike?.04:-.05)*smooth(reach,0,.45)-wrist*Math.max(0,ax-.18)*.79)
 let targetY=.418-.17*smooth(reach,0,.25)+-.026*smooth(reach,.26,.5)-(v+.157)*1.21+(bike?0:.14*smooth(reach,.2,.49))
 let targetZ=.038-reach*(bike?.86:.98)
 x+=(targetX-x)*arm;y+=(targetY-y)*arm;z+=(targetZ-z)*arm
 let leg=smooth(t,.09,.26),bend=Math.max(0,t-.36),thick=(h-.075)
 x*=1-leg*(bike?.37:.64)
 y+=leg*((bike?-.44:-.065)*Math.min(t,.36)-bend*(bike?1.14:.89)-thick*smooth(bend,0,.12))
 z+=bend*(bike?2.12:.65)+thick*smooth(bend,0,.12)
 }
 let h=Math.max(y,0)
 if(bike){z-=Math.min(h,.56)*.59;y-=Math.min(h,.56)*.17}
 let side=Math.sign(x),reach=bike?.46:[0,.45,.42,.38,.405,.42][c]
 let grip=bike?.28:c===4?.128:.164,high=bike?.187:[0,.45,.402,.405,.36,.42][c]
 let weight=i?smooth(Math.abs(w),34,51)*smooth(v,74,85):smooth(Math.abs(u),.18,.26)*smooth(-v,.102,.151)*(1-smooth(-w,.065,.164))
 if(weight>0){x+=(side*grip-x)*weight*.84;y+=(high-y)*weight*.82;z+=(-reach-z)*weight*.86}
 let neck=smooth(h,.48,.622)*(1-weight),spine=smooth(h,.09,.54)*(1-weight)
 look[j*3]=neck*(z+(bike?.32:0))*.26;look[j*3+2]=-neck*x*.26
 lean[j*3+1]=-spine*.023;lean[j*3+2]=-spine*.047
 p.setXYZ(j,x,y,z);mask.push(h)
 }
 a.morphTargetsRelative=true
 a.morphAttributes.position=[new T.BufferAttribute(look,3),new T.BufferAttribute(lean,3)]
 o.updateMorphTargets()
 if(!i){
 if(a.index.count!==1425744)throw Error('Alya mesh')
 a.computeVertexNormals()
 }
 a.computeBoundingSphere();o.material=o.material.clone()
 })
 return {group:root,makeWalker:async()=>fitRig(await cache[i],i?'Amy':'Alya'),animate(turn,brake,time){
 g.traverse(o=>{if(o.isMesh){o.morphTargetInfluences[0]=turn+.045*Math.sin(time*1.32);o.morphTargetInfluences[1]=Math.min(1,brake*3)+.05*Math.sin(time*2.3)}})
 },dispose(){root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}}
}


