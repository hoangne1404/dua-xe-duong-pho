import * as T from 'three'

// Model units are 1/32 m. Bake the faceted strips into one mesh per joint.
const group=(parent,x=0,y=0,z=0)=>{
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
function sculpt(root){
 const parts=new Map(),mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
 function quad(part,a,b,c,d,colour,gain=1){
  if(!parts.has(part))parts.set(part,{p:[],c:[]})
  const mesh=parts.get(part),rgb=new T.Color(colour).multiplyScalar(gain)
  for(const v of [a,b,c,c,d,a]){
   const light=1.055-.115*(v===c||v===d)-.08*(v===b||v===c)
   mesh.p.push(...v);mesh.c.push(rgb.r*light,rgb.g*light,rgb.b*light)
  }
 }
 // Each successive section gives the centre, width and depth of a lock or garment.
 function strip(part,colour,rows,shine=[]){
  let last
  rows.forEach(([x,y,z,w,d],i)=>{
   const r=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[x+a*w/2,y,z+b*d/2])
   if(last)for(let n=0;n<4;n++){
    const m=(n+1)%4
    quad(part,last[n],last[m],r[m],r[n],shine[i-1]||colour,[1,.61,.64,.79][n])
   }
   if(!i||i===rows.length-1)quad(part,...r,colour,i?.48:1.22)
   last=r
  })
 }
 function box(part,c,x,y,z,w,h,d){strip(part,c,[[x,y+h/2,z,w,d],[x,y-h/2,z,w,d]])}
 function build(){
  for(const [part,{p,c}] of parts){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geom.setAttribute('color',new T.Float32BufferAttribute(c,3))
   part.add(new T.Mesh(geom,mat))
  }
  parts.clear()
 }
 return {quad,strip,box,build}
}
function painting(parent,w,h,x,y,z,res=512){
 const canvas=document.createElement('canvas');canvas.width=res;canvas.height=Math.round(res*h/w)
 const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}))
 plane.position.set(x,y,z);parent.add(plane)
 ctx.scale(res/w,canvas.height/h)
 return {ctx,plane,update:()=>tex.needsUpdate=true}
}
function expressions(head){
 const {ctx:g,update}=painting(head,14,8,0,4.1,6.13)
 let last=''
 const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function line(c,w,...points){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath()
  for(const p of points)g.lineTo(...p)
  g.stroke()
 }
 return (mood,blink)=>{
  const key=mood+blink
  if(last===key)return
  last=key;g.clearRect(0,0,14,8)
  const happy=mood==='joy',grump=mood==='pout'
  for(const s of [-1,1]){
   g.save();g.translate(7,0);g.scale(s,1)
   let pink=g.createRadialGradient(4.4,5.64,.15,4.4,5.64,1.45)
   pink.addColorStop(0,'#ff809882');pink.addColorStop(1,'#ff879500')
   block(2.9,4,3.2,3.2,pink)
   for(let j=0;j<3;j++)line('#f08090',.102,[4+j*.39,5.42],[3.85+j*.39,5.91])
   if(happy||blink){
    line('#381c2b',.31,[1.9,4.64],[2.53,happy?3.91:4.64],[3.72,happy?3.74:4.64],[4.75,4.42],[5.1,4.22])
   }else{
    block(1.78,3.09,3.16,2.02,'#fffdfc')
    block(2.25,3.02,1.94,2.13,'#293336')
    block(2.36,3.32,1.71,1.72,'#507057')
    block(2.4,4.28,1.62,.75,'#8fac63')
    block(2.82,4.68,.82,.36,'#c0db87')
    block(2.88,3.26,.59,1.06,'#253839')
    block(3.79,3.38,.4,.4,'#fffefa')
    block(2.55,4.53,.18,.18,'#efffd1')
    line('#2e1926',.45,[1.43,3.38],[4.86,3.05],[5.51,2.8])
    line('#241321',.28,[4.47,3.18],[5.02,3.17],[5.02,4.53])
   }
   line('#772735',.16,[1.35,grump?3:happy?2.09:2.62],[2.46,2.23],[4.6,grump?1.33:1.96])
   g.restore()
  }
  if(happy){
   g.fillStyle='#962942';g.beginPath();g.arc(7,5.98,.65,0,Math.PI);g.fill()
   block(6.65,6.29,.7,.23,'#ff8197')
  }else if(grump)line('#aa5060',.13,[6.43,6.71],[6.82,6.41],[7.18,6.65],[7.54,6.43])
  else line('#ae5a69',.115,[6.64,6.69],[6.96,6.43],[7.34,6.68])
  update()
 }
}
function doll(root){
 const {strip,box,quad,build}=sculpt(root)
 const body=group(root),head=group(body,0,19.34,0),mane=group(head,0,5,-4.45),skirt=group(body,0,12.9),limbs=[]
 const skin=0xffe8e4,rose=0xf7cdcd,black=0x241a24,ink=0x19131e,wine=0x781528
 const hair=[0x951428,0xb51f35,0xc82a3c,0xdb3347,0xe74454]
 strip(head,skin,[[0,12,0,14.4,12.2],[0,1,0,14.4,12.2],[0,.1,0,13.3,11.96]])
 const face=expressions(head)
 box(head,0x991329,0,7,-1.1,15.7,12.3,12.6)
 box(head,hair[1],0,11.1,0,16.1,5.7,12.5)
 box(head,hair[2],0,13.4,0,13.9,2.77,10.1)
 box(head,hair[2],0,14.74,-.08,10.4,1.07,8.3)
 for(let i=0;i<7;i++){
  const x=(i-3)*2.15,h=14.85-Math.abs(i-3)*.38,z=6.55-Math.abs(i-3)*.21
  const tip=[4.1,5.46,6.7,4.69,6.12,5.82,3.83][i],shift=[.24,-.11,.57,1.23,.43,.79,-.12][i]
  const k=[1,2,1,2,3,2,1][i]
  strip(head,hair[k],[[x*.89,h,-.4,2.43,9.55],[x,h-1.12,z-1.23,2.38,3.22],[x-.2,11.32+i%3*.35,z,2.29,1.54],[x-.04,10.41+i%2*.56,z+.22,2.3,1.38],[x+.1,tip+1.24,z+.49,2.18,1.06],[x+shift,tip,z+.63,i===3?.95:.27,.68]], [hair[k],hair[k],hair[k+1],hair[k],hair[k-1]])
 }
 for(const s of [-1,1]){
  box(head,rose,s*7.16,3.4,3.54,1.42,2.8,1.39)
  box(head,skin,s*7.43,3.5,4.24,.71,1.69,.38)
  for(let j=0;j<5;j++){
   const a=j*1.256
   const tuft=group(head,s*(8.21+1.57*Math.sin(a)),9.31+1.88*Math.cos(a),-3.51)
   tuft.rotation.z=s*a*.53;box(tuft,hair[(j+1)%3],0,0,0,2.8,3.19,3.47)
  }
  strip(head,hair[1],[[s*6.7,12,2.39,2.1,5.23],[s*8,10.3,2.26,2.23,6],[s*8.28,6.37,2.4,2.49,5.6],[s*8.04,1.82,2.35,1.36,3.05],[s*8.8,.04,3.4,.68,2.4]], [hair[3],hair[2],hair[1],hair[0]])
  strip(head,hair[1],[[s*6.4,10.2,5.9,2.26,3.14],[s*6.51,6.1,6.44,2.17,2.1],[s*6.2,1.07,6.75,1.74,1.35],[s*5.64,-.91,6.47,1.33,1.14],[s*6.43,-2.27,6.18,.42,.72]], [hair[2],hair[1],hair[0],hair[1]])
  for(let j=0;j<4;j++){
   const x=s*(1.25+j*1.87),end=-17.6+j*.97,z=-1.7+j*.88
   strip(mane,[wine,hair[0],hair[1],hair[0]][j],[[x,6,z,4,5.5],[x*1.03,-3,z,4,4.7],[x*1.07,-9,z+.25,4.11,3.12],[x*1.24,end+2.6,z+.8,3.22,2.8],[x*1.13,end,z+1.52,1.21,1.97],[x*1.03,end-1.79,z+1.9,.28,.87]], [wine,0x771126,hair[j%2],0x911128,wine])
  }
  for(let j=0;j<2;j++){
   const y=-3.6-j*5.24
   strip(mane,hair[1],[[s*6.3,y,2,2.76,3.2],[s*7.81,y-3.4,2.23,2.42,2.99],[s*9.4,y-4.41,2.5,2.83,2.44],[s*11.7,y-3.51,2.4,.33,.95]],[hair[0],hair[2],hair[1]])
  }
  strip(mane,hair[1],[[s*6,-6,2,2.75,2],[s*7.53,-10,2,2.86,2.1],[s*10,-13,2.23,1.7,1.8],[s*10.4,-14.65,2.6,1.28,1.44],[s*9.46,-16.1,2.91,.23,.46]],[hair[2],hair[1],hair[0],wine])
 }
 box(body,skin,0,17.9,0,3.4,2.3,3.35)
 box(body,black,0,18.32,.2,3.62,.62,3.8)
 strip(body,black,[[0,17.91,0,6.38,4.33],[0,16.46,0,6.8,4.81],[0,12.5,0,5.51,4.14]])
 strip(body,rose,[[0,17.98,2.44,3.96,.2],[0,16.28,2.45,.22,.14]])
 const jewel=group(body,0,17.55,2.73);jewel.rotation.z=Math.PI*.25
 box(jewel,0x471829,0,0,0,1.09,1.09,.5);box(jewel,0xcc1936,0,0,.31,.74,.74,.27);box(jewel,0xff8993,0,.15,.48,.24,.24,.1)
 const hem=(i,t)=>{const a=i*Math.PI/14,fold=i%2?.94:1
  return [Math.sin(a)*fold*(3.09+2.75*t),-t*(7.57-1.43*Math.cos(a)),Math.cos(a)*fold*(2.45+1.94*t)]}
 for(let j=0;j<28;j++){
  for(const [lo,hi,c] of [[0,.927,j%4<2?0x32232f:0x281e2b],[.927,.976,ink],[.976,1.04,wine]]){
   quad(skirt,hem(j,lo),hem(j+1,lo),hem(j+1,hi),hem(j,hi),c,j%2?.65:1)
  }
 }
 box(body,wine,0,13.23,0,6.05,1.1,4.77)
 box(body,0xb21b33,0,13.47,2.45,6.03,.6,.18)
 for(const s of [-1,1]){
  const knot=group(body,1.94,13.11,2.92);knot.rotation.z=s*1.29
  strip(knot,0xa51129,[[0,1.97,0,1.85,.76],[0,1.36,.02,1.84,.9],[0,.1,0,.63,.7]], [0xd11e38,0xa51129])
  strip(body,wine,[[1.98,13,2.96,.83,.4],[1.95+s*.46,11.4,3.11,1.02,.41],[1.75+s*1.37,9.46+s*.48,3.85,1.21,.37]], [wine,0xb01730])
  const hip=group(body,s*1.63,7.23,0),arm=group(body,s*3.53,16.94,0),elbow=group(arm,0,-3.27,0)
  box(hip,rose,0,-3.1,0,2.18,6.22,2.36)
  box(hip,0x201724,0,-5.29,0,2.27,.62,2.43)
  box(hip,ink,0,-6.47,.39,2.52,1.53,3.51)
  box(hip,0x43303b,0,-6.06,1.26,2.53,.58,1.84)
  box(hip,0x130e19,0,-7.04,.43,2.61,.4,3.63)
  strip(arm,black,[[0,.77,0,1.81,2.7],[0,.17,0,2.88,3.13],[0,-1.54,0,2.94,3.06],[0,-2.32,0,2.16,2.51]], [0x412e3a,0x312330,ink])
  box(arm,rose,0,-2.95,0,1.63,1.54,1.76)
  box(elbow,skin,0,-1.49,0,1.69,3.94,1.76)
  box(elbow,rose,-s*.79,-2.56,.42,.45,1.04,1)
  limbs.push({s,hip,arm,elbow})
 }
 box(body,wine,1.94,13.15,3.46,1.04,1.11,.75)
 build()
 return {body,head,skirt,mane,limbs,face}
}

