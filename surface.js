// Distances are in metres. Both the mesh builder and the movement controller
// sample the same deck. The long bank settles to the city asphalt over 14 m.
export const GOLD_START=-55,GOLD_LENGTH=707,GOLD_END=GOLD_START-GOLD_LENGTH
export function goldDeck(z){
 const f=Math.min(1,Math.max(0,(GOLD_START-z)/GOLD_LENGTH))
 return 2.71+24*Math.sin(Math.PI*f)
}
export function bridgeDeck(z,start){
 const d=Math.min(1,Math.max(0,(z-start)/(-100-start)))
 // The western span crosses the island and its pavilion. Keep the grade continuous.
 const q=Math.min(1,Math.max(0,Math.min((-z-180)/425,(z+1350)/520)))
 return 5.5-2.66*d+(start<-2100?19*q*q*(3-2*q):0)
}
export function streetLevel(x,z,curb){
 const base=curb?2.65:2.535
 if(z>=-41)return base
 const waterfront=2.8+.05*(1-Math.min(1,Math.abs(x-138.333)/12,Math.abs(x-2351.667)/12))
 return Math.max(base,2.535+(waterfront-2.535)*Math.min(1,(-41-z)/14))
}

// Each collision map is a top-down projection of solid triangles at body height.
// Circle vs raster cell test avoids over-blocking diagonal passages.
export function obstacleGrid(bytes,x0,z0,scale,width){
 const field=new Uint8Array(bytes),rows=field.length/width
 return (x,z,r)=>{
  x=(x-x0)*scale;z=(z-z0)*scale;r*=scale
  if(x+r<0||z+r<0||x-r>=width||z-r>=rows)return false
  const left=Math.max(0,Math.floor(x-r)),right=Math.min(width-1,Math.floor(x+r))
  const end=Math.min(rows-1,Math.floor(z+r))
  for(let j=Math.max(0,Math.floor(z-r));j<=end;j++){
   const off=j*width,dz=Math.max(0,Math.abs(z-j-.5)-.5)
   for(let i=left;i<=right;i++)if(field[off+i]){
    const dx=Math.max(0,Math.abs(x-i-.5)-.5)
    if(dx*dx+dz*dz<=r*r)return true
   }
  }
  return false
 }
}
