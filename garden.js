import {obstacleGrid} from './surface.js'
import {unpack} from './companion.js'
import {workshop} from './workshop.js'
import * as T from 'three'
import {batchStatic} from './interiors.js'
import {angling} from './angling.js'

export function garden(scene,W,data,save,ui){
 let house=null
 unpack('house-footprint').then(b=>house=obstacleGrid(b,8,-16,18,720)).catch(console.warn)
 const root=new T.Group(),staticParts=new T.Group(),shutter=new T.Group()
 scene.add(root);root.add(staticParts,shutter);root.position.set(W,2.64,0)
 const cube=new T.BoxGeometry(),round=new T.IcosahedronGeometry(.5,1),post=new T.CylinderGeometry(.38,.5,1,9)
 const materials=new Map()
 function piece(g,x,y,z,w,h,d,color,group=staticParts){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.75}))
  const o=new T.Mesh(g,materials.get(color))
  group.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
 }
 const box=(...a)=>piece(cube,...a)
 const iron=0x252e34,cedar=0x805237,stone=0x9b9180
 box(W/2,-.186,6.5,W-34,.2,88,0x546d3a)
 box(23,-.044,-6.94,15,.09,10.9,0x979487)
 box(24,-.042,15.2,15,.09,6.8,0x827d71)
 for(let i=0;i<36;i++)box(17+i*1.32,-.012,19.27,1.29,.08,1.94,stone)
 for(let i=0;i<11;i++)box(39.16,-.012,18-i*1.3,1.96,.08,1.27,stone)
 box(24,-.056,-18,20,.105,10,0x70757a)
 for(let i=0;i<20;i++)box(18+i*1.3,-.012,-9.7,1.26,.09,2.2,stone)
 for(let i=0;i<10;i++)box(42,-.012,-8.3+1.35*i,2.24,.09,1.29,stone)
 for(let s of [-1,1]){
  box(23,2,-18+s*4.14,10,.01+4,.24,stone)
  box(17.94,2,-18+s*3.73,.33,4,.91,iron)
  box(23,.014,-18+s*1.69,8,.021,.09,0xffd664)
  box(23,3.78,-18+s*1.59,8,.059,.16,0xf9ecbd)
 }
 box(28,2,-18,.23,4,8.5,iron);box(23,4.1,-18,10.65,.25,8.88,iron)
 for(let j=0;j<19;j++)box(17.68,3.91,-22+j*.45,.21,.69,.415,cedar)
 box(17.51,3.54,-18,.04,.062,7.92,0xffda93)
 for(let j=0;j<16;j++){
  box(18,.111+j*.22,-18,.085,.212,6.52,j===11?0x39586c:0x505762,shutter)
  box(17.95,.016+j*.22,-18,.026,.023,6.54,iron,shutter)
 }
 box(17.91,.72,-18,.12,.081,.69,0xdccfa8,shutter)
 for(let j=0;j<4;j++){
  box(27.3,.25+j*.49,-20.59,.98,.46,2.41,0x9d3429)
  box(26.79,.33+j*.49,-20.59,.07,.04,1.71,stone)
 }
 let open=!!data.garageOpen,lift=+open
 const detail=workshop(root,staticParts,box,piece,shutter)
 const trunks=[]
 const trees=[0,1,2].map(n=>{
  const map=new T.TextureLoader().load('grove-'+n+'.png');map.colorSpace=T.SRGBColorSpace
  return new T.SpriteMaterial({map,alphaTest:.36,transparent:false,color:0xb6c8a0})
 })
 const dock=48,water=new T.Mesh(new T.CircleGeometry(1,100),new T.ShaderMaterial({
  uniforms:{time:{value:0},sun:{value:1}},
  vertexShader:`varying vec2 st;varying vec3 wpos;
   void main(){
    st=position.xy;vec4 p=modelMatrix*vec4(position,1.);
    wpos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`uniform float time,sun;varying vec2 st;varying vec3 wpos;
  void main(){
   vec2 p=st*vec2(16.,13.);
   float r=length(p+vec2(5.7,0.));
   vec3 eye=normalize(cameraPosition-wpos);
   vec2 ripples=vec2(sin(p.x*2.8+p.y*1.8+time),cos(p.y*2.3-time*.74));
   vec2 t=p+.089*ripples+.058*cos(p.yx*5.1+time*.85);
   vec2 small=vec2(cos(t.x*26.+t.y*14.+time*1.76),sin(t.y*36.-t.x*19.+time*2.3));
   vec2 slope=.041*ripples+.028*small+.031*vec2(cos(t.x*13.+time*2.07),sin(t.y*11.-time));
   slope+=.067*sin(r*14.-time*6.)*exp(-r*.48);
   vec3 n=normalize(vec3(slope.x,1.,slope.y));
   vec3 refl=reflect(-eye,n);
   float edge=smoothstep(.79,1.,length(st));
   float fresnel=.038+.92*pow(1.-max(0.,dot(n,eye)),3.5);
   float sky=smoothstep(.093,.42,refl.y+.064*sin(18.*refl.z)+.054*sin(39.*refl.z));
   vec3 light=mix(vec3(.041,.094,.062),vec3(.49,.7,.85),sky);
   float rippleSun=pow(max(0.,dot(refl,normalize(vec3(.98,.22,-.33)))),334.);
   float caustic=pow(.5+.5*sin(3.*t.x+sin(t.y*8.+time)+time*.61),7.);
   vec3 deep=mix(vec3(.009,.051,.061),vec3(.074,.218,.178),.52+.29*ripples.x+.15*small.x);
   deep=mix(deep,vec3(.107,.132,.054)*(.76+caustic*.51),edge);
   vec3 col=mix(deep,light,fresnel)+rippleSun*vec3(1.77,1.49,1.);
   gl_FragColor=vec4(col*sun,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}))
 water.rotation.x=-Math.PI/2;water.position.set(58,.038,4);water.scale.set(16,13,1);root.add(water)
 let seed=174
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<153;j++){
  let a=j*2.4,x=58+16*Math.cos(a),z=4+13*Math.sin(a)
  if(x<44&&Math.abs(z-4)<2.46)continue
  piece(round,x,.086,z,1+rnd(),.37+rnd()*.47,1+rnd(),j%2?0x645e56:stone).rotation.y=a
  for(let k=0;k<4;k++)piece(post,x+rnd()-.5,.44,z+rnd()-.5,.061,.48+rnd(),.055,0x717c34).rotation.z=rnd()-.5
  if(j%6===0){
   let X=x+3.2*Math.cos(a),Z=z+3.2*Math.sin(a)
   if(X<46||Math.abs(Z+9)<2)continue
   trunks.push([X,Z])
   piece(post,X,2,Z,.48,4,.48,0x493525)
   const crown=new T.Sprite(trees[Math.floor(rnd()*3)]),h=8+5*rnd()
   crown.scale.set(h,h,1);crown.position.set(X,h*.45,Z);root.add(crown)
  }
 }
 const pad=new T.CylinderGeometry(.5,.48,.05,14,1,false,.18,5.95)
 for(let j=0;j<120;j++){
  const a=j*2.399,r=.67+rnd()*.29,x=58+16*Math.cos(a)*r,z=4+13*Math.sin(a)*r
  if(x<50&&Math.abs(z-4)<5)continue
  const d=.16+rnd()*.36
  piece(pad,x,.054,z,d,.47,d,j%3?0x537737:0x718940).rotation.y=a
  if(j%6===0)for(let k=0;k<7;k++){
   const angle=k*6.28/7
   piece(round,x+.061*Math.cos(angle),.106,z+.061*Math.sin(angle),.089,.116,.093,k%2?0xec978f:0xffdcda)
  }
 }
 for(let i=0;i<23;i++)box(41+i*.33,.11,4,.318,.16,3.64,i%2?0x805435:0x925f41)
 for(let i=0;i<3;i++)for(let s of [-1,1])piece(post,42+i*2.83,.36,4+s*1.82,.24,.82,.24,cedar)
 batchStatic(staticParts);batchStatic(shutter);shutter.matrixAutoUpdate=true
 const fishing=angling(root,dock,data,save,ui)
 const atDoor=(x,z)=>Math.abs(x-W-19)<10&&Math.abs(z+18)<6.2
 const atLake=(x,z)=>Math.hypot(x-W-46,z-4)<4.6
 function toggle(x,z,park,r){
  if(open&&[[x,z,r],[park?.x,park?.z,2.8]].some(([u,v,d])=>Math.abs(u-W-18)<d+.22&&Math.abs(v+18)<4+d))return 'Đang có người hoặc xe dưới cửa'
  data.garageOpen=open=!open;save()
  return open?'Đang mở cửa':'Đang đóng cửa'
 }
 function allowed(u,z,r,walk){
  const x=u-W
  if(x<13||x>W-13||z<-41||z>54)return null
  if(x>17.73-r&&x<28.3+r&&Math.abs(z+18)<4.34+r){
   const side=Math.abs(z+18)
   if(side>3.99-r||x>27.77-r)return false
   if(Math.abs(x-18)<.24+r&&(lift<.98||side>3.24-r))return false
   if(x>26.45-r&&z<-19.18+r)return false
   if(x>24.32-r&&z>-15.48-r)return false
   return true
  }
  if((house&&house(x,z,r))||(x>17-r&&x<30.4+r&&z>-.66-r&&z<10.06+r))return false
  if(x<17||x>W-17||z< -37||z>50)return null
  // Use physical obstacles across the entire block, including on the grass.
  for(const [tx,tz] of trunks)if((x-tx)**2+(z-tz)**2<(r+.24)**2)return false
  if(!walk)return ((x-58)/(16.55+r))**2+((z-4)/(13.55+r))**2>1
  if(Math.abs(z-4)<1.57&&x<48.25)return true
  if(Math.abs(x-42)<1.08&&z>=-10.8&&z<=4.9)return true
  return ((x-58)/16.4)**2+((z-4)/13.4)**2>1
 }
 function update(dt,t,x,z,mode){
  root.visible=Math.abs(x-W)<305&&Math.abs(z)<305
  detail(x-W,z,mode)
  if(!root.visible)return
  lift=T.MathUtils.clamp(lift+(open?.69:-.69)*dt,0,1)
  shutter.scale.y=1-.99*lift;shutter.position.y=3.49*lift
  water.material.uniforms.time.value=t;water.material.uniforms.sun.value=[.25,.74,.66,1,.21][mode]
  fishing.animate(dt,t)
 }
 return {update,atDoor,atLake,toggle,allowed,fishing,
 ground:(u,z)=>{
  const x=u-W
  if(x>41&&x<48.3&&Math.abs(z-4)<1.8)return 2.84
  if(x<34&&Math.abs(z+18)<5)return 2.67
  if(x<43&&Math.abs(z+9.7)<1.18||Math.abs(x-42)<1.12&&z>=-10.8&&z<=4.9||x<65&&Math.abs(z-19.27)<1.02||Math.abs(x-39.16)<1&&z>4.3&&z<19)return 2.675
  if(x<32&&z>=-12.5&&z<18.6)return 2.648
  return x<43.5&&z>=-8&&z<18?2.62:2.565
 },
 get ready(){return lift>.99},get open(){return open}}
}
