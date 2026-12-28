import * as T from 'three'
import {mergeGeometries} from './BufferGeometryUtils.js'

export async function lightField(name){
 const req=await fetch(''+name+'.light.bin')
 if(!req.ok)return null
 const volume=new T.Data3DTexture(new Uint8Array(await req.arrayBuffer()),176,80,176)
 volume.format=T.RGFormat;volume.minFilter=volume.magFilter=T.LinearFilter
 volume.unpackAlignment=1;volume.needsUpdate=true
 return volume
}

function shade(m,field,game){
 if(!m.isMeshStandardMaterial||!field)return
 m.onBeforeCompile=shader=>{
  shader.uniforms.houseMap={value:field}
  shader.fragmentShader='uniform highp sampler3D houseMap;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 roomN=normal*mat3(viewMatrix);
   vec3 roomP=cameraPosition-vViewPosition*mat3(viewMatrix);
   roomP-=${game?'vec3(2.1,3.24,-.5)':'vec3(0.)'};
   vec3 sampleP=roomP+roomN*${game?'.031':'.054'};
   vec3 uvw=${game?'(sampleP+vec3(2.2,.12,2.55))/vec3(4.4,3.35,4.8)':'(sampleP+vec3(4.4,.12,5.45))/vec3(8.8,3.35,8.4)'};
   vec2 lightAtPoint=texture(houseMap,uvw).rg;
   float ambient=1.-.79*smoothstep(.18,.96,lightAtPoint.r);
   float windows=.60+.40*lightAtPoint.g;
   float edge=clamp(min(roomP.y,2.96-roomP.y)*4.,0.,1.);
   outgoingLight*=ambient*windows*(.77+.23*max(edge,abs(roomN.y)));
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>game?'studio-light-1':'salon-light-1'
}

// Group static pieces by surface. Keep large objects separate for frustum culling.
export function batchStatic(root){
 root.updateMatrixWorld(true)
 const groups=new Map(),inv=root.matrixWorld.clone().invert()
 root.traverse(o=>{
  if(!o.isMesh||!o.visible||o.isInstancedMesh||o.material.transparent||o.geometry.attributes.position.count>32000)return
  const key=o.material.uuid+Object.keys(o.geometry.attributes).sort().join(',')+!!o.geometry.index+o.castShadow
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(o)
 })
 for(const list of groups.values()){
  if(list.length<2)continue
  const geos=list.map(o=>o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)))
  const geo=mergeGeometries(geos,false)
  if(!geo)continue
  const o=new T.Mesh(geo,list[0].material);o.castShadow=list[0].castShadow;o.receiveShadow=true
  root.add(o)
  for(const part of list)part.removeFromParent()
 }
 root.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})
}

