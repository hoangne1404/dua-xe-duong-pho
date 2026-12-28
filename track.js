import {unpackFile} from './downloads.js'
import {bridgeDeck} from './surface.js'
import {phone} from './touch.js'
import {signs} from './checkpoints.js'
import {circuit} from './circuit.js'
import tiles from './tiles.js'
import * as T from 'three'
export const X=1245,Z=-2900,W=830/6,H=5.5
export const bridges=[X-W*8,X+W*8],edge=[]
const points=[[130,265],[151,198],[202,154],[260,136],[325,141],[420,160],[520,181],[610,205],[680,234],[721,280],[730,350],[709,414],[659,462],[570,480],[490,469],[400,450],[310,431],[230,417],[175,386],[140,337]]
const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(X+(x-430)*6.08,H,Z+(z-310)*6.08)),true)
export const path=Array.from({length:720},(_,i)=>curve.getPointAt(i/720))
export function near(x,z){
 let idx=0,d=Infinity
 for(let i=0;i<720;i++){
 let p=path[i],q=path[(i+1)%720],a=q.x-p.x,b=q.z-p.z,u=x-p.x,v=z-p.z
 let f=Math.max(0,Math.min(1,(a*u+b*v)/(a*a+b*b))),r=(u-f*a)**2+(v-f*b)**2
 if(r<d){idx=(i+Math.round(f))%720;d=r}
 }
 return [idx,Math.sqrt(d)]
}
export function heading(i){let a=path[(i+717)%720],b=path[(i+3)%720];return Math.atan2(a.x-b.x,a.z-b.z)}
for(let x of bridges){
 let hits=[]
 path.forEach((p,i)=>{let q=path[(i+1)%720];if((p.x-x)*(q.x-x)<=0)hits.push(p.z+(x-p.x)*(q.z-p.z)/(q.x-p.x))})
 edge.push(Math.max(...hits)+6)
}
let updateCircuit
const districts=[],terrain=[]
const lamp={value:new T.Vector4()},roadLight={value:new T.Vector3()}
export function roadLighting(x,z,yaw,mood,on,bike){
 lamp.value.set(x,z,Math.sin(yaw),Math.cos(yaw))
 roadLight.value.set(on?[1,.58,.8,0,1][mood]:0,bike?0:.8,+(mood===2||mood===4))
}
let lastBlock=''
export function updateRoads(x,z,quality,t,mood){
 updateCircuit?.(x,z,t,mood)
 const i=Math.floor(x/200),j=Math.floor(z/200),key=i+'/'+j+'/'+quality
 if(key===lastBlock)return
 lastBlock=key
 const range=(phone?[330,510,740]:[550,860,1330])[quality]
 for(const {mesh,bounds} of terrain){
  const dx=Math.max(0,bounds.min.x-x,x-bounds.max.x),dz=Math.max(0,bounds.min.z-z,z-bounds.max.z)
  mesh.visible=dx*dx+dz*dz<(range+345)**2
 }
 for(const d of districts)d.mesh.visible=(d.x-i*200-100)**2+(d.z-j*200-100)**2<(range+490)**2
}

