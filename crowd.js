import * as T from 'three'
import {phone} from './touch.js'

// A single low cost articulated mesh per stand for the rows beyond the detailed rigs.
// Limb channels rotate about their shoulder. Local +Z faces the raceway.
export const seatedRange=phone?15.9:20.5
export function terraceFans(scene,seats,H){
 const groups=new Map(),clock={value:0}
 const pos=[],norm=[],tag=[],index=[]
 function part(x,y,z,w,h,d,role,side=0,rx=0,round=false){
  const limb=side!==0||role===0||role===1
  const geo=round?new T.IcosahedronGeometry(.5,0):limb?new T.CylinderGeometry(role===1?.55:.44,role===1?.415:.5,1,6,1,true):new T.BoxGeometry()
  geo.scale(w,h,d);geo.rotateX(rx);geo.translate(x,y,z)
  const v=geo.attributes.position,n=geo.attributes.normal,k=pos.length/3
  for(let i=0;i<v.count;i++){
   pos.push(v.getX(i),v.getY(i),v.getZ(i))
   norm.push(n.getX(i),n.getY(i),n.getZ(i))
   tag.push(role,side)
  }
  if(geo.index)for(const i of geo.index.array)index.push(k+i)
  else for(let i=0;i<v.count;i++)index.push(k+i)
  geo.dispose()
 }
 part(0,.805,0,.418,.615,.29,1,0,.115)
 part(0,1.103,.031,.145,.115,.133,2)
 part(0,1.196,.16,.063,.052,.04,2,0,0,true)
 part(0,1.23,.05,.293,.363,.3,2,0,.05,true)
 part(0,1.34,.032,.309,.172,.32,3,0,0,true)
 part(0,1.338,.19,.262,.033,.183,4)
 part(0,.95,.135,.305,.054,.019,4)
 for(let side of [-1,1]){
  part(side*.12,.592,.185,.167,.47,.16,0,0,Math.PI/2)
  part(side*.12,.341,.416,.136,.468,.142,0)
  part(side*.12,.094,.474,.157,.108,.24,4)
  part(side*.267,1.065,.177,.147,.356,.17,1,side,Math.PI/2)
  part(side*.281,1.22,.367,.103,.315,.101,2,side,.13)
  part(side*.281,1.402,.387,.146,.164,.123,2,side,0,true)
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 mesh.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 mesh.setAttribute('tag',new T.Float32BufferAttribute(tag,2));mesh.setIndex(index)
 const mat=new T.MeshStandardMaterial({roughness:.87})
 mat.onBeforeCompile=s=>{
  s.uniforms.beatTime=clock
  s.vertexShader='attribute vec2 tag;uniform float beatTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float a=fract(instanceMatrix[3].x*.367+instanceMatrix[3].z*.51);
   float beat=sin(beatTime*(3.6+1.92*a)+a*37.);
   transformed.y+=.028*(beat+1.);
   if(tag.y!=0.){
    float h=.45+.96*beat+tag.y*.15;
    transformed.yz=mat2(cos(h),-sin(h),sin(h),cos(h))*(transformed.yz-vec2(1.034,.03))+vec2(1.034,.03);
    transformed.x+=tag.y*.15*(transformed.y-1.);
   }
   if(tag.x==0.)vColor=vec3(.033,.051,.094)*(.41+1.43*a);
   if(tag.x==2.)vColor=vec3(.81,.45,.289)*(.58+.5*a);
   if(tag.x==3.)vColor=a>.62?vColor:vec3(.055,.036,.027);
   if(tag.x==4.)vColor=a>.5?vec3(.86):vec3(.07);
   vColor*=.59+.38*smoothstep(.11,1.17,transformed.y);
   vColor*=.84+.21*sin(instanceMatrix[3].x+instanceMatrix[3].z*.42);
   transformed.y+=.056*sin(a*29.)*smoothstep(.53,1.41,transformed.y);
   transformed.z+=.041*cos(a*13.+beatTime)*smoothstep(.53,1.41,transformed.y);
  `)
 }
 // Hand-waved pennants with a fixed leading seam and wind displacement.
 const cloth=new T.PlaneGeometry(.73,.44,7,3)
 cloth.translate(.365,.32,0)
 const flag=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.92})
 flag.onBeforeCompile=s=>{
  s.uniforms.beatTime=clock
  s.vertexShader='uniform float beatTime;varying vec2 flagUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   flagUV=uv;
   float t=beatTime*4.+instanceMatrix[3].z*1.43;
   transformed.z+=.135*uv.x*sin(t-6.2*uv.x);
   transformed.y+=.082*uv.x*cos(t-4.*uv.x)+.04*sin(t);
   transformed.x+=.13*sin(t*.68)*position.y;
  `)
  s.fragmentShader='varying vec2 flagUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float stripe=abs(flagUV.y-.5+.33*(flagUV.x-.5));
   if(stripe<.068||abs(stripe-.133)<.012)diffuseColor.rgb=vec3(.97);
  `)
 }
 const rod=new T.CylinderGeometry(.011,.011,.82,5)
 const pole=new T.MeshStandardMaterial({color:0xb4ac93})
 const tones=[0xeda320,0x3457a8,0x303342,0xeb5138,0xdde5f0,0x167a73,0xa22f32,0xefe9d5,0x264a69,0x635492]
 for(const f of seats){
  if(!groups.has(f.p))groups.set(f.p,[])
  groups.get(f.p).push(f)
 }
 const sections=[],obj=new T.Object3D(),color=new T.Color()
 for(const [p,rows] of groups){
  const batch=new T.InstancedMesh(mesh,mat,rows.length)
  const count=Math.ceil(rows.length/23)
  const flags=new T.InstancedMesh(cloth,flag,count),poles=new T.InstancedMesh(rod,pole,count)
  flags.count=poles.count=0
  flags.visible=poles.visible=false;scene.add(flags,poles)
  const records=rows.map(({a,j,h,d},i)=>{
   const seed=i*83.48,scale=.93+.061*(1+Math.sin(seed))
   const x=p.x-d*Math.cos(a)+j*Math.sin(a),z=p.z+d*Math.sin(a)+j*Math.cos(a)
   if(i%23===2){
    const dir=a+Math.PI/2
    obj.rotation.y=dir;obj.position.set(x+.32*Math.sin(dir)+.21*Math.cos(dir),H+h+1.6,z+.32*Math.cos(dir)-.21*Math.sin(dir))
    obj.updateMatrix();flags.setMatrixAt(flags.count,obj.matrix)
    flags.setColorAt(flags.count++,color.set([0xbd2830,0x135994,0xe49f18][i%3]))
    obj.position.y-=.17;obj.updateMatrix();poles.setMatrixAt(poles.count++,obj.matrix)
   }
   obj.position.set(x,H+h,z);obj.rotation.y=a+Math.PI/2+Math.sin(seed+.17)*.109;obj.scale.set(scale,scale,scale);obj.updateMatrix()
   return {x,z,m:obj.matrix.clone(),color:color.set(tones[(i*17+Math.floor(i/5)*9+Math.floor(seed*.78))%tones.length]).multiplyScalar(.65+.29*Math.sin(seed)).clone()}
  })
  batch.frustumCulled=false;batch.visible=false;scene.add(batch);sections.push({p,batch,records,flags,poles})
 }
 let last=-1
 return (x,z,t)=>{
  clock.value=t
  if(t>=last&&t-last<.046)return
  last=t
  for(const {p,batch,records,flags,poles} of sections){
   const visible=(p.x-x)**2+(p.z-z)**2<(phone?195:320)**2
   flags.visible=poles.visible=batch.visible=visible
   if(!visible)continue
   let n=0
   for(const f of records)if((f.x-x)**2+(f.z-z)**2>seatedRange**2){
    batch.setMatrixAt(n,f.m);batch.setColorAt(n++,f.color)
   }
   batch.count=n;batch.instanceMatrix.needsUpdate=true
   if(n)batch.instanceColor.needsUpdate=true
  }
 }
}
