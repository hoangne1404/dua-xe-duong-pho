import * as T from 'three'
import {SPA} from './body.js'
const smooth=T.MathUtils.smoothstep
export function saddle(){
 const frame=new T.Group(),seat=new T.Group()
 frame.add(seat)
 const bronze=new T.MeshStandardMaterial({color:0xd6a052,metalness:.76,roughness:.26})
 const hide=new T.MeshStandardMaterial({color:0x5b281d,roughness:.63})
 const silk=new T.MeshStandardMaterial({color:0x17353b,metalness:.26,roughness:.49})
 function add(geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);seat.add(m);m.position.set(x,y,z);return m
 }
 const cushion=add(new T.SphereGeometry(1,48,22),hide,0,0,0);cushion.scale.set(.94,.22,1.08)
 const lining=add(cushion.geometry,silk,0,-.12,0);lining.scale.set(1.06,.25,1.26)
 for(let s of [-1,1]){
  const strap=add(new T.TorusGeometry(1.5,.072,12,64),hide,0,-1.53,s*.53);strap.scale.x=.9
  for(let t of [-1,1]){
   const line=add(new T.TorusGeometry(1.505,.023,10,64),bronze,0,-1.53,s*.53+t*.062);line.scale.x=.9
  }
  const curve=new T.CatmullRomCurve3([new T.Vector3(s*.59,-.32,.31),new T.Vector3(s*.53,.16,.78),new T.Vector3(s*.46,.41,1.15),new T.Vector3(s*.44,.22,1.42),new T.Vector3(s*.48,-.33,1.54)])
  add(new T.TubeGeometry(curve,32,.065,10,false),bronze,0,0,0)
  for(let i=0;i<7;i++)add(new T.SphereGeometry(.041,10,8),bronze,s*.799,.072,.12*i-.34)
 }
 let rig
 function attach(next){
  if(rig){rig.group.removeFromParent();rig.dispose()}
  rig=next
  if(rig)seat.add(rig.group)
 }
 const axis=row=>new T.Vector3().fromArray(SPA,4*(96*row+10))
 function update(t,bank,progress){
  const X=axis(1).normalize(),Y=axis(2).normalize(),Z=new T.Vector3().crossVectors(X,Y).normalize()
  frame.position.copy(axis(0))
  frame.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z))
  seat.position.y=1.52
  if(!rig)return
  const p=rig.group,k=smooth(progress,.04,.87),arc=Math.sin(k*Math.PI)
  p.scale.setScalar(1.95)
  p.rotation.set(0,1.14*(1-k),.23*arc)
  rig.mount(t,bank,progress)
  p.position.set(-1.48*(1-k),.45-1.58*(1-k)+.78*arc,-.45*(1-k))
  p.position.sub(new T.Vector3(0,.9*1.95,0).applyQuaternion(p.quaternion))
 }
 return {frame,attach,update}
}