function emotes(root){
 const hearts=[]
 for(let j=0;j<3;j++){
  const {ctx,plane,update}=painting(root,3.6,3.6,0,0,0,96)
  const rows=['01100110','12211221','12322221','12222221','01222210','00122100','00011000']
  rows.forEach((r,y)=>[...r].forEach((v,x)=>{
   if(+v){ctx.fillStyle=['','#fff5ee',j===1?'#ff93ad':'#fb355d','#ffdfd4'][v];ctx.fillRect(x*.45,y*.45,.46,.46)}
  }))
  update();hearts.push(plane)
 }
 const {ctx,plane,update}=painting(root,3.1,3.1,4.57,10.1,8,144)
 ctx.translate(1.55,1.55);ctx.lineCap='round'
 for(const [c,w] of [['#fff9ed',.53],['#da192b',.28]]){
  ctx.strokeStyle=c;ctx.lineWidth=w
  for(let j=0;j<4;j++){
   ctx.beginPath();ctx.moveTo(-1.2,-.34);ctx.quadraticCurveTo(-.25,-.2,-.33,-1.22);ctx.stroke();ctx.rotate(Math.PI/2)
  }
 }
 update()
 return (pout,t)=>{
  plane.visible=pout>.04;plane.scale.setScalar(pout*(1+.08*Math.sin(17*t)));plane.rotation.z=.12*Math.cos(t*10)
  hearts.forEach((h,j)=>{
   const a=(t-.17*j)/1.08
   h.visible=a>0&&a<1
   if(!h.visible)return
   h.position.set((j===1?-1:1)*(7.8+2.7*a),10+7*a+j%2,6.5)
   h.scale.setScalar(Math.sin(Math.PI*a)*(.82+j*.11));h.rotation.z=.23*Math.sin(j*5+a*4)
  })
 }
}
export function createKarmis(audio){
 const root=new T.Group(),model=group(root)
 root.name='Amy Karmis';model.scale.setScalar(.03125)
 const {body,head,skirt,mane,limbs,face}=doll(model),emote=emotes(head)
 const {plane:shadow,ctx:g,update}=painting(root,1,.72,0,.014,0,128)
 shadow.rotation.x=-Math.PI/2
 const fade=g.createRadialGradient(.5,.36,.04,.5,.36,.365)
 fade.addColorStop(0,'#210e24bc');fade.addColorStop(.6,'#2914325e');fade.addColorStop(1,'#30193200')
 g.fillStyle=fade;g.fillRect(0,0,1,.72);update()
 const sounds=effects(audio),smooth=T.MathUtils.smoothstep
 let room,focus=false,clock=0,since=0,action='',next=0,lastPat=-10,blink=2,heading=0,step=0,travel=0,cooldown=0
 const pos=root.position
 function cue(name){
  action=name;since=0;next=clock+6+Math.random()*6
  if(name==='pat'){if(clock-lastPat<1.65)action='pout';lastPat=clock}
  sounds.stop()
 }
 function enter(r){
  room=r;room.scene.add(root)
  pos.set(...(room.i?[-.88,.014,-.96]:[-.67,.014,-.88]))
  heading=room.i?.58:.32;root.rotation.y=heading
  focus=false;clock=travel=step=cooldown=0;lastPat=-10;blink=2.1
  cue('wave')
 }
 function clear(){focus=false;sounds.stop()}
 function key(code){
  const cmd={KeyF:'wave',KeyR:'hop',KeyH:'pat'}[code]
  if(code==='KeyQ'){focus=!focus;return true}
  if(!cmd)return false
  focus=true;cue(cmd);return true
 }
 function safe(x,z){
  if(room.i){if(x< -1.42||x>1.22||z< -1.8||z>.41||x>-.46&&z<.21||x<-.58&&z>.23)return false}
  else if(x< -2.69||x>.34||z< -1.37||z>.88||x<-.55&&z>-.49)return false
  return room.open(x,z,.27)
 }
 function view(cam){
  const a=room.i?.48:.32
  const rise=model.position.y*.68
  cam.position.set(pos.x+1.54*Math.sin(a),.84+rise,pos.z+1.54*Math.cos(a))
  cam.lookAt(pos.x,.59+rise,pos.z)
  cam.fov=2*Math.atan(.51*Math.max(1,.78/cam.aspect))*180/Math.PI
  cam.updateProjectionMatrix()
 }
 function tick(dt,player,enabled,cam){
  root.visible=enabled
  if(!enabled){clear();return}
  clock+=dt;cooldown-=dt
  if(clock>=next)cue(['hop','pout','wave','tilt'][Math.floor(Math.random()*4)])
  const before=since;since+=dt
  const t=since,a=action,now=clock
  if(before<.16&&t>=.16&&a!=='tilt')sounds.play(a)
  const dx=player.x-pos.x,dz=player.z-pos.z,dist=Math.hypot(dx,dz)
  let walking=false
  // Take short steps only in the free aisle. Never teleport behind furniture.
  if(!focus&&t>1.8&&dist>1.94&&cooldown<=0){
   const u=Math.min(dt*.57,.06)/dist,x=pos.x+dx*u,z=pos.z+dz*u
   if(safe(x,z)){pos.x=x;pos.z=z;walking=true}
   else cooldown=.45
  }
  const theta=focus?(room.i?.32:.16):Math.atan2(dx,dz)
  heading+=Math.atan2(Math.sin(theta-heading),Math.cos(theta-heading))*(focus?1:1-Math.exp(-dt*5))
  root.rotation.y=heading
  travel+=((walking?1:0)-travel)*(1-Math.exp(-dt*11))
  const previous=step;step+=dt*11*travel
  if(Math.floor(previous/Math.PI)!==Math.floor(step/Math.PI)&&travel>.6)sounds.tap(.21)
  const stride=Math.sin(step)*travel
  const wave=a==='wave'?smooth(t,0,.28)*(1-smooth(t,1.38,1.78)):0
  const pout=a==='pout'?smooth(t,0,.29)*(1-smooth(t,1.49,1.89)):0
  const pet=a==='pat'?smooth(t,0,.22)*(1-smooth(t,1.14,1.56)):0
  const tilt=a==='tilt'?smooth(t,0,.43)*(1-smooth(t,1.13,1.67)):0
  const hop=a==='hop',phase=T.MathUtils.clamp((t-.19)/.55,0,1),lift=4*phase*(1-phase)
  const bend=hop?Math.max(0,1-Math.abs(t-.153)*7.1)+Math.max(0,1-Math.abs(t-.8)*8):0
  const jump=hop?lift:0
  if(hop&&before<.74&&t>=.74)sounds.tap(.92)
  model.position.y=.26*jump+.014*Math.abs(stride)
  model.scale.y=(1-.078*bend+.013*Math.sin(now*3)-.03*pet)/32
  shadow.material.opacity=.95-.52*jump;shadow.scale.setScalar(1-.26*jump)
  body.rotation.z=.021*Math.sin(now*2.3)+.043*stride-.045*wave
  head.rotation.set(.052+.073*pout+.09*pet-.18*wave-.1*jump-.23*(focus?0:1)+.03*Math.sin(3*now),
    .052*Math.sin(now*1.77)+pout*.19+.18*tilt,
    .045*Math.cos(now*2.07)-.14*wave+.19*pet+.22*tilt+.14*pout)
  mane.rotation.x=.063-head.rotation.x-.043*Math.sin(now*3)+.09*jump
  mane.rotation.z=-.61*head.rotation.z+.046*Math.sin(now*2.6)
  skirt.rotation.y=.07*Math.sin(2*now)+.06*stride;skirt.scale.x=1+.1*jump
  if(now>blink+.14)blink=now+2.2+Math.random()*2.46
  face(pet>.14||wave>.25||jump>.21?'joy':pout>.3?'pout':'idle',now>blink)
  emote(pout,a==='pat'?t:-1)
  for(const {s,hip,arm,elbow} of limbs){
   const hello=s===-1?wave:0
   hip.rotation.x=s*(stride*.38+jump*.52)
   hip.rotation.z=s*.14*jump
   arm.position.z=.46+.84*jump+hello*1.08+.85*pout
   elbow.scale.y=1+.29*pout
   arm.rotation.set(-.08-.93*pout-.1*pet+.28*stride*s-.44*hello-.32*jump,0,s*(.18+.023*Math.sin(3*now)+1.04*jump+.32*pet+1.39*hello-.19*pout),'ZXY')
   elbow.rotation.set(-.1-.15*pet-.12*jump,0,s*(hello*(.78+.42*Math.sin(14*t))-(1.49+s*.21)*pout),'ZXY')
  }
  if(focus)view(cam)
 }
 return {enter,tick,key,clear,stop(){sounds.stop()},leave(){clear();root.removeFromParent()},get focus(){return focus},get busy(){return focus||since<2||travel>.03}}
}

