import * as T from 'three'
import {glove} from './glove.js'
import {effects} from './karmis.js'

export async function unpack(name){
 const response=await fetch(''+name+'.bin')
 if(!response.ok)throw Error(name+' '+response.status)
 return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
// Rigid attachment matrices sampled from the two Studio rigs at 24 Hz.
// One texture lookup per vertex keeps all the outfit and expression meshes in one draw.
async function build(id){
 const buf=await unpack(id===1?'mai':'mochi'),[count,bones]=new Uint32Array(buf,0,2),height=new Float32Array(buf,8,1)[0]
 const geo=new T.BufferGeometry(),attributes=new T.InterleavedBuffer(new Float32Array(buf,12,count*10),10)
 for(const [name,n,k] of [['position',3,0],['uv',2,3],['dye',4,5],['part',1,9]])geo.setAttribute(name,new T.InterleavedBufferAttribute(attributes,n,k))
 const frames=new Float32Array(buf,12+count*40)
 const pose=new T.DataTexture(new Float32Array(bones*16),4,bones,T.RGBAFormat,T.FloatType)
 async function texture(file){
  const m=await new T.TextureLoader().loadAsync(''+file+'.png')
  m.wrapS=m.wrapT=T.RepeatWrapping;m.magFilter=T.NearestFilter;m.colorSpace=T.SRGBColorSpace;return {value:m}
 }
 const [hair,cloth,fur]=await Promise.all(['01_Mocha_Pixels','02_Sky_Dotted_Voile','03_Vanilla_Fur'].map(texture))
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{pose:{value:pose},hair,cloth,fur},
 vertexShader:`
 uniform highp sampler2D pose;
 attribute vec4 dye;attribute float part;
 varying vec4 paint;varying vec3 p;varying vec2 coord;
 void main(){
 int i=int(part);
 mat4 joint=mat4(texelFetch(pose,ivec2(0,i),0),texelFetch(pose,ivec2(1,i),0),texelFetch(pose,ivec2(2,i),0),texelFetch(pose,ivec2(3,i),0));
 vec4 world=modelMatrix*joint*vec4(position,1.);
 p=world.xyz;paint=dye;coord=uv;
 gl_Position=joint[3].w<.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*world;
 }`,
 fragmentShader:`
 varying vec4 paint;varying vec3 p;varying vec2 coord;
 uniform sampler2D hair,cloth,fur;
 void main(){
 vec3 c=paint.rgb;
 if(paint.a>2.5)c*=texture2D(fur,coord).rgb;
 else if(paint.a>1.5)c*=texture2D(cloth,coord).rgb;
 else if(paint.a>.5)c*=texture2D(hair,coord).rgb;
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 float rim=pow(1.-max(0.,dot(n,normalize(cameraPosition-p))),3.);
 gl_FragColor=vec4(c*(.78+.25*n.y+.31*max(0.,dot(n,normalize(vec3(-.6,1.,.4)))))+vec3(.05,.04,.08)*rim,1.);
 #include <colorspace_fragment>
 }`})
 const mesh=new T.Mesh(geo,mat),obj=new T.Group()
 mesh.frustumCulled=false;mesh.rotation.x=-Math.PI/2;mesh.scale.setScalar(1/height);obj.add(mesh)
 obj.name=id===1?'Mai':'Mochi'
 let last=-1
 function frame(f){
  if(last===f)return
  last=f;pose.image.data.set(frames.subarray(f*bones*16,(f+1)*bones*16));pose.needsUpdate=true
 }
 frame(0);return {obj,frame}
}
export function companion(audio){
 const cache=[],lookup=[null,'wave','hop','pat','pout'],anchor=new T.Vector3(),right=anchor.clone(),up=anchor.clone()
 const drawGlove=glove()
 let jump=0
 let pet,choice=0,start=0,action=0,pat=-5,auto=0,voice,said=false
 const hide=()=>{if(pet?.obj.parent){pet.obj.removeFromParent();voice?.stop()}}
 function cue(n,t){
  if(n===3){if(t-pat<1.65)n=4;pat=t}
  start=t;action=n;auto=t+8+Math.random()*9;said=false
 }
 function update(scene,camera,t,id,sc,mode,base,yaw,rider,car){
  if(!id||!scene){hide();return}
  if(id!==choice){
   hide();pet=null;choice=id
   ;(cache[id]??=build(id)).then(p=>{if(choice===id){pet=p;voice??=effects(audio);cue(1,t)}}).catch(e=>{console.warn(e);cache[id]=null;if(choice===id)choice=0})
  }
  if(!pet)return
  const o=pet.obj
  if(o.parent!==scene){scene.add(o);cue(1,t)}
  if(t>=auto)cue(1+Math.floor(Math.random()*4),t)
  const u=t-start
  if(u>=2)action=0
  if(action&&!said&&u>.1){voice.play(lookup[action]);said=true}
  pet.frame(action*48+Math.floor((action?u:t%2)*24)%48)
  const bounce=action===2?Math.max(0,1-((u-.69)/.55)**2):0
  jump=bounce
  o.visible=mode!=='cockpit'
  if(mode==='cockpit')return
  if(mode==='grip'&&rider){
   if(rider.wrist)rider.wrist.getWorldPosition(anchor)
   else{
    anchor.set(car?.159:.277,[.178,.45,.402,.405,.36,.42][car],-[.46,.45,.42,.38,.405,.42][car])
    rider.group.localToWorld(anchor)
   }
   anchor.y+=sc*(.054+.094*bounce)
   o.position.copy(anchor);o.rotation.set(-.09,yaw+.1*Math.sin(t*2),.04*Math.cos(t*2))
   o.scale.setScalar(sc*(id===1?.174:.145))
   return
  }
  const bob=.032*Math.sin(t*3.35)+.145*bounce
  const close=mode==='first',fly=mode==='dragon',walk=mode==='walk'
  const size=(id===1?.32:.245)*(close?.52:fly?1.42:1)*T.MathUtils.clamp(camera.aspect*1.84,.79,1)
  if(close||fly){
   right.set(1,0,0).applyQuaternion(camera.quaternion);up.set(0,1,0).applyQuaternion(camera.quaternion)
   const d=close?1.45:6.3
   anchor.set(0,0,-d).applyQuaternion(camera.quaternion).add(camera.position)
   anchor.addScaledVector(right,Math.min(d*(close?.42:.31),camera.aspect*d*.39)).addScaledVector(up,(close?-.14:-.31)+bob*(close?.49:1))
   if(close&&sc!==1)anchor.sub(camera.position).multiplyScalar(sc).add(camera.position)
  }else{
   const side=Math.min(walk?.49:mode==='bike'?.61:1.13,(walk?.98:mode==='bike'?1.17:1.97)*camera.aspect)+.023*Math.sin(t*1.8)
   anchor.set(side,(walk?1.56:mode==='bike'?1.45:1.67)+bob,walk?.07:.15).multiplyScalar(sc).applyAxisAngle(up.set(0,1,0),yaw).add(base)
  }
  o.position.copy(anchor)
  o.rotation.set(-.12,Math.atan2(camera.position.x-anchor.x,camera.position.z-anchor.z)+.16*Math.sin(t*1.9),.087*Math.sin(t*2.7)+bounce*.27)
  o.scale.setScalar(size*(fly?1:sc))
 }
 function preload(id){
  if(id&&!cache[id]){
   cache[id]=build(id)
   cache[id].catch(()=>{cache[id]=null})
  }
 }
 return {update,hide,preload,pass:(r,t,b,v,s)=>{if(pet?.obj.parent)drawGlove(r,pet,t,choice,jump,b,v,s)},quiet:()=>voice?.stop(),cue}
}
