import * as T from 'three'

// Use the tyre centre as the axle for all the rim parts, in vehicle space.
export function wheelDrive(pivot,id){
 const tyre=[/tire_[fr]_01/i,/^tyre_.*tiretread/i,/^S_Tire/i,/^DualThreat/i,/TYRE_mm_tyre/i,/^(Speed_car000|Cube044)$/][id]
 const detail=[/wheel_[fr]_01/i,/^(rim|tyre)_/i,/^S_Hub__Rim/i,/^Flare__/i,/WHEEL_mm_wheel/i,null][id]
 const axles=[],parts=[]
 pivot.updateMatrixWorld(true)
 pivot.traverse(o=>{
  if(!o.isMesh||!(tyre.test(o.name)||detail?.test(o.name)))return
  const box=new T.Box3().setFromObject(o,true),p=box.getCenter(new T.Vector3())
  if(tyre.test(o.name)){
   const r=(box.max.y-box.min.y)/2
   if(r>.2&&r<.85&&!axles.some(a=>a.position.distanceTo(p)<.15)){
    const g=new T.Group();g.position.copy(p);g.userData.r=r;axles.push(g)
   }
  }
  parts.push([o,p])
 })
 pivot.add(...(axles.length?axles:[new T.Group()]))
 for(const [o,p] of parts){
  let best,dist=.61
  for(const axle of axles){let d=axle.position.distanceTo(p);if(d<dist){dist=d;best=axle}}
  if(best)best.attach(o)
 }
 return distance=>{for(const axle of axles)axle.rotation.x-=distance/axle.userData.r}
}