// Texture in world space so joints and grain keep their scale around bends.
function surface(material,slab,racing=false){
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d'),img=ctx.createImageData(512,512)
 let seed=74
 for(let i=0;i<img.data.length;i+=4){
  seed=seed*16807%2147483647
  const grain=seed/2147483647,edge=slab&&((i/4)%128<1||Math.floor(i/2048)%128<1)
  img.data[i]=img.data[i+1]=img.data[i+2]=edge?146:(slab?229+grain*26:202+grain*53)
  img.data[i+3]=255
 }
 ctx.putImageData(img,0,0)
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 material.map=tex
 const stone=slab?null:new T.TextureLoader().load('bd-asphalt.jpg')
 if(stone){stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.anisotropy=6}
 material.customProgramCacheKey=()=>slab?'slab':racing?'circuit19':'asphalt19'
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vec4 streetPoint=vec4(position,1.);
   #ifdef USE_INSTANCING
    streetPoint=instanceMatrix*streetPoint;
   #endif
   vMapUv=(modelMatrix*streetPoint).xz*.25;`)
  if(slab)return
  if(racing){
   shader.vertexShader='varying vec2 course;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\ncourse=uv;')
   shader.fragmentShader='varying vec2 course;\n'+shader.fragmentShader
  }
  Object.assign(shader.uniforms,{lamp,roadLight,stone:{value:stone}})
  shader.fragmentShader='uniform vec4 lamp;uniform vec3 roadLight;uniform sampler2D stone;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 pebble=texture2D(stone,vMapUv*.78).rgb;
    float grit=texture2D(stone,vMapUv.yx*.123).g;
    diffuseColor.rgb*=clamp(.27+pebble*2.17+grit*.24,.46,1.61);
    diffuseColor.rgb*=1.-.23*roadLight.z;
    ${racing?`
     float crossRoad=course.x;
     float ds=course.y;
     float roadWear=texture2D(stone,vMapUv*.024).r;
     float aggregate=texture2D(stone,vMapUv*1.84).r;
     float variation=texture2D(stone,course*vec2(1.1,.046)).g;
     float line=crossRoad-2.6*sin(ds*.0102)+.82*sin(ds*.039)+.031*variation;
     float wheel=abs(abs(line)-.86);
     float groove=1.-smoothstep(.1,.34,wheel);
     float streak=texture2D(stone,vec2(line*1.31,ds*.028)).r;
     float tar=groove*clamp(.13+streak*.94+roadWear*.39,.12,.76);
     float shoulder=smoothstep(6.57,9.87,abs(crossRoad));
     float seam=1.-smoothstep(.01,.035+fwidth(crossRoad),abs(abs(crossRoad+.016*aggregate)-5.2));
     diffuseColor.rgb*=clamp(.38+aggregate*.89+variation*.64+roadWear*.52,.48,1.37);
     diffuseColor.rgb*=1.-tar*.64-.17*seam;
     diffuseColor.rgb*=mix(vec3(1.),vec3(.78,.73,.65),shoulder);
     diffuseColor.rgb*=1.-.18*smoothstep(7.,10.,abs(crossRoad));
    `:''}
   `)
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.25+.32*grit,roadLight.z);
    ${racing?`
     roughnessFactor=clamp(.49+aggregate*.63+grit*.28-.15*tar-.46*roadLight.z,.14,.92);
    `:''}
   `)
   .replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    ${racing?`
     vec2 slope=vec2(dFdx(aggregate),dFdy(aggregate));
     normal=normalize(normal+vec3(slope*.69,0.)*(1.-smoothstep(7.,48.,length(vViewPosition))));
    `:''}
   `)
   .replace('#include <opaque_fragment>',`
    vec2 rel=vMapUv*4.-lamp.xy;
    float d=-dot(rel,lamp.zw),side=abs(dot(rel,vec2(lamp.w,-lamp.z)));
    float beam=1.-smoothstep(.04,.43,abs(side-roadLight.y)/max(1.,d));
    beam*=smoothstep(.85,4.,d)*(1.-smoothstep(6.,28.,d));
    outgoingLight+=vec3(1.,.91,.76)*beam*roadLight.x*(.044+pebble.r*.28);
    #include <opaque_fragment>
   `)
 }
}
export function roads(scene){
 let loader=new T.TextureLoader(), white=new T.MeshBasicMaterial({color:0xf4f5e8}),blue=new T.MeshBasicMaterial({color:0xeaf3ff}),pink=new T.MeshBasicMaterial({color:0xc4261d}),tar=new T.MeshStandardMaterial({color:0x484440,roughness:.8}),unit=new T.BoxGeometry(),groups=new Map
 function box(x,y,z,w,h,d,m,r=0,s=0){
 let o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(s,r,0,'YXZ');o.scale.set(w,h,d);o.updateMatrix()
 if(!groups.has(m))groups.set(m,[]);groups.get(m).push(o.matrix)}
 const concrete=new T.MeshStandardMaterial({color:0x696f80})
 const asphalt=new T.MeshStandardMaterial({color:0x484748,roughness:.77});surface(asphalt,false,true)
 surface(tar,false);surface(concrete,true)
 const sidewalk=concrete.clone();sidewalk.onBeforeCompile=concrete.onBeforeCompile;sidewalk.customProgramCacheKey=concrete.customProgramCacheKey
 box(X,.65,Z,5136,1.25,3768,concrete)
 const normals=path.map((p,i)=>new T.Vector3(Math.cos(heading(i)),0,-Math.sin(heading(i))))
 signs(scene,path,heading,H)
 updateCircuit=circuit(scene,path,normals,bridges,H)
 function ribbon(l,r,m,rise=.018){
 let v=[],idx=[],uv=[]
 path.forEach((p,i)=>{for(let n of [l,r])v.push(...p.clone().addScaledVector(normals[i],n))
 uv.push(l,i*12.9,r,i*12.9);let a=i*2,b=a+2;idx.push(a,b,a+1,b,b+1,a+1)})
 v.push(...v.slice(0,6));uv.push(l,720*12.9,r,720*12.9)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();m.side=T.DoubleSide;let mesh=new T.Mesh(g,m);mesh.position.y=m===asphalt?0:rise;scene.add(mesh)}
 const lawn=new T.MeshStandardMaterial({color:0x596336,roughness:1})
 const grass=loader.load('bd-pave.jpg')
 grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.anisotropy=4;lawn.map=grass
 lawn.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 greenEdge;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\ngreenEdge=uv;vMapUv=position.xz*.38;')
  s.fragmentShader='varying vec2 greenEdge;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 q=greenEdge;
   float blades=texture2D(map,vMapUv*2.24).g;
   float tufts=texture2D(map,vMapUv*.39).r;
   float rail=1.-smoothstep(0.,2.6,abs(abs(q.x)-13.));
   diffuseColor.rgb*=.43+.89*blades+.46*tufts;
   diffuseColor.rgb*=1.-.47*rail;
   diffuseColor.rgb*=.93+.07*sin(q.y*.93);
  `)
 }
 const tire=new T.MeshBasicMaterial({color:0x151210,opacity:.095,transparent:true,depthWrite:false})
 const rail=new T.MeshStandardMaterial({color:0x8d9299,metalness:.48})
 ribbon(-10,10,asphalt);ribbon(-9.05,-8.91,white);ribbon(8.91,9.05,white)
 for(const s of [-1,1]){
  ribbon(s*10,s*31,lawn,-.06)
  for(let lane of [.9,4,5.8])ribbon(s*lane,s*(lane+.21),tire,.012)
 }
 path.forEach((p,i)=>{
 let a=heading(i)
 for(let s of [-1,1]){
  const q=p.clone().addScaledVector(normals[i],s*.41)
  box(q.x+ .31*Math.sin(a),H+.023,q.z+ .31*Math.cos(a),.31,.014,1.48,blue,a+s*.75)
 }
 if(i===0)for(let j=-16;j<=16;j++)for(let row=0;row<2;row++)box(p.x+j*.53*Math.cos(a)+row*.53*Math.sin(a),H+.036,p.z-j*.53*Math.sin(a)+row*.53*Math.cos(a),.535,.02,.54,(j+row)%2?white:tire,a)
 for(let s of [-1,1]){
 let q=p.clone().addScaledVector(normals[i],s*10)
 if(s===-1&&q.z>Z+350&&bridges.some(x=>Math.abs(q.x-x)<21))continue
 let r=path[(i+1)%720].clone().addScaledVector(normals[(i+1)%720],s*10)
 const rot=Math.atan2(r.x-q.x,r.z-q.z),len=q.distanceTo(r)
 for(let j=0;j<6;j++){
  let pt=q.clone().lerp(r,(j+.5)/6).addScaledVector(normals[i],-s*.39)
  box(pt.x,H+.007,pt.z,.95,.071,len/6+.03,j%2?pink:white,rot)
 }
 let b=q.clone().lerp(r,.5).addScaledVector(normals[i],s*3.25)
 for(const h of [.31,.61,.91])box(b.x,H+h,b.z,.16,.23,len+.15,rail,rot)
 b=q.clone().addScaledVector(normals[i],s*3.25)
 box(b.x,H+1.85,b.z,.11,3.7,.12,rail)
 if(i%8===0){box(b.x,H+4.6,b.z,.14,9.2,.15,concrete);box(b.x,H+9,b.z,.42,.47,2.1,white,a)}
 }
 })
 for(let k=0;k<2;k++){
 const x=bridges[k],start=edge[k],length=-100-start,steps=Math.ceil(length/6)
 for(let i=0;i<steps;i++){
  const z=start+length*i/steps,next=start+length*(i+1)/steps,mid=(z+next)/2
  const h0=bridgeDeck(z,start),h1=bridgeDeck(next,start),y=(h0+h1)/2
  const tilt=Math.atan2(h0-h1,next-z),span=Math.hypot(next-z,h0-h1)
  box(x,y-.217,mid,20,.4,span+.047,tar,0,tilt)
  if(i%2)box(x,y+.008,mid,.165,.018,span*.76,white,0,tilt)
  if(i<3)continue
  for(const s of [-1,1]){
   box(x+s*9.7,y+.51,mid,.45,1.05,span+.13,concrete,0,tilt)
   box(x+s*9.7,y+1.06,mid,.46,.09,span+.15,blue,0,tilt)
   if(i%6===0){
    box(x+s*9.7,y+3,mid,.24,6,.24,concrete)
    box(x+s*9.7,y+6,mid,.4,1,.4,white)
    box(x+s*7,y/2-1,mid,1.2,y+1.25,2,concrete)
   }
  }
 }
 }
 for(let x of bridges)box(x,2.74,-78,20,.2,48,tar)
 box(11*W,2.559,-48,60*W+28,.2,14.03,tar,0,Math.atan(.265/14))
 box(11*W,2.692,-77,60*W+28,.2,44,tar)
 for(let i=-19;i<=41;i++){
 box(i*W,2.495,3625,28,.05,7450,tar); for(let s of [-1,1])for(let k=0;k<60;k++)box(i*W+s*16,2.57,k*123+6.5,4,.14,95,sidewalk)
 for(let j=-96;j<7330;j+=12)if(Math.abs((j+55)/123-Math.round((j+55)/123))>.08)box(i*W,2.54,j,.16,.03,4,white)
 }
 for(let i=0;i<=60;i++){
 let z=i*123-55;box(11*W,2.499,z,60*W+28,.05,28,tar);for(let s of [-1,1])for(let k=-19;k<41;k++)box((k+.5)*W,2.57,z+s*16,W-28,.14,4,sidewalk)
 for(let j=-19*W;j<41*W;j+=12)if(Math.abs(j/W-Math.round(j/W))>.07)box(j,2.54,z,.16,.03,4,white,Math.PI/2)
 }
 for(let [m,a] of groups){
  const chunks=new Map()
  for(const matrix of a){
   const e=matrix.elements,x=Math.floor(e[12]/480)*480+240,z=Math.floor(e[14]/480)*480+240
   const key=(m===white||m===sidewalk)&&e[14]>-100||e[14]<-104&&Math.abs(e[0])<45&&Math.abs(e[10])<45?x+'/'+z:'always'
   if(!chunks.has(key))chunks.set(key,{list:[],x,z})
   chunks.get(key).list.push(matrix)
  }
  for(const [key,{list,x,z}] of chunks){
   const mesh=new T.InstancedMesh(unit,m,list.length)
   list.forEach((v,i)=>mesh.setMatrixAt(i,v));scene.add(mesh)
   if(key!=='always')districts.push({x,z,mesh})
  }
 }
 return Promise.all([0,1].map(async i=>{
 let [b,t]=await Promise.all([unpackFile(i+'.bin'),loader.loadAsync('Model_'+i+'.jpg')])
 let start=0
 if(phone&&t.image.width>2048&&typeof createImageBitmap==='function'){
  try{t.image=await createImageBitmap(t.image,{resizeWidth:2048,resizeHeight:Math.round(t.image.height*2048/t.image.width),imageOrientation:'flipY',resizeQuality:'high'})
  t.flipY=false;t.needsUpdate=true}catch{ /* Keep the original on browsers without bitmap resize. */ }
 }
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 let material=new T.MeshBasicMaterial({map:t,side:T.DoubleSide})
 for(let count of tiles[i]){
 let arr=new T.InterleavedBuffer(new Float32Array(b,start*20,count*5),5),g=new T.BufferGeometry()
 start+=count
 let raw=arr.array
 for(let j=0;j<raw.length;j+=15){
 let a=(raw[j]+raw[j+5]+raw[j+10])/3,b=(raw[j+2]+raw[j+7]+raw[j+12])/3
 if(Math.abs(Math.abs(a)-W)<6&&b>78)for(let n of [j,j+5,j+10])raw[n+1]=Math.min(raw[n+1],-2.75)
 }
 g.setAttribute('position',new T.InterleavedBufferAttribute(arr,3,0));g.setAttribute('uv',new T.InterleavedBufferAttribute(arr,2,3))
 let mesh=new T.Mesh(g,material);mesh.scale.set(8,1,8);mesh.position.set(X,H,Z);scene.add(mesh)
 mesh.updateMatrixWorld(true);g.computeBoundingBox()
 terrain.push({mesh,bounds:g.boundingBox.clone().applyMatrix4(mesh.matrixWorld)});lastBlock=''
 }
 }))
}
