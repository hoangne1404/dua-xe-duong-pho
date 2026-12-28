// Spatial hash of the same oriented footprints used for the instanced skyline.
export function airspace(city){
 let bins=null
 return (x,z,r)=>{
  if(!bins){
   bins=new Map()
   for(const b of city.buildings()){
    b.c=Math.cos(b.angle);b.s=Math.sin(b.angle)
    const reach=Math.hypot(b.w,b.d)*.5+16
    for(let i=Math.floor((b.x-reach)/100);i<=Math.floor((b.x+reach)/100);i++)
     for(let j=Math.floor((b.z-reach)/100);j<=Math.floor((b.z+reach)/100);j++){
      const k=i*1024+j
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(b)
     }
   }
  }
  let high=0
  const list=bins.get(Math.floor(x/100)*1024+Math.floor(z/100))
  if(list)for(const b of list){
   const dx=x-b.x,dz=z-b.z
   if(Math.abs(dx*b.c-dz*b.s)<b.w*.5+r&&Math.abs(dx*b.s+dz*b.c)<b.d*.5+r)high=Math.max(high,b.bottom+b.h)
  }
  return high
 }
}
