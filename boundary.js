import * as T from 'three'
export const fenceLine=4197

// Keep a small braking margin when the accelerator is held against a fence.
// Test only the outward component so that reverse and parallel motion work.
export function touchesFence(x,z,yaw,speed,dt,length,radius){
 const reach=Math.max(.1,length-radius)
 const dir=Math.sign(speed),lead=Math.max(.38,Math.abs(speed)*dt)
 const a=-Math.sin(yaw)*dir,b=-Math.cos(yaw)*dir,limit=fenceLine-.24-radius
 return (a*x>0&&Math.abs(x)+Math.abs(a)*(reach+lead)>limit)||
        (b*z>0&&Math.abs(z)+Math.abs(b)*(reach+lead)>limit)
}

// Index trunks independently of camera culling and billboard level.
export function groveIndex(){
 const cells=new Map(),key=(i,j)=>i*2048+j
 function add(x,z,r){
  const id=key(Math.floor(x/8),Math.floor(z/8))
  let list=cells.get(id)
  if(!list)cells.set(id,list=[])
  list.push(x,z,r)
 }
 function hit(x,z,r){
  const d=r+.8
  for(let i=Math.floor((x-d)/8);i<=Math.floor((x+d)/8);i++)
   for(let j=Math.floor((z-d)/8);j<=Math.floor((z+d)/8);j++){
    const a=cells.get(key(i,j))
    if(a)for(let k=0;k<a.length;k+=3)if((x-a[k])**2+(z-a[k+1])**2<(a[k+2]+r)**2)return true
   }
  return false
 }
 return {add,hit}
}

// A 150 m block has two rows of trees and light poles in each direction.
export function curbTree(x,z,r){
 const u=x-150*Math.floor(x/150),v=z-150*Math.floor(z/150)
 const along=t=>Math.round((t-22)/15.2)
 for(const side of [15,135]){
  const a=along(u),b=along(v)
  if(a>=0&&a<8&&(u-22-15.2*a)**2+(v-side)**2<(r+(a%4?.41:.11))**2)return true
  if(b>=0&&b<8&&(v-22-15.2*b)**2+(u-side)**2<(r+(b%4?.41:.11))**2)return true
 }
 return false
}

// Repeated open metalwork, concrete foot and reflective bands. Only the nearby
// lengths of fence need GPU instances, even with the camera outside the rim.
export function perimeter(scene){
 const root=new T.Group();scene.add(root)
 const g=new T.BoxGeometry(),m=new T.Matrix4()
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#27383f'
 for(let i=0;i<512;i+=13)ctx.fillRect(i,0,3,128)
 for(const v of [0,17,104,122])ctx.fillRect(0,v,512,5)
 for(let i=0;i<512;i+=128){ctx.fillRect(i,0,7,128);ctx.fillStyle='#fca539';ctx.fillRect(i,37,7,19);ctx.fillStyle='#27383f'}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const rail=new T.MeshStandardMaterial({map:tex,alphaTest:.26,side:T.DoubleSide,roughness:.67})
 const plinth=new T.MeshStandardMaterial({color:0x85898b})
 const steel=new T.MeshStandardMaterial({color:0x303e48,metalness:.36})
 const gold=new T.MeshBasicMaterial({color:0xffb932})
 const mesh=(geo,mat)=>{const o=new T.InstancedMesh(geo,mat,900);o.frustumCulled=false;root.add(o);return o}
 const wall=mesh(g,plinth),grill=mesh(new T.PlaneGeometry(),rail),post=mesh(g,steel),stripe=mesh(g,gold)
 const list=[wall,grill,post,stripe],scale=new T.Vector3()
 let zone
 return (cam,range)=>{
  const {x,z}=cam.position,r=range+80
  root.visible=Math.max(Math.abs(x),Math.abs(z))>fenceLine-r
  if(!root.visible)return
  const k=Math.floor(x/40)+'/'+Math.floor(z/40)+'/'+range
  if(zone===k)return
  zone=k
  for(const o of list)o.count=0
  const n=840,len=fenceLine*2/n
  for(const axis of [0,1])for(const side of [-1,1]){
   const edge=side*fenceLine,pos=axis?z:x
   if(Math.abs((axis?x:z)-edge)>r+40)continue
   function put(o,t,y,w,h,d){
    m.makeRotationY(axis?Math.PI/2:0).scale(scale.set(w,h,d))
    m.setPosition(axis?edge:t,y,axis?t:edge)
    o.setMatrixAt(o.count++,m)
   }
   const lo=Math.max(0,Math.floor((pos-r+fenceLine)/len)),hi=Math.min(n,Math.ceil((pos+r+fenceLine)/len))
   for(let i=lo;i<hi;i++){
    const t=-fenceLine+i*len
    put(wall,t+len/2,.38,len+.02,.85,.46)
    put(grill,t+len/2,1.86,len,2.22,1)
    put(post,t,1.86,.24,2.48,.32)
    put(stripe,t,1.58,.25,.29,.34)
   }
  }
  for(const o of list){o.instanceMatrix.clearUpdateRanges();if(o.count){o.instanceMatrix.addUpdateRange(0,o.count*16);o.instanceMatrix.needsUpdate=true}}
 }
}
