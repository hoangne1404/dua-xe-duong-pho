import * as T from 'three'
import {phone} from './touch.js'
const species=[
 ['Cá chép',0xb78a48,0x9a4b20,.26,1.2,4.8,136],
 ['Cá rô phi',0x829887,0x52535b,.32,.35,1.9,105],
 ['Cá trắm',0x7e947d,0x4b6551,.19,1.6,6.7,152],
 ['Cá koi',0xf9ecd3,0xea5825,.22,.8,3.3,238],
 ['Cá diếc',0xb2bcca,0x909aab,.28,.16,.75,128],
 ['Cá lóc',0x827a56,0x4c4225,.16,.6,3.7,165]
]
function mesh(parent,geo,color,x,y,z,w=1,h=1,d=1){
 const m=typeof color==='number'?new T.MeshStandardMaterial({color,roughness:.49}):color
 const o=new T.Mesh(geo,m);o.scale.set(w,h,d);o.position.set(x,y,z);parent.add(o);return o
}
const sphere=new T.SphereGeometry(1,24,14),shaft=new T.CylinderGeometry(1,1,1,16)
const oval=(g,...a)=>mesh(g,sphere,...a)
function fish(id){
 const [,tone,fin,fat]=species[id],g=new T.Group(),tail=new T.Group()
 const long=id===5,deep=id===1||id===4
 const profile=long?
  [[.012,-.522],[.049,-.501],[.077,-.452],[.088,-.384],[.1,-.26],[.108,-.162],[.107,-.025],[.095,.146],[.073,.267],[.049,.365],[.044,.414],[.014,.438]]:
  [[.008,-.522],[.039,-.495],[.089,-.424],[.13,-.34],[fat*.64,-.211],[fat*.675,-.064],[fat*.56,.114],[fat*.38,.237],[fat*.211,.337],[.043,.405],[.019,.433]]
 const contour=new T.SplineCurve(profile.map(([x,y])=>new T.Vector2(x,y)))
 const geom=new T.LatheGeometry(contour.getPoints(38),36)
 geom.rotateZ(-Math.PI/2)
 const xyz=geom.attributes.position
 for(let i=0;i<xyz.count;i++){
  const x=xyz.getX(i),y=xyz.getY(i),dorsal=y>0?1:.86
  xyz.setY(i,y*dorsal+.014*Math.sin(6.4*x)+.006)
  xyz.setZ(i,xyz.getZ(i)*(long?1.23+.47*T.MathUtils.smoothstep(-x,.18,.48):deep?.89:1))
 }
 geom.computeVertexNormals()
 const wave={value:0}
 const material=new T.MeshStandardMaterial({color:tone,roughness:.29,metalness:.24,side:T.DoubleSide})
 material.onBeforeCompile=s=>{
  s.uniforms.wave=wave
  s.vertexShader='uniform float wave;varying vec3 flank;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflank=position;transformed.z+=wave/.61*smoothstep(-.06,.43,position.x);')
  s.fragmentShader='varying vec3 flank;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=vec2(flank.x-.73*flank.y*flank.y,flank.y+.021*sin(7.*flank.x))*vec2(37.,52.);
   float back=smoothstep(-.11,.135,flank.y);
   float sheen=abs(dot(normalize(vViewPosition),normalize(vNormal)));
   diffuseColor.rgb*=mix(vec3(1.36,1.22,1.05),vec3(.25,.31,.27),back);
   p.x+=.5*mod(floor(p.y),2.);
   vec2 node=fract(p)-vec2(.28,.5);
   float arc=length(node*vec2(.85,1.));
   float mask=smoothstep(-.3,-.23,flank.x)*(1.-smoothstep(.307,.41,flank.x));
   float flash=pow(max(0.,1.-abs(arc-.394)*13.),2.)*max(0.,node.y+.19);
   float glint=.5+.5*sin(dot(floor(p),vec2(71.2,34.87)));
   diffuseColor.rgb+=vec3(.35,.4,.44)*mask*(flash+glint*.061);
   diffuseColor.rgb+=vec3(.04,.064,.089)*pow(1.-clamp(sheen,0.,1.),2.2);
   float scales=1.-.24*smoothstep(.41,.61,arc)+.23*exp(-120.*pow(abs(arc-.37),2.));
   scales=mix(1.,scales,smoothstep(-.30,-.23,flank.x));
   float blot=sin(flank.x*28.+sin(flank.y*38.))+sin(flank.y*31.);
   ${id===3?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.097,.014),smoothstep(.13,.2,blot));':id===1||id===5?'diffuseColor.rgb*=.8+.19*sin(47.*flank.x+flank.y*6.);':''}
   diffuseColor.rgb=mix(diffuseColor.rgb*scales*(1.16-2.9*flank.y),vec3(.83,.81,.67),smoothstep(.02,.19,-flank.y));
   float gill=flank.x+.27+2.4*flank.y*flank.y;
   float cheek=1.-smoothstep(.062,.125,abs(flank.y));
   diffuseColor.rgb*=1.+cheek*(.37*exp(-abs(gill+.011)*156.)-.53*exp(-abs(gill)*206.));
   float stripe=flank.y-.024+.20*flank.x*flank.x;
   diffuseColor.rgb+=vec3(.17,.22,.27)*exp(-abs(stripe)*26.)*smoothstep(-.33,-.17,flank.x);
   diffuseColor.rgb+=vec3(.14,.18,.2)*exp(-abs(flank.y-.073+flank.x*flank.x*.39)*54.)*smoothstep(.41,.64,arc);
   diffuseColor.rgb*=1.-.62*exp(-abs(flank.y+.018-(flank.x+.51)*.14)*271.)*(1.-smoothstep(-.51,-.425,flank.x));
   diffuseColor.rgb*=1.-.35*smoothstep(.07,.143,flank.y);
   ${id===5?'diffuseColor.rgb*=.55+.47*smoothstep(-.6,.52,blot);':id===2?'diffuseColor.rgb*=1.-.28*smoothstep(.32,.48,arc);':''}
  `)
 }
 material.customProgramCacheKey=()=>'flank'+id
 mesh(g,geom,material,0,0,0,1,1,.61)
 function sail(parent,pts,z){
  const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  const o=mesh(parent,new T.ShapeGeometry(shape),fin,0,0,z);o.material.side=T.DoubleSide
  // The fin rays fan out from the root; glassy edges let the water show through.
  const uv=o.geometry.attributes.uv,v=o.geometry.attributes.position
  for(let i=0;i<v.count;i++)
   uv.setXY(i,v.getX(i)-pts[0][0],v.getY(i)-pts[0][1])
  o.material.transparent=true;o.material.depthWrite=false;o.material.forceSinglePass=true
  const onBody=parent===g
  o.material.customProgramCacheKey=()=>onBody?'body-fin':'tail-fin'
  o.material.onBeforeCompile=s=>{
   if(onBody){
    s.uniforms.wave=wave
    s.vertexShader='uniform float wave;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z+=wave*smoothstep(-.06,.43,position.x);')
   }
   s.vertexShader='varying vec2 web;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nweb=uv;')
   s.fragmentShader='varying vec2 web;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float spoke=pow(max(0.,cos(atan(web.y,web.x)*84.)),6.);
    float edge=smoothstep(.05,.217,length(web));
    diffuseColor.rgb*=.69+edge*.69+spoke*.24;
    diffuseColor.rgb+=vec3(.21,.159,.104)*spoke;
    diffuseColor.a=.93-.35*edge+.13*spoke;
   `)
  }
  return o
 }
 tail.position.x=.4;g.add(tail)
 sail(tail,long||id===1?[[0,0],[0,.037],[.067,.088],[.127,.105],[.167,.094],[.192,.062],[.204,.018],[.201,-.036],[.182,-.074],[.142,-.095],[.085,-.089],[0,-.041]]:[[0,0],[.008,.035],[.113,.119],[.211,.154],[.17,.047],[.136,0],[.164,-.051],[.203,-.149],[.104,-.105],[.008,-.035]],0)
 if(long){
  sail(g,[[-.199,.071],[-.165,.132],[-.113,.145],[.036,.156],[.184,.148],[.283,.132],[.372,.098],[.397,.063],[.312,.052],[.103,.045]],0)
  sail(g,[[.016,-.065],[.066,-.117],[.192,-.129],[.296,-.103],[.373,-.069],[.388,-.046],[.322,-.031]],0)
 }else sail(g,[[-.18,fat*.43],[-.129,fat*.75],[-.078,fat*.98],[-.062,fat*1.01],[.05,fat*.86],[.129,fat*.78],[.221,fat*.69],[.265,fat*.56],[.271,.069],[.203,.041]],0)
 for(let s of [-1,1]){
  const depth=long?.073:.061,eye=new T.Group()
  eye.position.set(long?-.411:-.38,.037,s*depth);eye.scale.setScalar(long?.59:deep?.88:.77);g.add(eye)
  oval(eye,0x352919,0,0,0,.038,.037,.014)
  oval(eye,0xb79955,0,0,s*.005,.033,.032,.015)
  oval(eye,0x10161a,-.004,0,s*.014,.024,.023,.012)
  oval(eye,0xffffff,-.013,.01,s*.025,.005,.006,.003)
  const f=sail(g,[[-.25,.014],[-.17,-.089],[-.081,-.136],[-.068,-.092],[-.094,-.034],[-.165,-.009]],s*.09);f.rotation.x=-s*.52
  if(!long)sail(g,[[.028,-fat*.45],[.119,-fat*.89],[.14,-fat*.73],[.118,-fat*.45]],s*.036)
 }
 oval(g,fin,-.517,-.007,0,.015,.009,.031)
 oval(g,0x674533,-.512,-.018,0,.011,.005,.024)
 if(id===0||id===3)for(let side of [-1,1]){
  const whisker=new T.QuadraticBezierCurve3(new T.Vector3(-.503,-.017,side*.019),new T.Vector3(-.499,-.079,side*.051),new T.Vector3(-.418,-.064,side*.086))
  mesh(g,new T.TubeGeometry(whisker,8,.0025,5,false),0x987141,0,0,0)
 }
 return {g,tail,wave}
}
export function angling(root,dock,data,save,ui){
 const rod=new T.Group(),lineRig=new T.Group()
 root.add(rod,lineRig);rod.visible=lineRig.visible=false
 const grip=new T.Group();rod.add(grip)
 const iron=0x20232d,gold=0xd8a753,leather=0x353844
 mesh(rod,new T.CylinderGeometry(.006,.019,2.72,16),iron,0,1.43,0)
 for(let j=0;j<9;j++){
  const y=.28+j*.302
  mesh(rod,shaft,j%2?gold:0xdb4733,0,y,0,.022-j*.0018,.049,.022-j*.0018)
  mesh(rod,new T.TorusGeometry(.021,.004,6,14),iron,0,y,.027).rotation.x=Math.PI/2
 }
 mesh(grip,shaft,0x8b653e,0,0,0,.033,.59,.033)
 mesh(grip,shaft,iron,0,-.268,0,.036,.061,.036)
 for(const y of [-.25,-.226,.226,.25])mesh(grip,shaft,gold,0,y,0,.035,.008,.035)
 const spool=mesh(grip,shaft,iron,0,.095,.09,.077,.075,.077)
 spool.rotation.z=Math.PI/2
 const crank=new T.Group();crank.position.set(-.087,.095,.09);grip.add(crank)
 mesh(crank,shaft,gold,0,.044,0,.012,.121,.012)
 oval(crank,iron,-.034,.101,0,.049,.019,.026)
 for(let s of [-1,1]){
  const hand=new T.Group()
  if(s===1){grip.add(hand);hand.position.set(.052,-.05,0)}
  else{crank.add(hand);hand.position.set(-.077,.102,0)}
  oval(hand,leather,0,0,0,.062,.103,.059)
  for(let k=0;k<4;k++)oval(hand,iron,-s*.05,.056-.032*k,-.037,.061,.019,.027)
  oval(hand,0x4a505c,-s*.05,.033,.035,.06,.024,.021).rotation.z=s*.57
  const sleeve=mesh(rod,shaft,0x162338,0,0,0,.063,.29,.067)
  sleeve.userData.arm=hand;sleeve.userData.side=s
  oval(hand,0x25262b,s*.026,-.081,0,.075,.028,.072).rotation.z=s*.38
  oval(hand,0xab432c,s*.028,-.073,0,.076,.009,.073).rotation.z=s*.38
 }
 const floater=new T.Group();lineRig.add(floater)
 oval(floater,0xec4022,0,.045,0,.058,.115,.058)
 mesh(floater,shaft,0xffffff,0,.03,0,.061,.044,.061)
 mesh(floater,shaft,0xffce4e,0,.207,0,.013,.18,.013)
 const ring=mesh(lineRig,new T.RingGeometry(.94,1,48),new T.MeshBasicMaterial({color:0xcaf6fc,transparent:true,opacity:.5,side:T.DoubleSide}),0,.064,0)
 ring.rotation.x=-Math.PI/2
 const points=Array.from({length:24},()=>new T.Vector3())
 const line=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xe5effa,transparent:true,opacity:.78}))
 line.frustumCulled=false;lineRig.add(line)
 const shoal=species.map((_,i)=>{
  const f=fish(i);root.add(f.g);return f
 })
 const $=id=>document.getElementById(id)
 if(!Array.isArray(data.basket))data.basket=[]
 let stage='',t=0,wait=0,dist=6,aim=0,id=0,pull=0,tension=0,kg=0,price=0,msg='',age=0
 const total=()=>data.basket.reduce((n,f)=>n+f.price,0)
 function begin(s){stage=s;t=0;rod.visible=lineRig.visible=!!s}
 function key(code){
  if(code==='KeyV'&&(!stage||['ready','land','lost'].includes(stage))){msg='';begin(stage?'':'ready');return}
  if(code==='KeyE'||code==='KeyV'){begin('');return}
  if(code==='KeyB'&&['ready','land','lost'].includes(stage)){
   const n=total()
   if(n){data.gold=Math.min(Number.MAX_SAFE_INTEGER,data.gold+n);data.basket=[];ui();save()}
   msg=n?'Đã bán cá   +'+n+' vàng':'Giỏ đang trống';begin('ready');return
  }
  if(code!=='Space')return
  if(['ready','land','lost'].includes(stage)){
   if(data.basket.length>=60){msg='Giỏ đầy • B bán cá';begin('ready');return}
   id=Math.floor(Math.random()*species.length);const sp=species[id]
   kg=+(sp[4]+(sp[5]-sp[4])*Math.random()).toFixed(2);price=Math.round(kg*sp[6])
   wait=1.55+Math.random()*2.72;pull=0;tension=.42;msg='';begin('cast')
  }else if(stage==='bite')begin('reel')
  else if(stage==='wait'){msg='Giật cần quá sớm';begin('lost')}
 }
 function animate(dt,sim){
  t+=dt;age=sim
  for(let i=0;i<shoal.length;i++){
   const {g,tail,wave}=shoal[i],a=sim*(.32+i*.014)+i*1.04
   g.position.set(57+Math.cos(a)*(4+i*.68),.048+.016*Math.sin(sim*1.74+i),4+Math.sin(a)*5)
   g.rotation.set(0,Math.atan2(5*Math.cos(a),(4+i*.68)*Math.sin(a)),0)
   g.scale.setScalar(.48+.04*i)
   const phase=sim*(i===id&&stage==='reel'?15:6.2)+i*1.9
   wave.value=.047*Math.sin(phase)
   tail.position.z=wave.value;tail.rotation.y=.47*Math.sin(phase+1.5)
  }
 }
 function view(camera,keys,dt){
  if(!stage)return
  if(stage==='ready'){
   dist=T.MathUtils.clamp(dist+dt*3*(+!!keys.KeyW- +!!keys.KeyS),3,13)
   aim=T.MathUtils.clamp(aim+dt*.63*(+!!keys.KeyD- +!!keys.KeyA),-.55,.55)
  }
  if(stage==='cast'&&t>.81)begin('wait')
  if(stage==='wait'&&t>wait)begin('bite')
  if(stage==='bite'&&t>2.15){msg='Cá đã nhả mồi';begin('lost')}
  if(stage==='reel'){
   tension=T.MathUtils.clamp(tension+dt*((keys.Space?.38:-.57)+.19*Math.sin(t*5)),0,1)
   pull+=dt*(keys.Space?.41/(1+kg*.15):-.043)
   if(keys.Space)crank.rotation.x-=dt*8
   if(tension>=1||tension<=0&&t>1){msg=tension?'Đứt dây':'Dây chùng, cá thoát';begin('lost')}
   else if(pull>=1){data.basket.push({id,kg,price});save();begin('land')}
  }
  const caught=stage==='land',cast=stage==='cast',fight=stage==='reel'
  const f=cast?T.MathUtils.smoothstep(t,0,.81):fight?1-pull:1
  const a=aim+Math.sin(age*3)*(fight?.076:.002),d=1.1+(dist-1.1)*f
  const base=root.position
  camera.position.set(base.x+dock-.46,base.y+1.78,base.z+4)
  camera.lookAt(base.x+dock+4,base.y+(caught?1:.36),base.z+4+Math.sin(aim)*2.68)
  camera.fov=60;camera.updateProjectionMatrix()
  const tip=new T.Vector3()
  rod.position.set(dock+.25,1.435,4+.29+Math.sin(aim)*.32)
  grip.rotation.y=1.35
  const bend=cast?Math.sin(t*5)*.88:fight?tension*.38:.048*Math.sin(age*2)
  rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(1,.018+bend,Math.sin(a)+(caught?.36:-.12)).normalize())
  rod.updateMatrixWorld(true)
  for(const sleeve of rod.children)if(sleeve.userData.arm){
   const {arm,side}=sleeve.userData
   const hand=arm.getWorldPosition(new T.Vector3())
   rod.worldToLocal(hand)
   const elbow=new T.Vector3(-.47,-.38,side*.31).applyQuaternion(rod.quaternion.clone().invert())
   sleeve.position.copy(hand).lerp(elbow,.5);sleeve.scale.y=hand.distanceTo(elbow)*1.026
   sleeve.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),elbow.sub(hand).normalize())
  }
  tip.set(0,2.77,.03).applyQuaternion(rod.quaternion).add(rod.position)
  floater.position.set(dock+d*Math.cos(a),.115+Math.sin(age*5)*.022+(cast?Math.sin(t*3.87)*1.3:stage==='bite'?-.119:0),4+d*Math.sin(a))
  const target=floater.position
  ring.position.set(target.x,.074,target.z);ring.scale.setScalar(.15+age%.94*(fight?1.1:.42))
  ring.material.opacity=.62*(1-age%.94)
  floater.visible=ring.visible=stage!=='ready'&&stage!=='lost'&&!caught
  if(caught||fight){
   const g=shoal[id].g
   if(caught){g.position.set(dock+1.03,1.46+.034*Math.sin(age*4),3.67+Math.sin(aim)*.92);g.rotation.set(.07+.09*Math.sin(age*5),Math.PI/2+.17*Math.sin(age*3.2),-.18+.055*Math.sin(age*4.3),'YXZ');g.scale.setScalar(.68+kg*.058)
    target.set(-.52,-.01,0).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position)}
   else{g.position.copy(target);g.rotation.y=.41*Math.sin(age*5)}
  }
  line.visible=caught||floater.visible
  const attr=line.geometry.attributes.position
  points.forEach((p,i)=>{
   const u=i/(points.length-1);p.lerpVectors(tip,target,u);p.y-=Math.sin(Math.PI*u)*(fight?.03:.21)
   attr.setXYZ(i,p.x,p.y,p.z)
  })
  attr.needsUpdate=true
  $('race').textContent=caught?species[id][0]+'  ·  '+kg+' kg  ·  '+price+' vàng':fight?'Kéo '+Math.floor(pull*100)+'%   /   Căng dây '+Math.round(tension*100)+'%':stage==='bite'?(phone?'Cá cắn!  Chạm để giật cần':'Cá cắn!   Space giật cần'):stage==='wait'?'Nhìn phao…':cast?'Thả mồi':msg||'Ao sau nhà  ·  '+dist.toFixed(1)+' m'
  $('info').textContent='Giỏ '+data.basket.length+'/60   ·   '+total()+' vàng'
  $('fuel').textContent=phone?(fight?'Giữ để kéo, nhả để giảm căng':''):fight?'Giữ Space kéo, thả để giảm căng':'WASD ngắm  ·  Space thả / giật  ·  B bán  ·  V rời'
  $('speed').textContent=$('unit').textContent=''
 }
 return {animate,key,view,get active(){return !!stage},get stage(){return stage}}
}
