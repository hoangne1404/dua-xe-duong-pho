import {seatedRange} from './crowd.js'
import * as T from 'three'
import {phone} from './touch.js'

// A spectator is only a few dozen pixels high. Keep the two cheering poses
// and the source material, but avoid submitting millions of hidden faces.
function compactFan(geo){
 const pos=geo.attributes.position,old=geo.index?.array
 if(pos.count<90)return
 const inv=phone?21:32,groups=new Map(),ids=new Uint32Array(pos.count),triangles=[],seen=new Set()
 for(let i=0;i<pos.count;i++){
  const key=Math.round(pos.getX(i)*inv)+Math.round(pos.getY(i)*inv)*512+Math.round(pos.getZ(i)*inv)*262144
  if(!groups.has(key))groups.set(key,i)
  ids[i]=groups.get(key)
 }
 const n=old?old.length:pos.count
 for(let i=0;i<n;i+=3){
  const a=ids[old?old[i]:i],b=ids[old?old[i+1]:i+1],c=ids[old?old[i+2]:i+2]
  if(a===b||b===c||a===c)continue
  const t=a+b*131072+c*17179869184
  if(!seen.has(t)){triangles.push(a,b,c);seen.add(t)}
 }
 if(triangles.length>=12&&triangles.length<n*.77)geo.setIndex(triangles)
}

import {clone} from './SkeletonUtils.js'

// Freeze the same walking skeleton into a driving pose, or bake two phases of
// a cheer. A grandstand then needs one instanced draw per material.
export function seatedModel(source,restAngle,fan){
 const actor=clone(source),result=new T.Group(),get=name=>actor.getObjectByName(name)
 get('Pelvis').position.y=.52
 get('Spine').rotation.x=fan?.063:.106
 get('Head').rotation.x=fan?-.13:-.08
 function sit(high){
  for(let s of [-1,1]){
   get('Thigh'+s).rotation.set(-1.47,s*.095,0,'YXZ')
   get('Shin'+s).rotation.x=fan?1.47:1.11
   get('Foot'+s).rotation.x=fan?0:.36
   get('Arm'+s).rotation.set(fan?(high?-2.24:-1.48):-.74,0,-s*(restAngle-(fan?.27:.07)))
   const elbow=get('Elbow'+s),a=fan?(high?.76:1.24):.85
   elbow.rotation.set(-Math.cos(restAngle)*a,-s*Math.sin(restAngle)*a,0)
  }
  actor.updateMatrixWorld(true)
 }
 const v=new T.Vector3()
 function snapshot(mesh){
  const p=mesh.geometry.attributes.position.clone()
  for(let i=0;i<p.count;i++){
   mesh.getVertexPosition(i,v);p.setXYZ(i,v.x,v.y,v.z)
  }
  return p
 }
 const meshes=actor.children.filter(o=>o.isSkinnedMesh)
 sit(false)
 for(const o of meshes){
  const g=o.geometry.clone()
  g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight')
  g.setAttribute('position',snapshot(o));g.computeVertexNormals()
  const m=o.material.clone();m.metalness=0;m.roughness=.78
  result.add(new T.Mesh(g,m))
 }
 if(fan){
  sit(true)
  meshes.forEach((o,i)=>{
   const obj=result.children[i]
   obj.geometry.morphAttributes.position=[snapshot(o)];obj.updateMorphTargets()
  })
 }
 result.children.forEach(o=>{o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere()})
 return result
}

export function grandstand(scene,model,seats,base){
 const group=new T.Group(),batches=[],pose=new T.Object3D(),lift={morphTargetInfluences:[0]}
 model.updateMatrixWorld(true)
 model.traverse(o=>{
  if(!o.isMesh||/Eyelash|Eyeball|Teeth|Tongue/i.test(o.material.name))return
  compactFan(o.geometry)
  const batch=new T.InstancedMesh(o.geometry,o.material,seats.length)
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  batch.frustumCulled=false
  if(o.morphTargetInfluences)batch.setMorphAt(0,lift)
  group.add(batch);batches.push({batch,matrix:o.matrixWorld})
 })
 const fans=seats.map(({p,a,d,j,h},index)=>({
  x:p.x-d*Math.cos(a)+j*Math.sin(a),y:base+h,z:p.z+d*Math.sin(a)+j*Math.cos(a),
  yaw:a+Math.PI/2,phase:index*2.4,rate:3.6+index%7*.32
 }))
 const M=new T.Matrix4(),color=new T.Color()
 for(let i=0;i<fans.length;i++){
  color.set([0xffeee0,0xe4edff,0xf4d2aa,0xc1f4ed,0xffffff][i%5])
  for(const {batch} of batches)batch.setColorAt(i,color)
 }
 let last=-1
 return (x,z,t)=>{
  if(t-last<1/(phone?19:27)&&t>=last)return
  last=t
  let count=0
  for(const f of fans){
   const d=(f.x-x)**2+(f.z-z)**2
   if(d>seatedRange**2)continue
   const beat=Math.sin(t*f.rate+f.phase)
   pose.position.set(f.x,f.y+.032*(beat+1),f.z)
   pose.rotation.set(.047*beat,f.yaw,.063*Math.sin(t*2.7+f.phase),'YXZ')
   pose.updateMatrix()
   lift.morphTargetInfluences[0]=.5+.5*beat
   for(const {batch,matrix} of batches){
    batch.setMatrixAt(count,M.multiplyMatrices(pose.matrix,matrix))
    if(batch.morphTexture)batch.setMorphAt(count,lift)
   }
   count++
  }
  if(!count){group.removeFromParent();return}
  for(const {batch} of batches){
   batch.count=count;batch.instanceMatrix.clearUpdateRanges();batch.instanceMatrix.addUpdateRange(0,count*16);batch.instanceMatrix.needsUpdate=true
   if(batch.morphTexture)batch.morphTexture.needsUpdate=true
  }
  if(!group.parent)scene.add(group)
 }
}
