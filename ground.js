import * as T from 'three'

// Rasterise cross-sections of solid scenery once. Elevated spans leave room underneath.
export function winterGround(scene,slide){
 const skyline=slide?new Uint8Array(800*800):null
 const size=slide?4096:512,scale=slide?6:48,half=size/2,grid=new Uint8Array(size*size)
 function line(x,z,u,v){
  let n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-z))*scale)||1
  for(let i=0;i<=n;i++){
   let a=Math.floor(half+scale*(x+(u-x)*i/n)),b=Math.floor(half+scale*(z+(v-z)*i/n))
   if(a>=0&&a<size&&b>=0&&b<size)grid[b*size+a]=1
  }
 }
 const a=new T.Vector3(),b=a.clone(),c=a.clone()
 function triangle(h){
  let l=a,m=b,n=c
  if(l.y>m.y)[l,m]=[m,l]
  if(m.y>n.y)[m,n]=[n,m]
  if(l.y>m.y)[l,m]=[m,l]
  if(h<l.y||h>=n.y)return
  let u=h<m.y?l:m,v=h<m.y?m:n
  const t=(h-l.y)/(n.y-l.y),q=(h-u.y)/(v.y-u.y)
  line(l.x+(n.x-l.x)*t,l.z+(n.z-l.z)*t,u.x+(v.x-u.x)*q,u.z+(v.z-u.z)*q)
 }
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||!o.visible||o.isReflector||o.geometry.type==='PlaneGeometry'||o.name.includes('parapet'))return
  const g=o.geometry,p=g.attributes.position,idx=g.index?.array
  if(!p||p.itemSize!==3)return
  for(let j=0,len=idx?idx.length:p.count;j<len;j+=3){
   a.fromBufferAttribute(p,idx?idx[j]:j).applyMatrix4(o.matrixWorld)
   b.fromBufferAttribute(p,idx?idx[j+1]:j+1).applyMatrix4(o.matrixWorld)
   c.fromBufferAttribute(p,idx?idx[j+2]:j+2).applyMatrix4(o.matrixWorld)
   if(skyline){
    const top=Math.max(a.y,b.y,c.y)
    if(top>24&&top<220){
     const x0=Math.floor(Math.min(a.x,b.x,c.x))+400,x1=Math.floor(Math.max(a.x,b.x,c.x))+400
     const z0=Math.floor(Math.min(a.z,b.z,c.z))+400,z1=Math.floor(Math.max(a.z,b.z,c.z))+400
     if(x1-x0<100&&z1-z0<100&&x0>=0&&x1<800&&z0>=0&&z1<800)
      for(let v=z0;v<=z1;v++)for(let u=x0;u<=x1;u++){
       let k=v*800+u;skyline[k]=Math.max(skyline[k],Math.ceil(top))
      }
    }
   }
   if(Math.min(a.y,b.y,c.y)>(slide?.51:1.46)||Math.max(a.y,b.y,c.y)<.12)continue
   if(!slide){triangle(.76);triangle(1.08);triangle(1.46)}triangle(.12);triangle(.34);triangle(.51)
  }
 })
 if(!slide)return (x,z,r)=>{
  const k=Math.floor(half+scale*z)*size+Math.floor(half+scale*x),d=Math.ceil(r*scale)
  for(let j=-d;j<=d;j++)for(let i=-d;i<=d;i++)if(i*i+j*j<=d*d&&grid[k+j*size+i])return false
  return true
 }
 // The ramp is traversed by the bridge controller, not as flat terrain.
 const end=slide.curve.getPointAt(1),axis=slide.curve.getTangentAt(1);axis.y=0;axis.normalize()
 const dock=end.clone().addScaledVector(axis,7)
 function open(x,z,r=.12){
  if(x*x+z*z>321*321)return false
  let dx=x-end.x,dz=z-end.z,f=dx*axis.x+dz*axis.z,w=Math.abs(dx*axis.z-dz*axis.x)
  if(f>5.7&&f<9&&w<1.85)return true
  if(f>=-3&&f<=6&&w<4.85+r)return false
  let u=Math.floor(half+x*scale),v=Math.floor(half+z*scale),d=Math.ceil(r*scale)
  for(let j=-d;j<=d;j++)for(let i=-d;i<=d;i++)if(i*i+j*j<=d*d&&grid[(v+j)*size+u+i])return false
  return true
 }
 // Route from the base of the ramp to the wheel with room for a car.
 function route(goal){
  const N=650,mid=N/2,encode=(u,v)=>(Math.round(v)+mid)*N+Math.round(u)+mid
  let from=encode(dock.x,dock.z),to=encode(goal.x,goal.z)
  const seen=new Int32Array(N*N),q=new Int32Array(N*N)
  let count=1;q[0]=from;seen[from]=-1
  for(let i=0;i<count;i++){
   let k=q[i]
   if(k===to){
    let line=[]
    for(let j=k;j!==-1;j=seen[j])line.push([j%N-mid,Math.floor(j/N)-mid])
    return line.reverse()
   }
   for(let step of [1,-1,N,-N,N+1,N-1,-N+1,-N-1]){
    let j=k+step
    if(seen[j])continue
    let x=j%N-mid,z=Math.floor(j/N)-mid
    if(!open(x,z,.75)){seen[j]=-2;continue}
    seen[j]=k;q[count++]=j
   }
  }
  return []
 }
 function ceiling(x,z,r){
  let h=0,k=Math.floor(z+400)*800+Math.floor(x+400)
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)h=Math.max(h,skyline[k+j*800+i]||0)
  return h
 }
 // Build an overview from the existing obstruction grid, including paths under the bridge.
 const plan=document.createElement('canvas');plan.width=plan.height=1024
 const ctx=plan.getContext('2d'),img=ctx.createImageData(1024,1024)
 for(let i=0;i<grid.length;i++)if(grid[i]){
  const k=4*((i%4096>>2)+(i>>14)*1024)
  img.data[k]=125;img.data[k+1]=157;img.data[k+2]=190;img.data[k+3]=192
 }
 ctx.putImageData(img,0,0)
 return {open,dock,route,ceiling,plan}
}

