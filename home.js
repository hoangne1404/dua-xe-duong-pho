import {streetWindow} from './window.js'
import {snake} from './snake.js'
import {createKarmis} from './karmis.js'
import {hall,upstairs,routeToHall} from './stairway.js'
import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
import {lightField,decorate,batchStatic} from './interiors.js'

export function createHome(city,W,data,save,tv,audio){
 let amy,lastPetFrame=-1
 const loader=new GLTFLoader(),rooms=[],door=new T.Vector3(W+17,2.64,-1.5)
 let shell,preparing=false,outside,rig,active,mode='',loading=false,version=0,started=0,angle=0,pitch=0,orbit=0,seatCam=false
 const $=id=>document.getElementById(id)
 const camera=new T.PerspectiveCamera(74,1,.018,80)
 const loc=new T.Vector3(),motion=new T.Vector3(),up=new T.Vector3(0,1,0)
 const ultra=()=>$('quality').selectedIndex===3
 const asset=name=>''+name+(ultra()?'.glb':'.eco.glb')
 const pauseForFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
 const street=streetWindow(city,W)
 let needsRedraw=true
 function exterior(){
  return outside??=loader.loadAsync(asset('stone_atelier__two-storey_shop_with_terrace')).then(({scene:g})=>{
   g.rotation.y=Math.PI;g.scale.setScalar(1.34);g.position.set(W+23.7,2.68,4.7)
   shell=g;g.add(display)
   g.traverse(o=>{if(o.isMesh&&o.material.name==='Window_Glass'){
    o.material.transparent=true;o.material.opacity=.24;o.material.depthWrite=false
   }})
   batchStatic(g);city.add(g)
   const pad=new T.Mesh(new T.BoxGeometry(27,.13,26),new T.MeshStandardMaterial({color:0x777881}))
   pad.position.set(W+30,2.54,5);city.add(pad)
   const ring=new T.Mesh(new T.RingGeometry(1.1,1.2,48),new T.MeshBasicMaterial({color:0x76ffd4,side:T.DoubleSide}))
   ring.rotation.x=-Math.PI/2;ring.position.copy(door);ring.position.y=2.73;city.add(ring)
   return g
  }).catch(e=>{outside=null;console.error(e)})
 }
 const display=new T.Group()
 async function showStreet(x,z){
  const distance=Math.hypot(x-door.x,z-door.z)
  display.visible=distance<65
  if(distance>155)return
  if(!outside)exterior()
  if(!shell||distance>22||preparing||rig)return
  preparing=true
  try{await(rooms[0]??=build(0))}catch(e){rooms[0]=null;preparing=false;console.error(e)}
 }
 function furnish(model,i){
  const copy=model.clone(),surfaces=new Map()
  copy.traverse(o=>{
   if(!o.isMesh)return
   if(i?/^Plane(00[124]|09[789])$/.test(o.name):o.parent.name==='Plane001')o.visible=false
   if(!o.visible)return
   if(!surfaces.has(o.material))surfaces.set(o.material,o.material.clone())
   o.material=surfaces.get(o.material)
  })
  copy.scale.setScalar(i?.316:.431)
  copy.position.set(i?-1.7:-.32,i?3.657:.008,i?.4:.78)
  batchStatic(copy)
  display.add(copy)
  if(shell&&!display.parent)shell.add(display)
 }
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=288
 const panel=new T.CanvasTexture(canvas);panel.colorSpace=T.SRGBColorSpace;panel.generateMipmaps=false;panel.minFilter=T.LinearFilter
 const arcade=snake(canvas,data,save)
 const building=new T.Scene()
 building.environment=city.environment;building.environmentIntensity=.46;building.background=new T.Color(0x8a7765)
 const stairs=hall(building)
 let staircase=null,jump=0,vy=0
 async function climb(activity=''){
  if(loading||staircase)return
  tv.stop()
  const ticket=++version,dest=1-active.i;loading=true;needsRedraw=true;act('')
  try{
   const next=await(rooms[dest]??=build(dest))
   if(ticket!==version)return
   staircase={route:routeToHall(active,loc),next,activity};needsRedraw=true
  }catch(e){rooms[dest]=null;console.error(e)}finally{if(ticket===version)loading=false}
 }
 async function build(i){
  const name=i?'gameRoom':'interior_20'
  const [{scene:model},field,bytes]=await Promise.all([loader.loadAsync(asset(name)),lightField(name),fetch(''+name+'.walls.bin').then(r=>r.arrayBuffer())])
  const grid=new Uint8Array(bytes)
  const open=(x,z,r)=>{
   let k=Math.floor(256+48*z)*512+Math.floor(256+48*x),d=Math.ceil(r*48)
   for(let j=-d;j<=d;j++)for(let kx=-d;kx<=d;kx++)if(j*j+kx*kx<=d*d&&grid[k+j*512+kx])return false
   return true
  }
  await pauseForFrame()
  furnish(model,i)
  const scene=new T.Group();if(i)scene.position.copy(upstairs);building.add(scene)
  scene.environment=city.environment;scene.environmentIntensity=.58;scene.background=new T.Color(i?0x131b34:0xc1d6eb)
  model.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide})
  model.scale.setScalar(i?.34:.51);scene.add(model)
  const mat=color=>new T.MeshStandardMaterial({color})
  const add=(geo,m,x,y,z)=>{let o=new T.Mesh(geo,m);o.position.set(x,y,z);scene.add(o);return o}
  if(i){
   const screen=add(new T.PlaneGeometry(.856,.4815),new T.MeshBasicMaterial({map:panel,toneMapped:false}),-1.769,1.306,1.192)
   screen.rotation.y=Math.PI/2;arcade.update(0);panel.needsUpdate=true
   for(let [x,y,z,w,h,d] of [[0,1.5,2.06,4.2,3,.05],[2.06,1.5,0,.05,3,4.9],[0,3.04,0,4.2,.06,5]]){
    add(new T.BoxGeometry(w,h,d),mat(0x445276),x,y,z)
   }
  }else{
   for(let [x,y,z,w,h,d] of [[4.16,1.5,-1,.05,3,8.4],[-4.17,1.5,-1,.05,3,8.4],[0,1.5,2.76,8.5,3,.05],[0,3.09,-1,8.5,.05,8.4]])add(new T.BoxGeometry(w,h,d),mat(0xcbbcae),x,y,z)
   add(new T.CylinderGeometry(.154,.134,.022,32),mat(0xf8ebcd),1.55,.841,.36)
   for(let n=0;n<7;n++)add(new T.SphereGeometry(.036,12,9),mat([0xf3c75e,0x81af53,0xd55339][n%3]),1.55+.081*Math.cos(n*2.4),.876,.36+.081*Math.sin(n*2.4))
  }
  let bite=add(new T.SphereGeometry(.043,24,16),mat(0xda4935),0,0,0)
  const leaf=new T.Mesh(new T.SphereGeometry(.012,12,6),mat(0x799541))
  leaf.scale.set(1.4,.33,.75);leaf.position.set(.01,.04,0);leaf.rotation.z=.38;bite.add(leaf)
  bite.visible=!i;bite.position.set(1.55,.924,.36)
  if(!i)tv.mount(scene)
  const lighting=decorate(scene,model,i,field,street.panes[i])
  batchStatic(model)
  const doorMats=new Set()
  scene.traverse(o=>{
   if(!o.isMesh||!o.material.isMeshStandardMaterial||doorMats.has(o.material))return
   const m=o.material,prior=m.onBeforeCompile,key=m.customProgramCacheKey()
   doorMats.add(m)
   m.customProgramCacheKey=()=>key+'-doorway-'+i
   m.onBeforeCompile=(shader,r)=>{
    prior.call(m,shader,r)
    shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     vec3 posDoor=cameraPosition-vViewPosition*mat3(viewMatrix);
     if(abs(posDoor.x-4.16)<.26&&abs(posDoor.z-(${i?'.66':'-1.12'}))<.755&&posDoor.y>${i?'3.255':'.012'}&&posDoor.y<${i?'5.58':'2.34'})discard;`)
   }
  })
  await pauseForFrame()
  return {scene,open,i,bite,model,lighting}
 }
 async function enter(which,person=rig,activity=''){
  if(loading)return
  if(active&&active.i!==which&&activity){climb(activity);return}
  if(which||activity)tv.stop()
  let request=++version;loading=true;rig=person
  try{
   const room=await(rooms[which]??=build(which))
   if(request!==version)return
   active=room;active.scene.add(rig.group)
   loc.set(...(which?[.21,1.56,.65]:[.14,1.56,1.58]))
   angle=which?.82:.45;pitch=which?-.43:-.32
   amy??=createKarmis(audio)
   amy.enter(room);lastPetFrame=-1
   act(activity)
  }catch(e){rooms[which]=null;console.error(e);if(request===version){if(!active)exit();else{active.scene.add(rig.group);act('')}}}
  finally{if(request===version)loading=false}
 }
 function act(name){
  amy?.clear()
  document.body.classList.remove('pc');jump=vy=0;needsRedraw=true;mode=name;started=performance.now()/1000;orbit=0;seatCam=false
  rig.group.visible=!!name;active.bite.visible=!active.i;active.bite.position.set(1.55,.924,.36);active.bite.scale.setScalar(1)
  if(mode==='pc'){arcade.reset();arcade.update(0);panel.needsUpdate=true}
  if(!mode)rig.walk(0,0)
 }
 function details(visible){for(let id of ['map','speed','unit'])$(id).style.display=visible?'':'none'}
 function exit(){
  if(!rig&&!loading)return
  amy?.leave()
  tv.stop();details(true);document.body.classList.remove('pc');staircase=null
  version++;loading=false
  if(rig){rig.group.visible=true;rig.group.rotation.set(0,0,0);rig.group.scale.setScalar(1);rig.walk(0,0);city.add(rig.group)}
  rig=active=null;mode=''
 }
 function key(code){
  if(code==='KeyN'){exit();return}
  if(loading||!active||staircase)return
  if(!mode&&!tv.active&&amy.key(code)){needsRedraw=true;return}
  if(!mode&&!active.i&&tv.key(code)){
   if(code==='KeyV'){angle=Math.atan2(loc.x+1.85,loc.z+2.38);pitch=Math.atan2(2.034-loc.y,Math.hypot(loc.x+1.85,loc.z+2.38))}
   needsRedraw=true;return
  }
  if(code==='KeyE'){act('');return}
  if(code==='KeyC'&&mode!=='pc')seatCam=!seatCam
  if(code==='KeyJ')enter(0,rig,'eat')
  if(code==='KeyK')enter(1,rig,'pc')
  if(code==='KeyL')enter(1,rig,'sleep')
  if(code==='KeyB'){climb();return}
  if(mode==='pc'&&performance.now()/1000-started>=.9)arcade.key(code)
  if(!mode&&code==='Space'&&!jump){vy=3.8;jump=.001}
 }
 function mouse(dx,dy){
  if(amy?.focus)return
  needsRedraw=true
  if(mode)orbit-=dx*.005
  else{angle-=dx*.004;pitch=T.MathUtils.clamp(pitch-dy*.004,-1.15,1.15)}
 }
 function frame(renderer,keys,dt,sim,simulate){
  const quality=$('quality').selectedIndex
  const weather=$('mood').selectedIndex
  const signature=[innerWidth,innerHeight,renderer.domElement.width,weather,$('quality').selectedIndex,renderer.toneMappingExposure,mode,loading,active?.i,seatCam].join('/')
  if(signature!==frame.last){frame.last=signature;needsRedraw=true}
  const moving=keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD
  if(moving&&amy?.focus||tv.active)amy?.clear()
  const petDue=amy&&!tv.active&&sim-lastPetFrame>=1/(amy.busy?30:13)
  if(!petDue&&!tv.redraw&&!street.due(sim,quality)&&!jump&&!staircase&&!needsRedraw&&!mode&&!moving)return
  if(needsRedraw||tv.active||!mode){
  $('race').textContent=loading?'Đang tải…':staircase?'Cầu thang':mode==='sleep'?'Phòng ngủ':mode==='eat'?'Bàn ăn':mode==='pc'?'Rắn săn mồi':active?.i?'Tầng 2':'Tầng 1'
  $('info').textContent=mode||tv.active||staircase||loading?'':amy?.focus?'F vẫy tay  ·  R nhảy  ·  H xoa đầu':'Q  ·  Amy Karmis'
  $('fuel').textContent=staircase?'':mode?'E đứng dậy':tv.active?'V xem thẳng  ·  X tắt TV':active?.i?'B cầu thang  ·  K PC  ·  L ngủ  ·  N ra':'V TV  ·  J ăn  ·  B cầu thang  ·  N ra'
  details(false)
  if(amy?.focus){$('race').textContent='';$('fuel').textContent='Amy Karmis  ·  Q trở lại'}
  }
  if(!active)return
  const force=needsRedraw
  needsRedraw=false
  active.lighting(weather,$('quality').selectedIndex)
  const t=performance.now()/1000-started
  camera.aspect=innerWidth/innerHeight;camera.fov=mode?61:74;camera.updateProjectionMatrix()
  if(staircase){
   const {route,next,activity}=staircase
   next.lighting(weather,quality)
   const done=route.advance(dt,camera,keys)
   renderer.render(building,camera)
   if(done){
    staircase=null
    if(route.t===1){
     active=next;active.scene.add(rig.group);amy.enter(active);loc.copy(route.end);lastPetFrame=-1
    }
    angle=Math.PI/2;pitch=-.2
    act(route.t===1?activity:'')
   }
   return
  }
  if(!mode){
   const delta=lastPetFrame<0?0:Math.min(.15,Math.max(0,sim-lastPetFrame));lastPetFrame=sim
   if(jump){vy-=13*dt;jump=Math.max(0,jump+vy*dt)}
   let dx=+!!keys.KeyD-!!keys.KeyA,dz=+!!keys.KeyS-!!keys.KeyW
   const move=motion.set(dx,0,dz).normalize().applyAxisAngle(up,angle).multiplyScalar(dt*(keys.ShiftLeft||keys.ShiftRight?4.5:2.56))
   const ok=(x,z)=>(active.i?Math.abs(x)<1.87&&z<1.87&&z>-2.16:Math.abs(x)<3.85&&z<2.41&&z>-4.7)&&active.open(x,z,.124)
   if(!loading&&move.x>0&&loc.x+move.x>(active.i?1.78:3.71)&&Math.abs(loc.z-(active.i?1.16:-1.12))<.65)climb()
   const steps=Math.max(1,Math.ceil(move.length()/.048))
   for(let n=0;n<steps;n++){
    if(ok(loc.x+move.x/steps,loc.z))loc.x+=move.x/steps
    if(ok(loc.x,loc.z+move.z/steps))loc.z+=move.z/steps
   }
   if(!loading&&!active.i&&tv.proximity(loc)){angle=Math.atan2(loc.x+1.85,loc.z+2.38);pitch=Math.atan2(2.034-loc.y,Math.hypot(loc.x+1.85,loc.z+2.38))}
   camera.position.copy(loc);camera.position.y+=jump;camera.rotation.set(pitch,angle,0,'YXZ')
   amy.tick(delta,loc,!loading&&!tv.active&&!tv.busy,camera)
  }else{
   amy.tick(0,loc,false,camera)
   const o=rig.group;o.rotation.set(0,0,0)
   rig.activity(mode,t,keys)
   if(mode==='sleep'){
    const seat=T.MathUtils.smoothstep(t,0,.93),lie=T.MathUtils.smoothstep(t,1.16,2.8)
    o.rotation.set(-Math.PI*.5*lie,-Math.PI*.5*(1-lie),0,'YXZ')
    o.position.set(-.27+.4*seat+.59*lie,.90-.18*seat-.055*lie,-1.37)
    o.position.sub(new T.Vector3(0,.9,0).applyQuaternion(o.quaternion))
    camera.position.set(-1.32+.5*Math.sin(orbit),seatCam?2.72:1.91,-1.04+1.12*Math.cos(orbit));camera.lookAt(.5,.84,-1.37)
   }else if(mode==='pc'){
    const sit=T.MathUtils.smoothstep(t,0,.82),blend=T.MathUtils.smoothstep(t,.85,1.52)
    rig.group.visible=blend<.86;o.rotation.y=-Math.PI/2;o.position.set(-1.19+.135*sit,-.334*sit,1.06)
    if(arcade.update(dt))panel.needsUpdate=true
    document.body.classList.toggle('pc',blend===1)
    const fov=2*Math.atan(.252/.62*Math.max(1,16/9/camera.aspect))*180/Math.PI
    camera.fov=61+(fov-61)*blend;camera.updateProjectionMatrix()
    camera.position.set(-.62-.529*blend,1.64-.334*blend,.06+1.132*blend)
    camera.lookAt(-1.37-.399*blend,1.15+.156*blend,1.16+.032*blend)
   }else{
    o.rotation.y=Math.PI/2;const sit=T.MathUtils.smoothstep(t,0,.82);o.position.set(1.29-.11*sit,-.403*sit,.36)
    const cycle=t%4.1
    active.bite.visible=cycle<2.49
    rig.palm(active.bite.position)
    active.bite.position.lerp(new T.Vector3(1.55,.924,.36),1-T.MathUtils.smoothstep(cycle,.68,.87))
    active.bite.scale.setScalar(1-.46*T.MathUtils.smoothstep(cycle,1.87,2.36))
    camera.position.set(1.32+Math.sin(orbit)*1.09,seatCam?1.86:1.34,.36+1.39*Math.cos(orbit));camera.lookAt(1.38,.93,.36)
   }
  }
  if(mode!=='pc'&&mode!=='sleep')street.draw(renderer,camera,active.i,sim,quality,weather,shell,force,simulate)
  if(active.i)camera.position.add(upstairs)
  renderer.render(building,camera)
 }
 return {refresh(){needsRedraw=true},quiet(){amy?.stop()},showStreet,exterior,enter,exit,key,mouse,frame,door,get inside(){return !!rig},get focus(){return !!amy?.focus},get mode(){return mode}}
}