function wallpaper(game){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=768
 const c=canvas.getContext('2d'),img=c.createImageData(768,768)
 let seed=17
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let y=0;y<768;y++)for(let x=0;x<768;x++){
  let n=(random()-.5)*12+2.1*Math.sin(y*.81+x*.1)+2.8*Math.sin(x*1.7+y*.03)
  if(game)n+=5*Math.sin(x*Math.PI/3)*Math.sin(y*Math.PI/2)
  const i=4*(768*y+x);img.data[i]=img.data[i+1]=img.data[i+2]=234+n;img.data[i+3]=255
 }
 c.putImageData(img,0,0)
 const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,2);t.colorSpace=T.SRGBColorSpace
 return t
}
export function decorate(scene,model,game,field,pane){
 let lastWeather=-1
 scene.add(pane)
 const decor=new T.Group();scene.add(decor)
 const mat=(color,roughness=.62,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const metal=mat(0x382d27,.32,.75),brass=mat(0xb77c42,.28,.7),oak=mat(0x85583a,.48)
 const wall=mat(game?0x42506a:0xd2c2a7,.91);wall.map=wall.bumpMap=wallpaper(game);wall.bumpScale=.012
 const glow=new T.MeshBasicMaterial({color:0xffdda2,toneMapped:false}),led=new T.MeshBasicMaterial({color:0x86caff})
 const put=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);decor.add(o);return o}
 function box(m,x,y,z,w,h,d){return put(new T.BoxGeometry(w,h,d),m,x,y,z)}
 function tube(m,x,y,z,r,h,b=r){return put(new T.CylinderGeometry(r,b,h,32),m,x,y,z)}
 const porcelain=mat(0xf6e7cc,.22),napkin=mat(0x486459,.92)
 const lamp=(x,y,z)=>{
  const d=(game?2.94:2.84)-y
  tube(metal,x,y+d/2,z,.006,d)
  tube(brass,x,y+.09,z,.051,.154)
  tube(metal,x,y-.012,z,.088,.145,.214)
  tube(glow,x,y-.085,z,.201,.013)
  tube(brass,x,y-.071,z,.203,.012,.213)
  const bulb=put(new T.SphereGeometry(.073,24,10),glow,x,y-.07,z);bulb.scale.y=.67
 }
 if(!game){
  box(wall,4.12,1.46,-1,.058,2.92,8.4)
  box(wall,0,1.5,2.72,8.5,3,.057)
  box(oak,4.06,.071,-1,.085,.143,8.4)
  for(let i=0;i<78;i++)box(oak,4.04,1.49,-2.58+i*.066,.056,2.91,.036)
  box(metal,3.99,1.64,-.03,.10,1.94,3.84)
  for(let z of [-1.85,-.63,.59,1.8])box(metal,3.889,1.64,z,.07,1.85,.041)
  box(oak,3.86,.67,-.03,.32,.071,3.98)
  for(let i=0;i<5;i++){const slat=box(oak,3.85,2.49-i*.068,-.03,.123,.018,3.73);slat.rotation.z=-.36}
  box(metal,1.85,2.806,.058,.135,.055,1.86)
  for(const z of [-.63,.06,.75])lamp(1.85,2.11,z)
  for(const z of [-.34,.38])for(const x of [1.568,2.139]){
   if(x<1.6&&z>0)continue
   box(napkin,x,.835,z,.32,.006,.453)
   tube(porcelain,x,.847,z,.136,.023,.109)
   tube(brass,x,.86,z,.135,.003)
   tube(porcelain,x,.862,z,.13,.004)
   for(const s of [-1,1])box(brass,x,.848,z+s*.172,.188,.012,.017)
   const mugX=x<1.7?x+.107:x-.107
   tube(porcelain,mugX,.89,z-.162,.043,.096,.039)
   tube(metal,mugX,.939,z-.162,.037,.002)
  }
  lamp(-1.76,2.22,.56)
 }else{
  box(wall,2.028,1.5,-.1,.045,3,4.7)
  box(wall,0,1.5,2.036,4.2,3,.045)
  for(let i=0;i<35;i++)box(metal,1.98,1.47,-2.35+i*.069,.062,2.94,.034)
  box(led,1.925,1.62,-1.31,.035,.019,1.64)
  box(led,-1.783,.813,1.1,.32,.016,1.22)
  box(glow,.72,.911,-2.33,1.65,.021,.03)
  box(metal,1.98,.071,0,.055,.142,4.1)
  lamp(1.722,1.78,-1.89)
  box(oak,1.696,.47,-1.86,.49,.047,.47)
  box(metal,1.696,.239,-1.86,.041,.47,.041)
  tube(brass,1.696,.035,-1.86,.18,.048)
  box(metal,.05,1.75,1.979,2.04,1.37,.05)

 }
 const seen=new Set()
 model.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  if(seen.has(m))return
  seen.add(m)
  for(const tex of [m.map,m.normalMap,m.roughnessMap])if(tex)tex.anisotropy=4
  if(!m.isMeshStandardMaterial)return
  if(!game&&m.name==='material_2'){m.roughness=.49;m.metalness=.035}
  if(!game&&m.name==='material_13'){m.color.multiplyScalar(.81);m.roughness=.75}
  if(game&&/Blanket|Pillow|Matress|Wood|Leather/.test(m.name)){m.metalness=0;m.roughness=.87}
  if(game&&m.name==='Material.003'){m.metalness=.25;m.roughness=.41;m.color.set(0x45415b)}
  if(game&&m.name==='Material.002')m.color.set(0x8795b5)
  shade(m,field,game)
 })
 for(const m of [metal,brass,oak,porcelain,napkin,wall])shade(m,field,game)
 batchStatic(decor)
 const fill=new T.HemisphereLight(game?0xb6c7ff:0xffefdb,0xb7a591,.69)
 const key=new T.DirectionalLight(0xfff2dc,1.48);key.position.set(4,3,.4)
 const point=new T.PointLight(game?0x6d9bff:0xffb761,game?1.82:3.8,game?3.35:4.2,2)
 point.position.set(...(game?[-1.58,1.52,1.1]:[1.84,1.94,.06]))
 const accent=new T.PointLight(game?0xffa050:0xffae65,game?2.55:3.8,game?3.2:5,2)
 accent.position.set(...(game?[1.7,1.58,-1.85]:[-1.72,2,.52]))
 scene.add(fill,key,point,accent)
 scene.environmentIntensity=game?.31:.38
 return (weather,quality)=>{
  if(lastWeather===weather)return
  lastWeather=weather

  const day=weather===3,night=weather===0||weather===4
  fill.intensity=day?.87:night?.38:.64
  key.intensity=day?1.86:night?.46:1.05
  key.color.set(day?0xfff8f0:night?0x93b5ff:0xffd09b)
  point.intensity=(game?1.4:3.1)*(day?.53:1)
  accent.intensity=(game?1.8:3.3)*(day?.46:1)
 }
}
