import * as T from 'three'

// Detailing is batched with the static structure. Floor light is baked in local space.
export function workshop(root,parts,box,piece,door){
 const graphite=0x212733,steel=0x697380,alloy=0xced1cb,red=0xb63224,amber=0xe5a54c
 const roller=new T.CylinderGeometry(.5,.5,1,16)
 for(const s of [-1,1]){
  const z=-18+s*4
  box(23,1.09,z,9.93,2.18,.09,graphite)
  box(23,1.38,z-s*.06,9.93,.115,.03,amber)
  box(23,1.54,z-s*.06,9.93,.039,.03,alloy)
  for(let i=0;i<6;i++)box(18.4+i*1.79,2,z-s*.097,.095,3.94,.086,steel)
  box(17.73,1.83,-18+s*3.79,.13,3.66,.81,graphite)
  box(17.66,1.84,-18+s*3.41,.05,3.6,.044,alloy)
  for(let k=0;k<7;k++)box(17.64,.19+k*.21,-18+s*3.8,.04,.092,.51,k%2?amber:steel)
  for(let i=0;i<8;i++){
   const x=18.38+i*1.23
   box(x,.036,-18+s*2.08,.58,.015,.094,alloy)
   box(x,3.76,-18+s*2.45,.096,.19,2.77,graphite)
  }
  box(23,.036,-18+s*1.685,8.6,.012,.047,amber)
  box(23,3.71,-18+s*1.6,8.7,.09,.21,steel)
  box(23,3.64,-18+s*1.6,8.5,.052,.145,0xfff4cd)
  box(18.24,3.41,-18+s*3.13,.13,.146,2.04,steel)
  box(20.95,3.41,-18+s*3.15,6.42,.146,.09,graphite)
  for(let i=0;i<4;i++)box(17.89,.35+i*.89,-18+s*2.93,.042,.095,.16,steel,door)
 }
 for(let i=0;i<13;i++)box(17.93,1.46+i*.095,-18,.04,.018,5.5,steel,door)
 box(17.92,1.38,-18,.044,.077,6.47,amber,door)
 box(17.92,.047,-18,.11,.09,6.47,graphite,door)
 box(23,3.9,-18,9.9,.15,8,graphite)
 box(27.78,2.04,-18,.13,3.84,7.91,steel)
 for(let j=0;j<13;j++)box(27.67,2,-21.8+j*.62,.12,3.8,.038,graphite)
 box(27.44,1.08,-18,.88,.09,3.06,amber)
 box(27.54,.53,-18,.59,1,3.01,graphite)
 box(27.52,2,-18,.11,1.54,3.04,0x31383e)
 box(27.38,2.8,-18,.44,.06,3.17,alloy)
 for(let j=0;j<12;j++){
  let h=.47-.019*j,z=-19.26+j*.22
  box(27.41,2.15,z,.055,h,.035,alloy)
  box(27.42,2.13-h/2,z,.09,.162,.077,j%3?red:amber)
  box(27.23,.74,z,.045,.039,.127,steel)
 }
 for(let j=0;j<4;j++){
  box(26.764,.23+j*.49,-20.59,.048,.34,2.28,red)
  box(26.72,.34+j*.49,-20.59,.066,.036,2.16,alloy)
 }
 box(27.27,2,-20.57,1.21,.072,2.53,graphite)
 const rubber=new T.TorusGeometry(.271,.107,8,28)
 for(let j=0;j<2;j++)for(let k=0;k<5;k++){
  const x=25.22+1.14*j,y=.135+k*.217
  piece(rubber,x,y,-14.72,1,1,1,0x171a1d).rotation.x=Math.PI/2
  for(let s of [-1,1])piece(roller,x,y+s*.052,-14.72,.74,.019,.74,0x26292b)
 }
 for(let i=0;i<2;i++){
  const x=25.22+i*1.14,z=-14.72
  piece(roller,x,1.06,z,.483,.14,.483,steel)
  piece(roller,x,1.14,z,.23,.06,.23,graphite)
 }
 // Drain grate at the threshold.
 box(17.6,.038,-18,.33,.026,6.7,graphite)
 for(let i=0;i<53;i++)box(17.6,.053,-21.22+i*.125,.3,.016,.028,steel)
 const light=new T.MeshBasicMaterial({color:0xfff1d4})
 const lit=(x,y,z,w,h,d)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),light);o.position.set(x,y,z);parts.add(o)
 }
 for(const s of [-1,1]){
  lit(23,3.597,-18+s*1.6,8.42,.033,.125)
  lit(17.59,2.44,-18+s*3.79,.048,1.42,.075)
 }
 lit(27.29,2.76,-18,.11,.034,3)
 lit(17.49,3.52,-18,.046,.042,7.91)
 const plaque=document.createElement('canvas');plaque.width=1536;plaque.height=160
 const c=plaque.getContext('2d')
 c.fillStyle='#171f2a';c.fillRect(0,0,1536,160)
 c.fillStyle='#ffb84f'
 for(let i=0;i<4;i++){
  c.save();c.translate(80+i*57,23);c.transform(1,0,-.36,1,0,0);c.fillRect(0,0,32,114);c.restore()
 }
 c.fillStyle='#f6f1e2';c.font='italic 900 104px Segoe UI';c.fillText('PIT   GARAGE',367,116,756)
 c.fillStyle='#ffbd52';c.fillText('01',1280,116)
 const logo=new T.CanvasTexture(plaque);logo.colorSpace=T.SRGBColorSpace;logo.anisotropy=4
 const label=new T.Mesh(new T.PlaneGeometry(6,.624),new T.MeshBasicMaterial({map:logo}))
 label.position.set(17.54,3.91,-18);label.rotation.y=-Math.PI/2;root.add(label)
 const map=new T.TextureLoader().load('bd-pave.jpg');map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 const slab=new T.Mesh(new T.PlaneGeometry(10,7.9),new T.ShaderMaterial({
  uniforms:{grain:{value:map},dark:{value:0}},
  vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform sampler2D grain;uniform float dark;
   void main(){
    vec2 p=abs(v);float n=texture2D(grain,v*.37).g;
    float seam=smoothstep(.002,.024,min(abs(fract(v.x*.6)-.5),abs(fract(v.y*.75)-.5)));
    float occl=smoothstep(0.,1.65,min(3.95-p.y,4.95-v.x));
    float marks=exp(-32.*pow(abs(p.y-.88),2.))*(.24+n*.52);
    vec3 floorCol=vec3(.19,.206,.22)*(.7+n*.8)*(.78+.22*seam)*(1.-marks);
    float reflection=exp(-pow(abs(p.y-1.62)*4.,2.))*(.28+n*.72);
    floorCol*=mix(.19,1.,occl)*(1.-.52*dark);
    floorCol+=vec3(.235,.22,.17)*reflection*occl;
    gl_FragColor=vec4(floorCol,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 slab.position.set(23,.008,-18);slab.rotation.x=-Math.PI/2;root.add(slab)
 const fill=new T.PointLight(0xffebce,0,9.6,2)
 fill.position.set(22.8,3.32,-18);root.add(fill)
 return (x,z,m)=>{
  const dark=m===0||m===4
  fill.intensity=(dark?26:14)*Math.max(0,1-Math.hypot(x-23,z+18)/55)
  slab.material.uniforms.dark.value=dark?1:0
 }
}
