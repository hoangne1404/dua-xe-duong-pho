import * as T from 'three'

// The front wheels of the supplied Future share an indexed mesh with the
// suspension arms and callipers. Keep those triangles on the chassis.
function separateFuture(pivot){
 const wheel=pivot.getObjectByName('Speed_car000'),g=wheel?.geometry
 if(g?.index?.count!==70368||g.attributes.position.count!==14720)return
 const moving=[],fixed=[]
 for(let i=0;i<70368;i++){
  const j=i%35184
  const still=j<8448||(j>=9600&&j<10224)||(j>=20208&&j<20592)||(j>=25200&&j<25968)
  ;(still?fixed:moving).push(g.index.getX(i))
 }
 function subset(list){
  const h=new T.BufferGeometry(),ids=[...new Set(list)],map=new Map(ids.map((k,i)=>[k,i]))
  for(const [name,a] of Object.entries(g.attributes)){
   const v=new a.array.constructor(ids.length*a.itemSize)
   ids.forEach((k,i)=>v.set(a.array.subarray(k*a.itemSize,(k+1)*a.itemSize),i*a.itemSize))
   h.setAttribute(name,new T.BufferAttribute(v,a.itemSize,a.normalized))
  }
  h.setIndex(list.map(k=>map.get(k)))
  return h
 }
 const bracket=wheel.clone()
 bracket.name='Front suspension'
 bracket.geometry=subset(fixed);wheel.geometry=subset(moving)
 wheel.parent.add(bracket)
}

// Work entirely in the vehicle's unrotated frame. The Future has both tyres on
// each axle in one wide mesh, with the axle parallel to its model's Z axis.
export function wheelDrive(pivot,id){
 if(id===5)separateFuture(pivot)
 const tyre=[/tire_[fr]_01/i,/^tyre_.*tiretread/i,/^S_Tire/i,/^DualThreat/i,/TYRE_mm_tyre/i,/^(Speed_car000|Cube044)$/][id]
 const detail=[/wheel_[fr]_01/i,/^(rim|tyre)_/i,/^S_Hub__Rim/i,/^Flare__/i,/WHEEL_mm_wheel/i,null][id]
 const axles=[],parts=[],basis=new T.Matrix4(),local=new T.Matrix4(),point=new T.Vector3()
 pivot.updateWorldMatrix(true,true)
 basis.copy(pivot.matrixWorld).invert()
 const axis=new T.Vector3(1,0,0).applyQuaternion(pivot.quaternion.clone().invert()).normalize()
 pivot.traverse(o=>{
  if(!o.isMesh||!(tyre.test(o.name)||detail?.test(o.name)))return
  const box=new T.Box3(),attr=o.geometry.attributes.position
  local.multiplyMatrices(basis,o.matrixWorld)
  for(let i=0;i<attr.count;i++)box.expandByPoint(point.fromBufferAttribute(attr,i).applyMatrix4(local))
  const p=box.getCenter(new T.Vector3())
  if(tyre.test(o.name)){
   const r=(box.max.y-box.min.y)/2
   if(r>.2&&r<.85&&!axles.some(a=>a.position.distanceToSquared(p)<.0225)){
    const g=new T.Group()
    g.name='Axle-'+axles.length;g.position.copy(p);g.userData.r=r
    axles.push(g)
   }
  }
  parts.push([o,p,local.clone()])
 })
 for(const a of axles)pivot.add(a)
 for(const [o,p,transform] of parts){
  let best,dist=.61*.61
  for(const axle of axles){const d=axle.position.distanceToSquared(p);if(d<dist){dist=d;best=axle}}
  if(!best)continue
  best.add(o)
  o.matrixAutoUpdate=false
  o.matrix.makeTranslation(-best.position.x,-best.position.y,-best.position.z).multiply(transform)
  o.matrixWorldNeedsUpdate=true
 }
 let travel=0
 return distance=>{
  if(!Number.isFinite(distance)||!distance)return
  travel+=distance
  for(const axle of axles)axle.quaternion.setFromAxisAngle(axis,(-travel/axle.userData.r)%(2*Math.PI))
 }
}
