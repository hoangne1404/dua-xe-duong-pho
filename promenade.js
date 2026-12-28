import * as T from 'three'

const foliage=[]
export function treeCards(scene,num,u,type=num===2520?1:num===13428?2:0){
 const tex=foliage[type]??=new T.TextureLoader().load('grove-'+type+'.png')
 tex.colorSpace=T.SRGBColorSpace
 const material=new T.ShaderMaterial({
  uniforms:{...u,grove:{value:tex}},
  vertexShader:`varying vec2 st;varying float haze,tint;
  uniform float fog,tm;
  void main(){
   vec3 right=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));
   vec3 p=instanceMatrix[3].xyz;
   st=uv;
   tint=.76+.43*fract(dot(p.xz,vec2(.3283,.1337)));
   p+=right*(position.x+.006*uv.y*sin(tm*1.1+p.z))*instanceMatrix[0][0];
   p.y+=position.y*instanceMatrix[1][1];
   haze=distance(p,cameraPosition)*fog;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`varying vec2 st;varying float haze,tint;
  uniform sampler2D grove;
  uniform vec3 sky;
  uniform float dusk,night,wet;
  void main(){
   vec4 a=texture2D(grove,st);
   if(a.a<.32)discard;
   vec3 c=a.rgb*tint*mix(vec3(.59,.91,.72),vec3(.4,.51,.66),dusk)*(1.-.82*night-.21*wet);
   gl_FragColor=vec4(mix(c,sky,1.-exp(-haze*haze)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(),material,num)
 mesh.frustumCulled=false;scene.add(mesh)
 const a=mesh.instanceMatrix.array
 function place(i,x,y,z,w,h){
  const j=i*16
  a[j]=w;a[j+5]=h;a[j+12]=x;a[j+13]=y+h*.46;a[j+14]=z
 }
 return {place,set(i,e,k){
  const h=Math.abs(e[k+5])*15.5
  place(i,e[k+12],e[k+13],e[k+14],h,h)
 },flush(n){mesh.count=n;mesh.instanceMatrix.clearUpdateRanges();if(n){mesh.instanceMatrix.addUpdateRange(0,n*16);mesh.instanceMatrix.needsUpdate=true}}}
}

function art(w,h,bg,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const b=c.getContext('2d');b.fillStyle=bg;b.fillRect(0,0,w,h)
 b.textAlign='center';b.textBaseline='middle'
 paint(b)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.84,side:T.DoubleSide})
}
function star(b,x,y,r){
 b.fillStyle='#ffde29';b.beginPath()
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5,R=(i%2?.382:1)*r
  b.lineTo(x+R*Math.sin(a),y-R*Math.cos(a))
 }
 b.closePath();b.fill()
}

export function promenade(scene,u,grove){
 const group=new T.Group();group.rotation.y=-.189025501;group.userData.bake=true;scene.add(group)
 let seed=7031
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const layers=[0,1,2].map(i=>treeCards(scene,420,u,i)),counts=[0,0,0]
 function tree(x,y,z,w,h,i){
  if(y<1)grove.add(x*.98219-z*.1879,x*.1879+z*.98219,.31)
  layers[i].place(counts[i]++,x*.98219-z*.1879,y,x*.1879+z*.98219,w,h)
 }
 for(let i=0;i<318;i++){
  let x=-141-rand()*77,z=rand()*408-170,h=9+rand()*14
  tree(x,.1,z,h*(.83+rand()*.3),h,i%3)
 }
 const boxes=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,12),vase=new T.CylinderGeometry(.5,.32,1,16),bush=new T.IcosahedronGeometry(.5,1)
 const obstacles=[]
 const groups=new Map(),m=new T.Matrix4()
 function add(geo,x,y,z,w,h,d,color,rot=0){
  if(!groups.has(geo))groups.set(geo,[])
  m.makeRotationX(rot);m.scale(new T.Vector3(w,h,d));m.setPosition(x,y,z)
  groups.get(geo).push([m.clone(),new T.Color(color)])
 }
 const sign=art(4096,192,'#c0e9ea',b=>{
  b.fillStyle='#b6151d';b.font='900 143px Arial'
  b.fillText('CHỦ TỊCH HỒ CHÍ MINH VĨ ĐẠI SỐNG MÃI TRONG SỰ NGHIỆP CỦA CHÚNG TA !',2048,103,3950)
 })
 const cloth=art(384,256,'#ed0a12',b=>star(b,192,128,75))
 const pennant=art(192,512,'#da1418',b=>{
  b.strokeStyle='#f5b638';b.lineWidth=10;b.strokeRect(2,2,188,508)
  star(b,96,96,55);b.font='900 78px Arial';b.fillText('2-9',96,207)
  b.font='bold 29px Arial';b.fillText('VIỆT NAM',96,310)
  for(let i=0;i<3;i++)b.fillRect(35+i*8,350+i*19,122-16*i,6)
 })
 function board(mat,w,h,x,y,z){
  const obj=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  obj.rotation.y=Math.PI/2;obj.position.set(x,y,z);group.add(obj)
 }
 board(sign,59.25,2.5,-103.83,5.91,-14.5)
 const flagGeo=new T.PlaneGeometry(2.65,1.77,18,7)
 const fabrics=new T.InstancedMesh(flagGeo,cloth,28)
 group.add(fabrics)
 cloth.onBeforeCompile=s=>{
  s.uniforms.wind=u.tm
  s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   float a=wind*3.3-uv.x*6.5+instanceMatrix[3].z*.27;
   vec3 transformed=vec3(.15*uv.x+uv.x*(.31*sin(a)+.085*sin(2.8*a+uv.y*4.)),position.y+uv.x*(.17*sin(a*.83)-.36),-uv.x*2.52+.12*uv.x*sin(a*1.4));
  `)
 }
 for(let i=0;i<14;i++){
  const z=13.54-i*4.3
  add(cyl,-104.3,10.02,z,.087,9.1,.087,0xb9c1c3)
  fabrics.setMatrixAt(i,m.makeTranslation(-104.3,14.01,z))
  fabrics.setMatrixAt(i+14,m.makeTranslation(-104.05,14.01,135.6-i*4.3))
 }
 for(const [x,z] of [[-23.39,82.38],[-23.27,57.96],[-22.88,33.36],[-22.62,9.90],[-22.61,-15.29],[-22.54,-39.71],[-23.31,108.84],[-23.39,133.84]]){
  for(let h of [.27,.37,.56,1.05,2.82,4.81,6.31])add(cyl,x,h,z,h<1?.37:.2,.087,h<1?.37:.2,0x959fa4)
  for(const s of [-1,1]){
   for(let t of [0,1]){
    const y=6.49+t*.81,k=s*(t?.425:.64)
    add(boxes,x,y,z+k*.5,.052,.045,Math.abs(k),0x99a2a3)
    add(cyl,x,y+.173,z+k,.046,.38,.046,0x798282)
    add(boxes,x,y+.235,z+k*.78,.044,.055,.26,0xbdc1bd)
    add(boxes,x,y+.116,z+k*.57,.037,.248,.043,0x909795)
   }
  }
  for(const dir of [-1,1])board(pennant,.56,1.63,x,3.82,z+dir*.39)
  for(const y of [3,4.65])add(boxes,x,y,z,.045,.045,1.47,0x987229)
 }
 function bonsai(x,z,r){
  obstacles.push([x,z,.59*r,.59*r])
  add(cyl,x,.225,z,r*1.04,.13,r*1.04,0x45271d)
  add(cyl,x,.24+.44*r,z,r*1.06,.048,r*1.06,0xe4a662)
  add(vase,x,.15+.33*r,z,r*1.12,.66*r,r*1.12,0x743829)
  add(cyl,x,.15+.65*r,z,1.22*r,.09*r,1.22*r,0xb2664c)
  add(cyl,x,.15+1.05*r,z,.11*r,r,.11*r,0x483727)
  for(let i=0;i<3;i++){
   const y=.15+(1.09+i*.36)*r,d=(1.6-i*.29)*r
   add(bush,x,y,z,d,.52*r,d,[0x214c22,0x346323,0x497826][i])
   for(let j=0;j<6;j++){
    const a=j*1.047+i*2.4
    add(bush,x+.32*d*Math.cos(a),y+.075*r,z+.32*d*Math.sin(a),.41*d,.41*r,.41*d,j%2?0x466721:0x395d1b)
   }
  }
 }
 for(const dir of [-1,1]){
  const z=46.46+dir*15.4
  obstacles.push([-83,z,.26,.26])
  add(cyl,-83,2.22,z,.35,4.2,.35,0x42392e)
  for(let i=-2;i<=2;i++){
   add(cyl,-83,3.4,z+i*.62,.13,3.7,.13,0x473828,i*.47)
   tree(-83+rand(),2.53,z+i*1.2,7.3,5.87-Math.abs(i)*.63,0)
  }
  for(let i=0;i<7;i++)bonsai(-84.5,46.46+dir*(6.3+i*2.5),.87+rand()*.32)
  for(let i=0;i<13;i++)bonsai(-78,46.46+dir*(25+i*5.4),1.05)
  for(let i=0;i<2;i++){
   const center=46.46+dir*(17+i*39),w=i?51:19
   obstacles.push([-81.4,center,.82,w/2])
   add(boxes,-81.4,.41,center,1.55,.5,w,0x9b5744)
   add(boxes,-81.4,.69,center,1.62,.09,w+.12,0xbb8e77)
   add(boxes,-81.4,.79,center,1.45,.23,w,0x295523)
   for(let j=0;j<w*7;j++)add(bush,-81.4+rand()*1.14-.57,.9+rand()*.13,center+(rand()-.5)*w,.46,.32,.48,j%3?0xec9612:0xd92a16)
  }
 }
 // Granite stair nosings and recessed footlights on the two tribunes.
 for(const z of [-14.36,108.255]){
  for(let j=0;j<7;j++){
   const x=-89.44-j*2.367,y=.77+j*.65
   add(boxes,x,y,z,.22,.071,64.9,0xd0cbc1)
   add(boxes,x+.025,y-.098,z,.13,.053,64.86,0x867b72)
   for(let k=-3;k<=3;k++)add(boxes,x+.103,y-.226,z+k*9.1,.086,.074,.48,0xffedcb)
  }
 }
 for(let i=0;i<96;i++){
  const a=i*Math.PI/48
  add(bush,-34.23+4.6*Math.cos(a),.43,46.48+4.6*Math.sin(a),.59,.52,.59,i%3?0xdc3970:0xffbd21)
 }
 for(const [geo,list] of groups){
  const material=new T.MeshStandardMaterial({roughness:.84})
  if(geo===bush){
   material.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 leafPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nleafPos=position+instanceMatrix[3].xyz;')
    s.fragmentShader='varying vec3 leafPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 seed=fract(floor(leafPos*51.)*vec3(.1031,.103,.0973));
     seed+=dot(seed,seed.yzx+33.);
     diffuseColor.rgb*=.55+.86*fract((seed.x+seed.y)*seed.z);
    `)
   }
  }
  const mesh=new T.InstancedMesh(geo,material,list.length)
  list.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c)})
  group.add(mesh)
 }
 layers.forEach((l,i)=>l.flush(counts[i]))
 function update(t,mode,q,cam){
  group.visible=cam.position.length()<690
  const e=mode===0||mode===4?.47:mode===1?.24:.04
  for(const mat of [sign,cloth,pennant]){mat.emissiveMap=mat.map;mat.emissive.setScalar(e)}
 }
 update.hit=(x,z,r)=>{
  if(x>0||x< -165||z< -135||z>160)return false
  const a=x*.98219+z*.1879,b=z*.98219-x*.1879
  if((a+34.23)**2+(b-46.48)**2<(5+r)**2)return true
  for(const o of obstacles)if(Math.abs(a-o[0])<o[2]+r&&Math.abs(b-o[1])<o[3]+r)return true
  return false
 }
 return update
}
