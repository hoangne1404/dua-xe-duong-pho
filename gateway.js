import * as T from 'three'
// The local +Z axis always points away from the city towards the shared arch.
export function gateway(scene,snow){
 const scale=snow?.25:1,angle=snow?Math.PI*.5:Math.PI*.5-.189
 const x=snow?63:83,z=snow?61:59,L=snow?222:168,h=snow?.018:.255
 const a=Math.sin(angle),b=Math.cos(angle),g=new T.Group()
 scene.add(g);g.position.set(x,h,z);g.rotation.y=angle;g.scale.setScalar(scale)
 const height=d=>9*T.MathUtils.smoothstep(d,0,L)
 const point=(d,v=0)=>({x:x+scale*(d*a+v*b),z:z+scale*(d*b-v*a),y:h+scale*height(d)})
 const local=(u,w)=>({d:((u-x)*a+(w-z)*b)/scale,v:((u-x)*b-(w-z)*a)/scale})
 const sets=new Map(),dummy=new T.Object3D()
 function bar(col,x,y,z,w,h,d,r=0,zr=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(r,0,zr);dummy.updateMatrix()
  if(!sets.has(col))sets.set(col,[])
  sets.get(col).push(dummy.matrix.clone())
 }
 for(let i=0;i<L+12;i+=2){
  const y=(height(i)+height(i+2))*.5,r=-Math.atan2(height(i+2)-height(i),2)
  bar(0x313946,0,y-.29,i+1,14,.58,2.045,r)
  if(i%8<4)bar(0xffcc63,0,y+.035,i+1,.15,.038,2.04,r)
  for(const s of [-1,1]){
   bar(0xeef4ff,5.58*s,y+.038,i+1,.14,.031,2.04,r)
   bar(0x51677c,6.55*s,y+.34,i+1,.48,.85,2.05,r)
   bar(0x75f4ff,6.54*s,y+.81,i+1,.55,.095,2.05,r)
   if(i%12===0){
    bar(0x273543,6.65*s,y+2.82,i,.17,5.6,.2)
    bar(0xffdf91,6.65*s,y+5.56,i,.36,.34,.82)
    bar(0x384758,5.28*s,height(i)/2-1,i,.75,height(i)+1.15,1.32)
   }
   if(i>18&&i<L-8){
    const cable=k=>12+9*(2*(k-20)/(L-28)-1)**2
    const u=cable(i),v=cable(i+2)
    bar(0xf9c585,6.98*s,(u+v)/2,i+1,.24,.24,Math.hypot(2,u-v)+.1,Math.atan2(u-v,2))
    if(i%4===0)bar(0xbed7e8,6.98*s,(u+y)/2,i,.074,u-y,.074)
   }
  }
 }
 for(const d of [20,L-8]){
  for(const s of [-1,1])bar(0xd2dce1,s*7.04,10,d,1.23,23,2)
  bar(0xcdd9ec,0,20,d,14,1.18,1.43)
  bar(0x75f4ff,0,19.35,d,14,.11,1.46)
 }
 for(const [color,arr] of sets){
  const bright=[0x75f4ff,0xffdf91,0xffcc63].includes(color)
  const m=bright?new T.MeshBasicMaterial({color,toneMapped:false}):new T.MeshStandardMaterial({color,roughness:.7})
  const o=new T.InstancedMesh(new T.BoxGeometry(),m,arr.length)
  arr.forEach((p,i)=>o.setMatrixAt(i,p));g.add(o)
 }
 const sign=document.createElement('canvas');sign.width=1024;sign.height=192
 const ctx=sign.getContext('2d')
 ctx.fillStyle='#083345';ctx.fillRect(0,0,1024,192);ctx.strokeStyle='#c0ffff';ctx.lineWidth=8;ctx.strokeRect(8,8,1008,176)
 ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='bold 89px Arial'
 ctx.fillText(snow?'↑   BA ĐÌNH   •   03':'↑   PHỐ TUYẾT   •   02',512,126,964)
 const tex=new T.CanvasTexture(sign);tex.colorSpace=T.SRGBColorSpace
 for(const d of [5,L-9]){
  const o=new T.Mesh(new T.PlaneGeometry(12.3,2.31),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
  o.position.set(0,height(d)+7.43,d);o.rotation.y=Math.PI;g.add(o)
  for(const s of [-1,1]){
   const pole=new T.Mesh(new T.BoxGeometry(.19,8,.2),new T.MeshStandardMaterial({color:0x849ab1}))
   pole.position.set(s*6.11,height(d)+4,d);g.add(pole)
  }
 }
 return {x,z,L,angle,point,local,scale,open(u,w,r){
  const {d,v}=local(u,w)
  if(d<0||d>L+9||Math.abs(v)>7+r/scale)return null
  return Math.abs(v)<6.21-r/scale
 }}
}