export function effects(audio){
 const live=new Set(),vol=document.getElementById('petVolume'),mute=document.getElementById('silence')
 const slices={wave:[.23,.76,1],hop:[1.46,.51,.88],pout:[3.16,.52,.94],pat:[4.12,1.28,1.04]}
 let take,job,token=0
 function load(){
  const ctx=audio?.()
  if(!ctx)return
  return job??=fetch('karmis.ogg').then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data))
   .then(b=>take=b).catch(e=>{job=null;console.warn('Âm thanh Amy',e)})
 }
 function stop(){
  token++
  for(const s of live)s.stop()
  live.clear()
 }
 function volume(){return mute.checked||document.hidden?0:Number(vol.value)/100}
 function route(ctx,source,level){
  const gain=ctx.createGain()
  gain.gain.value=level*volume()
  source.connect(gain).connect(ctx.destination)
  live.add(source)
  source.onended=()=>{live.delete(source);source.disconnect();gain.disconnect()}
  return gain.gain
 }
 async function play(action){
  const id=token,ctx=audio?.()
  if(!ctx||!volume())return
  if(!take)await load()
  if(id!==token||!take||!volume())return
  const [start,length,rate]=slices[action]
  const s=ctx.createBufferSource();s.buffer=take;s.playbackRate.value=rate
  route(ctx,s,.56);s.start(0,start,length)
 }
 function tap(level){
  const ctx=audio?.()
  if(!ctx||!volume())return
  const s=ctx.createOscillator(),t=ctx.currentTime
  s.frequency.setValueAtTime(280,t);s.frequency.exponentialRampToValueAtTime(79,t+.072)
  const gain=route(ctx,s,.19*level);gain.exponentialRampToValueAtTime(.0001,t+.11)
  s.start(t);s.stop(t+.12)
 }
 mute.addEventListener('input',stop);vol.addEventListener('input',stop)
 document.addEventListener('visibilitychange',stop)
 load()
 return {stop,tap,play}
}

