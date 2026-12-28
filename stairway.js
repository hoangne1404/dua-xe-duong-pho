import * as T from 'three'
import {batchStatic} from './interiors.js'

export const upstairs=new T.Vector3(2.1,3.24,-.5)
const bottom=-1.12,top=.66,step=.27,edge=4.2,landing=edge+step*9
const door=i=>new T.Vector3(i?1.52:3.48,1.56,i?top-upstairs.z:bottom)
export function hall(building){
 const root=new T.Group(),wood=new T.MeshStandardMaterial({color:0x865535}),stone=new T.MeshStandardMaterial({color:0xc4b39d})
 const brass=new T.MeshStandardMaterial({color:0xb99164,metalness:.64}),iron=new T.MeshStandardMaterial({color:0x272331})
 const lamp=new T.MeshBasicMaterial({color:0xffe4b2})
 building.add(root)
 const add=(x,y,z,w,h,d,m,r=0)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.z=r;root.add(o)
 }
 for(const dir of [1,-1]){
  const z=dir===1?bottom:top
  for(let j=0;j<9;j++){
   const x=edge+(j+.5)*step,h=.18*(dir===1?j+1:17-j)
   add(x,h-.115,z,.28,.21,1.68,wood)
   add(x,h-.025,z,.294,.05,1.71,wood)
   add(x-.128*dir,h-.058,z,.025,.012,1.53,lamp)
   add(x,h+.43,z+dir*.79,.032,1,.032,iron)
  }
  add((landing+edge)/2,(dir===1?1:2.44)+.82,z+dir*.79,2.95,.073,.072,brass,dir*.588)
  add(4.13,dir===1?-.05:3.19,z,.46,.1,1.62,wood)
  add(4.16,(dir===1?0:3.24)+2.37,z,.23,.11,1.74,wood)
  for(let s of [-1,1])add(4.16,(dir===1?0:3.24)+1.19,z+s*.79,.23,2.38,.089,wood)
 }
 add(7.34,1.55,-.23,1.44,.14,3.5,wood)
 add(8.09,3.09,-.23,.13,6.4,3.68,stone)
 for(let j=0;j<26;j++)add(8,3.1,-1.89+j*.132,.054,6.2,.049,wood)
 for(let z of [-2,1.54])add(6.1,3.1,z,4.12,6.32,.12,stone)
 add(6.1,6.24,-.23,4.16,.14,3.63,stone)
 add(6.1,6.15,-.23,3.28,.045,.056,lamp)
 add(5.41,1.21,-.23,2.45,2.42,.103,iron)
 batchStatic(root)
 const light=new T.PointLight(0xffd5a4,11,5.6);light.position.set(6.94,4.35,-.32);root.add(light)
 return root
}
// Route the approach over the same collision grid as a manual walk.
export function routeToHall(room,loc){
 const goal=door(room.i),points=[],seen=new Set(),queue=[{p:loc.clone(),prev:null}]
 for(let i=0;i<queue.length&&i<2600;i++){
  let n=queue[i]
  if(n.p.distanceTo(goal)<.31){
   while(n){points.unshift(n.p);n=n.prev}
   break
  }
  for(const [x,z] of [[.16,0],[-.16,0],[0,.16],[0,-.16]]){
   const p=n.p.clone();p.x+=x;p.z+=z
   const key=Math.round(p.x/.16)+'/'+Math.round(p.z/.16)
   if(seen.has(key)||Math.abs(p.x)>(room.i?1.87:3.82)||p.z>2.28||p.z< -2.3)continue
   seen.add(key)
   if(room.open(p.x,p.z,.12))queue.push({p,prev:n})
  }
 }
 if(!points.length)points.push(loc.clone())
 points.push(goal)
 if(room.i)points.forEach(p=>p.add(upstairs))
 let stairs=[new T.Vector3(edge,1.56,bottom)]
 for(let j=1;j<=9;j++)stairs.push(new T.Vector3(edge+j*step,1.56+j*.18,bottom))
 stairs.push(new T.Vector3(7.21,3.18,-.82),new T.Vector3(7.21,3.18,.35))
 for(let j=9;j>=0;j--)stairs.push(new T.Vector3(edge+j*step,1.56+(18-j)*.18,top))
 const end=door(1-room.i)
 if(!room.i)end.add(upstairs)
 points.push(...(room.i?stairs.reverse():stairs),end)
 const path=new T.CurvePath()
 for(let i=1;i<points.length;i++)if(points[i-1].distanceTo(points[i])>.001)path.add(new T.LineCurve3(points[i-1],points[i]))
 const length=path.getLength()
 return {dest:1-room.i,t:0,end:door(1-room.i),advance(dt,camera,keys){
  const dir=keys.KeyS?-1:1
  this.t=T.MathUtils.clamp(this.t+dt*dir*(keys.KeyW?3.4:2.04)/length,0,1)
  const p=path.getPoint(this.t),look=path.getPoint(Math.min(1,this.t+.59/length))
  if(this.t===1)look.x-=.5
  p.y+=.027*Math.sin(this.t*length*11)
  camera.position.copy(p);camera.lookAt(look.x,p.y-.19+(look.y-p.y)*.62,look.z)
  return this.t===1||this.t===0&&dir<0
 }}
}

