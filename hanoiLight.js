import * as T from 'three'

// Read the upper hemisphere of the original Poly Haven Radiance files.
async function skyFile(name){
 const res=await fetch('sky-'+name+'.bin')
 if(!res.ok)throw Error('HDR '+res.status)
 const bytes=new Uint8Array(await res.arrayBuffer())
 const [header,H,W]=new TextDecoder().decode(bytes.subarray(0,120)).match(/^[\s\S]*?-Y (\d+) \+X (\d+)\n/)
 const w=+W,h=H/2,data=new Uint16Array(w*h*4),half=T.DataUtils.toHalfFloat
 let k=header.length,j=0
 const channels=Array.from({length:4},()=>new Uint8Array(w))
 for(let y=0;y<h;y++){
  k+=4
  for(const line of channels){
   let i=0
   while(i<w){
    let count=bytes[k++]
    if(!count)throw Error('HDR scanline')
    if(count>128){count-=128;line.fill(bytes[k++],i,i+count)}
    else{line.set(bytes.subarray(k,k+count),i);k+=count}
    i+=count
   }
  }
  for(let i=0;i<w;i++){
   const f=2**(channels[3][i]-136)
   for(let c=0;c<3;c++)data[j++]=half(Math.min(24,channels[c][i]*f))
   data[j++]=15360
  }
 }
 const map=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
 map.magFilter=map.minFilter=T.LinearFilter;map.wrapS=T.RepeatWrapping;map.needsUpdate=true
 return map
}
export function skyDome(scene,u){
 Object.assign(u,{panorama:{value:null},ready:{value:0}})
 const dome=new T.Mesh(new T.SphereGeometry(6200,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:u,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;
 uniform vec3 sky,sunDir;
 uniform sampler2D panorama;
 uniform float dusk,night,wet,ready;
 void main(){
  vec3 d=normalize(dir);
  float az=atan(d.z,d.x)-atan(sunDir.z,sunDir.x);
  float v=acos(clamp(d.y,0.,1.))*.63661977;
  vec3 hdr=texture2D(panorama,vec2(.596+az*.15915494,v)).rgb;
  vec3 day=hdr*vec3(.85,1.28,1.64);
  vec3 evening=hdr*vec3(.42,.41,.365);
  vec3 lit=mix(mix(day,evening,dusk),hdr*vec3(.38,.45,.51),wet);
  lit=mix(lit,hdr*vec3(.014,.024,.062),night);
  float f=ready*smoothstep(-.02,.075,d.y);
  vec3 c=mix(sky,lit,f);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`}))
 scene.add(dome)
 let last=''
 return (cam,m)=>{
  dome.position.copy(cam.position)
  const name=['night','sunset','overcast','48d','night'][m]
  if(name===last)return
  last=name;u.ready.value=0
  skyFile(name).then(map=>{
   if(last!==name){map.dispose();return}
   u.panorama.value?.dispose();u.panorama.value=map;u.ready.value=1
  }).catch(console.warn)
 }
}

// A fixed directional depth pass covers the monument, terraces and central gardens.
// It only runs when the daylight direction changes, never once per frame.
export function squareShadows(scene,u){
 const vp=new T.Matrix4(),view=new T.OrthographicCamera(-108,108,108,-108,1,520)
 const depth=new T.MeshDepthMaterial({side:T.DoubleSide})
 const center=new T.Vector3(-88,3,32)
 Object.assign(u,{lightVP:{value:vp},depthMap:{value:null},shadowStep:{value:0}})
 let key='',target
 return (renderer,m,q,phone)=>{
  if(!renderer||m===0||m===4||q===0){u.shadowStep.value=0;key='';return}
  const size=phone?1024:q===2?3072:2048
  if(key===m+'-'+size)return
  if(!target||target.width!==size){
   target?.dispose()
   target=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)})
  }
  view.position.copy(center).addScaledVector(u.sunDir.value,260)
  view.lookAt(center);view.updateMatrixWorld()
  vp.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
  const hidden=[],old=renderer.getRenderTarget()
  for(const o of scene.children)if(o.visible&&!o.userData.bake){hidden.push(o);o.visible=false}
  try{
   scene.overrideMaterial=depth
   renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,view)
   key=m+'-'+size;u.depthMap.value=target.depthTexture;u.shadowStep.value=1/size
  }finally{
   scene.overrideMaterial=null;renderer.setRenderTarget(old)
   for(const o of hidden)o.visible=true
  }
 }
}
export const shadowGLSL=`
uniform mat4 lightVP;
uniform sampler2D depthMap;
uniform float shadowStep;
float shadeAt(vec3 world,vec3 n){
 if(shadowStep==0.)return 0.;
 vec3 p=(lightVP*vec4(world+n*.025,1.)).xyz*.5+.5;
 float rim=2.*max(abs(p.x-.5),abs(p.y-.5));
 if(rim>.999)return 0.;
 float hits=0.;
 float bias=.00008+shadowStep*.8*(1.-max(0.,dot(n,sunDir)));
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
  float d=texture2D(depthMap,p.xy+vec2(float(x),float(y))*shadowStep).r;
  hits+=smoothstep(bias,bias+.00016,p.z-d);
 }
 return (1.-smoothstep(.86,1.,rim))*hits/9.;
}`

