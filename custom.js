import {fitRig} from './rig.js'
import {clone} from './SkeletonUtils.js'
import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
export async function customDriver(name,car,folder=""){
 const m=new T.LoadingManager()
 m.setURLModifier(url=>{if(!/^(blob:|data:)/.test(url))throw Error('Embedded GLB required');return url})
 const res=await fetch('/characters/'+folder+encodeURIComponent(name))
 if(!res.ok)throw Error('GLB missing')
 const {scene:g}=await new GLTFLoader(m).parseAsync(await res.arrayBuffer(),'')
 const group=new T.Group(),box=new T.Box3().setFromObject(g),size=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3())
 if(!size.y)throw Error('Empty mesh')
 let preview=new T.Group(),standing=clone(g)
 preview.add(standing);standing.scale.multiplyScalar(1.75/size.y)
 standing.position.sub(new T.Vector3(mid.x,box.min.y,mid.z).multiplyScalar(1.75/size.y))
 group.add(preview)
 let bones={}
 g.traverse(o=>{if(o.isBone)bones[o.name.toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^.*?(mixamorig[0-9]*|bip0*1|jbip)/,'').replace(/00[1-9]$/,'')]=o})
 let hip=bones.hips||bones.pelvis
 const makeWalker=(flip=false)=>{
 // Build the walking skeleton in model space, independent of the garage turntable.
 const rest=new T.Group()
 rest.add(clone(standing))
 return fitRig(rest,'Walker',flip)
 }
 const native=hip&&['left','right'].every(side=>['upleg','leg','foot','arm','forearm','hand'].every((name,j)=>{
 let n=['thigh','calf','foot','upperarm','forearm','hand'][j]
 return bones[side+name]||bones[side[0]+n]||bones[n+side[0]]
 }))
 const seatPos=[[0,.87,.055],[-.38,.365,.48],[-.38,.416,.55],[-.302,.827,.194],[-.244,.308,.35],[0,.59,.1]][car]
 if(!native){
 const fit=fitRig(g)
 fit.group.rotation.y=Math.PI;fit.group.position.y=-.9;fit.sit(car)
 group.add(fit.group)
 return {group,wrist:fit.wrist,makeWalker,pose(drive,angle){preview.visible=!drive;fit.group.visible=drive
 if(drive)group.position.set(...seatPos)
 else {group.rotation.set(0,0,0);group.position.set(car===0?1.18:car===5?2.29:1.95,0,.32);preview.rotation.y=2.65+angle}
 },animate(turn){fit.sit(car,turn)},dispose(){fit.dispose();g.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material)){for(let v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose()}}})}}
 }
 g.rotation.y=Math.PI
 let human=!!hip||size.y>size.x*.9&&size.y>size.z*1.06,scale=(human?1.72:1.13)/size.y;g.scale.multiplyScalar(scale)
 g.updateMatrixWorld(true)
 let anchor=hip?hip.getWorldPosition(new T.Vector3()):new T.Vector3(mid.x,box.min.y+size.y*(human?.53:.33),mid.z).multiplyScalar(scale).applyAxisAngle(new T.Vector3(0,1,0),Math.PI)
 g.position.sub(anchor);group.add(g)
 function aim(b,end,x,y,z){
 if(!b||!end)return
 group.updateMatrixWorld(true)
 let dir=end.getWorldPosition(new T.Vector3()).sub(b.getWorldPosition(new T.Vector3())).normalize(),q=b.parent.getWorldQuaternion(new T.Quaternion())
 b.quaternion.premultiply(q.clone().invert().multiply(new T.Quaternion().setFromUnitVectors(dir,new T.Vector3(x,y,z).normalize())).multiply(q))
 }
 for(let side of ['left','right']){
 let k=side==='left'?-1:1
 let joint=(a,b)=>bones[side+a]||bones[side[0]+b]||bones[b+side[0]]
 let thigh=joint('upleg','thigh'),shin=joint('leg','calf'),arm=joint('arm','upperarm'),fore=joint('forearm','forearm')
 aim(thigh,shin,car?k*.1:k*.33,car?-.13:-.54,-1)
 aim(shin,joint('foot','foot'),0,-1,car?-.58:.72)
 aim(arm,fore,.17*k,-.8,-.7);aim(fore,joint('hand','hand'),-.2*k,.15,-1)
 }
 group.position.set(...[[0,.87,.055],[-.38,.365,.48],[-.38,.416,.55],[-.302,.827,.194],[-.244,.308,.35],[0,.59,.1]][car])
 const head=bones.head,rest=head?.quaternion.clone()
 const seat=group.position.clone()
 return {group,wrist:bones.righthand||bones.rhand||bones.handr,makeWalker,pose(drive,angle){
 preview.visible=!drive;g.visible=drive
 if(drive)group.position.copy(seat)
 else {group.rotation.set(0,0,0);group.position.set(car===0?1.18:car===5?2.29:1.95,0,.32);preview.rotation.y=2.65+angle}
 },animate(turn){if(head){head.quaternion.copy(rest);head.rotateY(turn*.2)}},dispose(){group.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(let mat of [].concat(o.material)){for(let t of Object.values(mat))if(t?.isTexture)t.dispose();mat.dispose()}}})}}
}
