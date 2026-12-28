import {GOLD_END,goldDeck,streetLevel,bridgeDeck} from './surface.js'
import {announce,lapHud,clearBanner} from './checkpoints.js'
import {garden} from './garden.js'
import {baDinh} from './badinh.js'
import {companion} from './companion.js'
import {gateway} from './gateway.js'
import {airspace} from './airspace.js'
import {phone,touchControls} from './touch.js'
import {wheelDrive} from './wheels.js'
import {createHome} from './home.js'
import {createRiverfront} from './riverfront.js'
import {createBoats} from './boats.js'
import {createSwarm} from './swarm.js'
import {createFilm} from './film.js'
import {makeDragon} from './fly.js'
import {makeWinter} from './winter.js'
import {nightMarket} from './market.js'
import {account} from './account.js'
import {customDriver} from './custom.js'
import {cockpit} from './cockpit.js'
import {drawPetrol} from './fuel.js'
import {touchesFence} from './boundary.js'
import {environment,pumps,route} from './street.js'
import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
import {RoomEnvironment} from './RoomEnvironment.js'
import {createCity} from './city.js'
import {createWorld} from './world.js'
import {createTower} from './tower.js'
import {playlist} from './playlist.js'
import {television} from './television.js'
import {showroom} from './showroom.js'
import {driver} from './rider.js'
import {roads,roadLighting,updateRoads,path,near,heading,X,Z,W,H,bridges,edge} from './track.js'
const $=s=>document.getElementById(s),all=s=>[...document.querySelectorAll(s)],menu=$('menu'),hud=$('hud'),settings=$('settings'),keys={},clamp=T.MathUtils.clamp,PI=Math.PI
const {data,save,flush}=await account()
for(let i=0;i<7;i++)data.lv[i]??=0
let scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.065,16000),renderer=new T.WebGLRenderer({antialias:!phone,powerPreference:'high-performance'})
document.body.append(renderer.domElement)
renderer.toneMapping=T.ACESFilmicToneMapping
const world=createWorld(scene),city=createCity(scene),tower=createTower(scene),island=roads(scene)
scene.environment=new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture
scene.environmentIntensity=.42
scene.add(new T.HemisphereLight(0xf9f5ff,0x909bcc,.55))
const banks=createRiverfront(scene),boats=createBoats(scene),swarm=createSwarm(scene),film=createFilm(renderer),center=new T.Vector3(143,387,-378)
const streets=environment(scene),market=nightMarket(scene,data,save)
let spinWheels=()=>{},trip=0,frameTravel=0,renderFallback=false,wasLost=false
let backIce=false,prize=false,cruiseKmh=120
const customNames=['','','AA','BB','CC']
data.walkFlip??={}
let snowy=false,winter,dragon,showOriginal=false,stock,cruise=false,curb=false,jolt=0,iceD=0,iceLane=0,iceFinish=false
let windowTick=0,mountStart=0,flightX=0,flightY=0,boost=0,held=false,bank=0,sim=0,prevMap=false
const flying=()=>data.car===6
const cheers=new Audio('applause.ogg')
cheers.loop=true;cheers.volume=0
let walking=false,park=null,walker=null,pending=false,walkTime=0,stepRate=0,tilt=0,freeIce=false,iceRamp=0,walkD=0,walkLane=0,walkPitch=0
const tracks=playlist(),tv=television(data,save,tracks,keys),displayCar=showroom(scene.environment)
const home=createHome(scene,W,data,save,tv,()=>ctx)
const yard=garden(scene,W,data,save,ui),fish=yard.fishing
let scenic=0
let hanoi=false,ba,transfer=false,mapRequest=null,mapSerial=0,altitude=235,blockedAir=false
const skyline=airspace(city),buddy=companion(()=>ctx)
const activeScene=()=>hanoi?ba.scene:snowy?winter.scene:scene
const gate=()=>hanoi?ba.bridge:winter?.bridge
function prepareBa(){
 return mapRequest??=baDinh(scene.environment,streets.replica).then(v=>ba=v).catch(e=>{mapRequest=null;throw e})
}
function placeCity(toBa){
 scenic=0
 hanoi=toBa;snowy=!toBa;freeIce=snowy
 iceFinish=backIce=cruise=racing=curb=false
 iceRamp=iceLane=iceD=countdown=steer=mouse=bank=jolt=0
 flightX=flightY=0
 const stage=activeScene(),sc=snowy?.25:1
 stage.add(vehicle);vehicle.scale.setScalar(sc)
 if(dragon)stage.add(dragon.obj)
 if(walking){stage.add(walker.group);walker.group.scale.setScalar(sc)}
 camera.near=snowy?.014:.11;camera.far=snowy?2900:16000;camera.updateProjectionMatrix()
 applyLight()
}
async function crossMap(toBa,resume){
 if(transfer)return
 const id=++mapSerial,old=gate(),speed=vel,dir=vel<0?-1:1
 transfer=true;vel=0
 const lane=old?old.local(x,z).v:0,alt=y*(snowy?4:1)
 try{
  if(toBa&&!ba)await prepareBa()
  if(id!==mapSerial)return
  placeCity(toBa)
  if(resume){restore(resume);return}
  const g=gate(),offset=clamp(-lane,-4,4),p=g.point(g.L-7,offset)
  x=p.x;z=p.z;y=p.y;yaw=g.angle+(dir<0?PI:0);vel=speed
  if(flying()){altitude=clamp(alt,160,300);y=altitude*g.scale}
  if(walking){
   const q=g.point(g.L-2,-2)
   park={...q,yaw:g.angle,pos:new T.Vector3(q.x,q.y+.025,q.z),rot:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),g.angle)}
   tilt=yaw;walker.group.rotation.y=yaw+PI
  }
  notice='';transfer=false;checkpoint();save()
 }catch(err){console.error(err);signal='Tải bản đồ thất bại';tell('Không tải được Ba Đình')}
 finally{if(id===mapSerial)transfer=false}
}
function townOpen(u,v,r){
 const g=gate(),on=g.open(u,v,r)
 if(on!==null)return on
 return hanoi?ba.open(u,v,r):winter.open(u,v,r)
}
function townY(u,v){
 const g=gate(),{d,v:side}=g.local(u,v)
 if(d>=0&&d<=g.L+9&&Math.abs(side)<7)return g.point(d).y+.023*g.scale
 return hanoi?ba.height(u,v):.017
}
function townStep(u,v){
 const g=gate(),a=g.local(x,z),b=g.local(u,v)
 if(Math.abs(b.v)<6.3&&b.d>=g.L&&a.d<g.L){
  crossMap(!hanoi);return
 }
 x=u;z=v;y=townY(x,z)
}
function drawGate(g,scale){
 const p=g.point(g.L)
 pen.strokeStyle='#81ffbc';pen.lineWidth=4/scale;pen.beginPath();pen.moveTo(g.x,g.z);pen.lineTo(p.x,p.z);pen.stroke()
 pen.fillStyle='#81ffbc';pen.beginPath();pen.arc(g.x,g.z,4/scale,0,2*PI);pen.fill()
 pen.font='bold '+12/scale+'px Arial';pen.fillText(hanoi?'02':'03',g.x+6/scale,g.z-5/scale)
 if(!full&&(hanoi||freeIce||flying())){
  const dx=g.x-x,dz=g.z-z
  const limit=Math.max(Math.abs(dx*scale)/93,Math.abs(dz*scale)/62)
  if(limit>1){
   pen.save();pen.translate(x+dx/limit,z+dz/limit);pen.scale(1/scale,1/scale)
   pen.beginPath();pen.arc(0,0,11,0,Math.PI*2);pen.fill()
   pen.fillStyle='#10262d';pen.font='bold 12px Arial';pen.textAlign='center';pen.fillText(hanoi?'02':'03',0,4);pen.restore()
  }
 }
}
function baHud(){
 const map=$('map'),w=map.width,h=map.height,sc=full?Math.min(w,h)/8600:walking?1.18:.46
 pen.clearRect(0,0,w,h);pen.save()
 pen.translate(w/2,h/2);pen.scale(sc,sc);if(!full)pen.translate(-x,-z)
 ba.ring(pen,sc)
 if(ba.plan.naturalWidth)pen.drawImage(ba.plan,-2100,-2100,4200,4200)
 drawGate(ba.bridge,sc)
 const nav=petrolMap(ba,sc)
 pen.fillStyle='#ffbe60';pen.fillRect(-116,25,8/sc,8/sc);pen.font='bold '+13/sc+'px Arial';pen.fillText('Quảng trường',-116,25-7/sc)
 pen.translate(x,z);pen.rotate(-yaw);pen.scale(1/sc,1/sc)
 pen.fillStyle='#d4ff56';pen.strokeStyle='#093527';pen.lineWidth=2
 pen.beginPath();pen.moveTo(0,-11);pen.lineTo(8,8);pen.lineTo(0,5);pen.lineTo(-8,8);pen.closePath();pen.fill();pen.stroke();pen.restore()
 $('speed').textContent=Math.round(Math.abs(vel)*3.6);$('count').textContent=''
 $('race').textContent='BA ĐÌNH  /  HÀ NỘI'
 if(full){pen.fillStyle='white';pen.font='15px Arial';pen.fillText('© OpenStreetMap contributors · Overture Maps',12,h-13)}
 $('info').textContent=flying()?flightInfo():'Cầu 02  ·  '+Math.round(Math.hypot(x-ba.bridge.x,z-ba.bridge.z))+' m'+(Math.abs(vel)<.2?'  ·  P ngắm cảnh':'')
 fuelReadout(nav)
}
function flightInfo(){return blockedAir?'Có công trình • Bay lên hoặc đổi hướng':phone?'↑ / ↓ Độ cao':'W / S  •  Độ cao'}
function flight(dt){
 if(sim-mountStart<1.85)return
 boost+=((held||keys.Space?1:0)-boost)*(1-Math.exp(-dt*3.2))
 vel+=((124+78*boost)-vel)*(1-Math.exp(-dt*2))
 const scale=snowy?.25:1
 const turn=+!!(keys.KeyA||keys.ArrowLeft)-+!!(keys.KeyD||keys.ArrowRight)
 const climb=+!!(keys.KeyW||keys.ArrowUp)-+!!(keys.KeyS||keys.ArrowDown)
 bank+=((turn||-flightX)-bank)*(1-Math.exp(-dt*4))
 yaw+=bank*dt*1.45
 const floor=snowy?152:36
 altitude=clamp(altitude+climb*dt*68,floor,300)
 const target=clamp(altitude+(climb?0:flightY*18)+Math.sin(sim*1.42)*1.35,floor,300)*scale
 const height=hanoi?ba.ceiling:snowy?winter.ceiling:skyline
 const u=x-Math.sin(yaw)*vel*dt*scale,v=z-Math.cos(yaw)*vel*dt*scale
 const low=height(x,z,13)+12,top=height(u,v,13)+12
 const ny=clamp(y+(target-y)*(1-Math.exp(-dt*4)),Math.min(low,300*scale),300*scale)
 blockedAir=top>ny
 y=ny
 if(blockedAir){vel=0;return}
 odometer(Math.hypot(x-u,z-v)/scale,false)
 if(snowy||hanoi){
  const g=gate(),p=g.local(x,z),q=g.local(u,v)
  if(p.d<g.L&&q.d>=g.L&&Math.abs(q.v)<48){crossMap(!hanoi);return}
 }
 x=u;z=v
 if(hanoi){if(Math.max(Math.abs(x),Math.abs(z))>4184){x=clamp(x,-4180,4180);z=clamp(z,-4180,4180);yaw+=PI}}
 else if(!snowy&&(z>7325||x<-19*W||x>41*W||z<-5650))changeMap(true)
 else if(snowy&&(Math.abs(x)>375||Math.abs(z)>350))changeMap(false)
}

const nearHome=()=>!hanoi&&!snowy&&Math.hypot(x-home.door.x,z-home.door.z)<7.6
let walkGeneration=0,jump=0,jumpV=0
let ride=null,carRadius=2.85
const wheelAsk=$('wheelAsk')
function wheelAnswer(vista){
 if(!wheelAsk.open)return
 wheelAsk.close()
 if(ride)ride.inside=vista
 if(!phone&&ride&&playing&&!paused)renderer.domElement.requestPointerLock?.()?.catch(()=>{})
}
$('wheelYes').onclick=()=>wheelAnswer(true)
$('wheelNo').onclick=()=>wheelAnswer(false)
wheelAsk.oncancel=e=>{e.preventDefault();wheelAnswer(false)}
function turnCabin(dx,dy){
 ride.orbit-=dx*.005
 ride.pitch=clamp(ride.pitch-dy*.004,-.83,.8)
}
function wheelDistance(){return snowy&&freeIce?Math.hypot(x-winter.wheel.station.x,z-winter.wheel.station.z):Infinity}
function boardWheel(){
 if(ride){ride=null;winter.wheel.leave();walker.group.visible=true;walker.group.scale.setScalar(.25);walker.group.rotation.y=tilt+PI;walker.walk(0,0);stepRate=0;return}
 if(wheelDistance()<=4.6){
  ride={id:winter.wheel.board(sim),start:sim,orbit:0,pitch:0,inside:false}
  for(const code in keys)keys[code]=false
  if(document.pointerLockElement)document.exitPointerLock()
  wheelAsk.showModal()
 }
}
function clearWalk(){
 if(wheelAsk.open)wheelAsk.close()
 if(fish.active)fish.key('KeyE');market.stop();home.exit();walkGeneration++;pending=false
 if(ride){winter.wheel.leave();ride=null}
 if(walker){walker.group.visible=true;walker.group.removeFromParent();walker.dispose();walker=null}
 jump=jumpV=0;walking=false;park=null;stepRate=0;walkPitch=0
}
function parkDistance(){return park?Math.hypot(park.x-x,park.z-z,park.y-y)*(snowy?4:1):0}
function garageLocked(){
 return !hanoi&&!snowy&&park&&park.x>W+18&&park.x<W+28&&Math.abs(park.z+18)<4&&!yard.ready
}
async function onFoot(){
 if(pending||flying()||!ready)return
 if(walking){
 if(garageLocked()){tell('Mở cửa gara trước khi lên xe');return}
 if(parkDistance()>3.5){tell('Đến gần xe để lên lại');return}
 ;({x,y,z,yaw}=park);vel=0;clearWalk();return
 }
 if(snowy&&iceFinish&&!freeIce){tell('Dừng xe sau khi qua dốc');return}
 if(Math.abs(vel)>1||countdown>.65){tell('Dừng xe trước khi xuống');return}
 pending=true;let current=rider,request=++walkGeneration
 try{
 let rig=await current.makeWalker(data.id>=2?(data.walkFlip[data.id]??false):undefined)
 if(request!==walkGeneration||!playing||current!==rider||paused){rig.dispose();return}
 walker=rig;walking=true;vel=steer=mouse=0;cruise=false;stepRate=0
 let sc=snowy?.25:1
 park={x,y,z,yaw,pos:new T.Vector3(x,y+.025,z),rot:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw)}
 if(snowy&&!freeIce&&!iceFinish){
 const f=winter.at(iceD)
 park.pos.copy(f.loc(iceLane,.024))
 park.rot.setFromRotationMatrix(new T.Matrix4().makeBasis(f.r,f.n,f.t.clone().negate()))
 if(backIce)park.rot.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),PI))
 }
 tilt=yaw;walker.group.rotation.y=yaw+Math.PI
 let side=data.car===0?1.05:1.92
 if(snowy&&!freeIce&&!iceFinish){
 walkD=iceD;walkLane=clamp(iceLane+(iceLane>0?-1:1)*side*.25,-1.15,1.15)
 let p=winter.at(walkD).loc(walkLane,.02);x=p.x;y=p.y;z=p.z
 }else{
 // Leave the vehicle on the garden side when pulling up at the house.
 const towardHome=!hanoi&&!snowy&&Math.abs(x-W-12.5)<1.5&&Math.abs(z+5.3)<2&&Math.cos(yaw)<0
 for(const offset of (towardHome?[-side,side,-side-.5,side+.5]:[side,-side,side+.5,-side-.5])){
 let u=x+Math.cos(yaw)*offset*sc,v=z-Math.sin(yaw)*offset*sc
 if(snowy||hanoi?!townOpen(u,v,.34*sc):streets.collision(x,z,u,v,.37)||yard.allowed(u,v,.25,true)===false)continue
 x=u;z=v;break
 }
 if(x===park.x&&z===park.z){clearWalk();tell('Dừng xe ở nơi rộng hơn');return}
 }
 walker.group.scale.setScalar(sc);activeScene().add(walker.group)
 }catch(err){console.error(err);tell('Không tải được tư thế đi bộ')}finally{if(request===walkGeneration)pending=false}
}
function cityIce(u,v){
 if(walking)return townOpen(u,v,snowy?.09:.34)
 const sc=snowy?.25:1,width=(data.car?1.09:.48)*sc,reach=Math.max(.1,carRadius*sc-width)
 for(let n of [-1,-.5,0,.5,1])if(!townOpen(u+n*reach*Math.sin(yaw),v+n*reach*Math.cos(yaw),width))return false
 return true
}
function stroll(dt){
 if(market.busy)return
 if(jump>0){jumpV-=14*dt;jump=Math.max(0,jump+jumpV*dt)}
 let forward=Number(!!keys.KeyW)-Number(!!keys.KeyS),side=Number(!!keys.KeyD)-Number(!!keys.KeyA)
 let angle=mouse*(1-Math.exp(-dt*21));yaw+=angle;mouse-=angle
 let moving=!!(forward||side),speed=(keys.ShiftLeft||keys.ShiftRight?10.6:5.3)*market.speed,sc=snowy?.25:1
 let step=dt*sc*speed/Math.max(1,Math.hypot(side,forward))
 let dx=step*(side*Math.cos(yaw)-forward*Math.sin(yaw)),dz=step*(-side*Math.sin(yaw)-forward*Math.cos(yaw))
 if(moving)tilt=Math.atan2(-dx,-dz)
 let u=x+dx,v=z+dz
 function tryWalk(u,v){
  const dxPark=(u-park.x)/sc,dzPark=(v-park.z)/sc
  if(Math.abs(dxPark*Math.cos(park.yaw)-dzPark*Math.sin(park.yaw))<(data.car?1.28:.58)&&Math.abs(dxPark*Math.sin(park.yaw)+dzPark*Math.cos(park.yaw))<carRadius)return false
  if(snowy||hanoi){
   if(!cityIce(u,v))return false
   townStep(u,v);return true
  }
  if(streets.collision(x,z,u,v,.32)||market.hit(u,v))return false
  const lateral=Math.abs(u-Math.round(u/W)*W),cross=Math.abs(v+55-Math.round((v+55)/123)*123)
  const city=v>=-100&&v<7340&&u>-19*W-18&&u<41*W+18&&Math.min(lateral,cross)<18
  const b=bridges.findIndex((a,k)=>Math.abs(a-u)<9.1&&v>=edge[k]&&v<=-96)
  const gold=Math.abs(u-830)<14&&v< -55&&v>=GOLD_END
  const track=v< -1150&&near(u,v)[1]<9.6
  const plot=yard.allowed(u,v,.24,true)
  if(plot===false||!(plot||city||b>=0||gold||track))return false
  x=u;z=v
  y=plot?yard.ground(u,v):gold?goldDeck(z)+.025:track?H:b>=0?bridgeDeck(z,edge[b]):streetLevel(x,z,Math.min(lateral,cross)>14)
  return true
 }
 if(snowy&&!freeIce&&!iceFinish){
  let f=winter.at(walkD)
  walkD=clamp(walkD+4*(dx*f.t.x+dz*f.t.z),0,winter.length)
  walkLane=clamp(walkLane+dx*f.r.x+dz*f.r.z,-1.18,1.18)
  let p=winter.at(walkD).loc(walkLane,.021)
  x=p.x;y=p.y;z=p.z
 }else if(moving&&!tryWalk(u,v)){
  moving=!!((dx&&tryWalk(u,z))||(dz&&tryWalk(x,v)))
 }
 stepRate+=((moving?1:0)-stepRate)*(1-Math.exp(-dt*13))
 walkTime+=dt*(speed>6?2.62:1.87)*stepRate
}
function walkHud(){
 let d=parkDistance()
 $('speed').textContent=(stepRate*market.speed*(keys.ShiftLeft||keys.ShiftRight?10.6:5.3)).toFixed(1);$('unit').textContent='m/s'
 $('info').textContent=''
 $('race').textContent=d<=3.5?'E  •  Lên xe':'Xe cách '+Math.ceil(d)+' m'
 if(snowy&&freeIce)$('race').textContent=ride?'Vòng quay  •  '+Math.floor(sim-ride.start)+' s':wheelDistance()<=4.6?'V  •  Lên vòng quay':'Vòng quay  '+Math.ceil(wheelDistance()*4)+' m  •  Xe '+Math.ceil(d)+' m'
 if(!hanoi&&!snowy&&market.hint)$('race').textContent=market.hint
 if(nearHome()&&!market.hint)$('race').textContent='N  •  Vào nhà'
 if(!hanoi&&!snowy){
  if(yard.atDoor(x,z)){
   if(garageLocked())$('race').textContent=yard.open?'Đang mở cửa gara':'O  ·  Mở gara'
   else $('info').textContent='O  ·  '+(yard.open?'Đóng':'Mở')+' gara'
  }
  if(yard.atLake(x,z))$('race').textContent='V  ·  Câu cá'
 }
 if(ride){$('info').textContent='C đổi góc · Chuột xoay · V xuống ga';$('speed').textContent='0';$('fuel').textContent='Ngắm phố tuyết';return}
 let a=Math.atan2(x-park.x,z-park.z)-yaw
 $('fuel').textContent=d<=3.5?'Đang đỗ':('Về xe  '+['↑','↖','←','↙','↓','↘','→','↗'][(Math.round(a/(Math.PI/4))%8+8)%8])
}
function driveTown(dt,priorYaw){
 yaw+=(Number(!!keys.KeyA)-Number(!!keys.KeyD))*dt*clamp(vel*.24,-1.7,1.85)/(1+Math.abs(vel)*.009)
 const sc=snowy?.25:1;let u=x-Math.sin(yaw)*vel*dt*sc,v=z-Math.cos(yaw)*vel*dt*sc
 const fence=hanoi&&Math.max(Math.abs(x),Math.abs(z))>4185&&touchesFence(x,z,yaw,vel,dt,carRadius,data.car?1.09:.48)
 if(fence||!cityIce(u,v)||snowy&&winter.hit(u,v,vel)){yaw=priorYaw;vel=0;cruise=false;return}
 odometer(Math.hypot(u-x,v-z)/sc)
 if(hanoi){townStep(u,v);return}
 const f=winter.at(winter.length),base=f.loc(0,-.55,7)
 if(Math.hypot(u-base.x,v-base.z)<1.65&&(u-x)*f.t.x+(v-z)*f.t.z<0){
 freeIce=false;iceFinish=backIce=true;iceRamp=7;iceLane=0;vel=Math.min(10,Math.abs(vel));cruise=false
 yaw=Math.atan2(f.t.x,f.t.z)
 }
 townStep(u,v)
}

function changeMap(toSnow){
 cancelDelivery()
 scenic=0
 ++mapSerial;transfer=false;hanoi=false;blockedAir=false;altitude=toSnow?212:235
 clearWalk();backIce=prize=false;iceRamp=0;freeIce=false
 if(toSnow&&!winter){
  winter=makeWinter(camera,scene.environment);winter.bridge=gateway(winter.scene,true)
  winter.toBridge=winter.route(winter.bridge)
 }
 if(toSnow&&!ba&&!phone)prepareBa().catch(console.warn)
 snowy=toSnow;applyLight();let w=snowy?winter.scene:scene
 w.add(vehicle);vehicle.scale.setScalar(snowy?.25:1)
 if(dragon)w.add(dragon.obj)
 cruise=false;curb=false;jolt=0;iceD=iceLane=0;iceFinish=false;mouse=0;bank=flightX=flightY=0
 camera.near=toSnow?.014:.065;camera.far=toSnow?2900:16000
 if(toSnow){racing=false;countdown=flying()?0:3.65;vel=time=0;x=-137;z=-40;y=flying()?53:24;yaw=-1.56;if(!flying())icy(0)}
 else{reset(false);if(flying()){x=830;y=235;z=-460;yaw=Math.PI}}
}
function odometer(d,gas=true){
 if(gas){trip+=d;frameTravel+=Math.sign(vel)*d}
 let old=Math.floor(data.meters/1000);data.meters+=d
 if(gas)data.fuel=Math.max(0,data.fuel-d)
 if(Math.floor(data.meters/1000)>old){data.gold+=300;ui();tell('+300 vàng • 1 km')}
}
function icy(dt){
 const dir=backIce?-1:1,move=dir*vel*dt
 if(iceFinish){
 let prev=iceRamp;iceRamp=clamp(iceRamp+move*.25,0,7)
 odometer(Math.abs(iceRamp-prev)*4)
 let f=winter.at(winter.length),p=f.loc(iceLane,.021-.55*iceRamp/7,iceRamp)
 x=p.x;y=Math.max(.017,p.y);z=p.z;yaw=Math.atan2(-f.t.x,-f.t.z)+(backIce?PI:0)
 if(iceRamp<=0&&move<0)iceFinish=false
 if(iceRamp>=7&&move>0){freeIce=true;y=.017;steer=mouse=0;vel=Math.min(vel,10);if(!ba)prepareBa().catch(console.warn)}
 return
 }
 if(vel>0||time)time+=dt
 if(iceD+move<0){
 let speed=Math.abs(vel)
 changeMap(false);x=830;z=GOLD_END+15;y=goldDeck(z)+.026;yaw=PI;vel=speed
 return
 }
 let pre=iceD;iceD=clamp(iceD+move,0,winter.length)
 odometer(Math.abs(iceD-pre))
 iceLane=clamp(iceLane-dir*steer*dt*1.6,-.92,.92)
 let f=winter.at(iceD),p=f.loc(iceLane,.024)
 x=p.x;y=p.y;z=p.z;yaw=Math.atan2(-f.t.x,-f.t.z)+(backIce?PI:0)
 if(iceD>=winter.length&&move>0){if(!prize){prize=true;data.gold+=1500;ui()}vel=Math.min(vel,12);iceFinish=true;cruise=false}
}
function specialHud(){
 let p=$('map'),w=p.width,h=p.height
 pen.clearRect(0,0,w,h);pen.save()
 const local=snowy&&!full&&(freeIce||flying())
 let scale=local?(flying()?.83:3.35):snowy?Math.min(w/720,h/720):Math.min(w/8800,h/14000)
 pen.translate(w/2,h/2);pen.scale(scale,scale);pen.translate(local?-x:snowy?0:-1500,local?-z:snowy?0:-1000)
 if(snowy){
  pen.fillStyle='#19293f';pen.beginPath();pen.arc(0,0,321,0,Math.PI*2);pen.fill()
  pen.drawImage(winter.plan,-2048/6,-2048/6,4096/6,4096/6)
 }
 pen.strokeStyle='#6ad9ee';pen.lineWidth=3/scale;pen.beginPath()
 if(snowy){for(let q of winter.mapPoints)pen.lineTo(q.x,q.z)}
 else{for(let q of path)pen.lineTo(q.x,q.z);pen.rect(-19*W,-55,60*W,7380)}
 pen.stroke()
 if(snowy){
  if(freeIce){pen.strokeStyle='#93ffc9';pen.beginPath();pen.lineWidth=2/scale
   for(const point of winter.toBridge)pen.lineTo(...point)
   pen.stroke()
  }
  drawGate(winter.bridge,scale)
 }
 if(snowy&&freeIce){
  const station=winter.wheel.station
 winter.toWheel??=winter.route(station)
 pen.strokeStyle='#ffe36f';pen.beginPath();pen.lineWidth=2/scale
 for(let p of winter.toWheel)pen.lineTo(...p)
 pen.stroke()
 pen.fillStyle='#ffe36f';pen.beginPath();pen.arc(station.x,station.z,6/scale,0,2*PI);pen.fill()
 pen.font='bold '+12/scale+'px Arial';pen.fillText('V',station.x+8/scale,station.z+4/scale)
 const base=winter.at(winter.length).loc(0,-.55,7)
 pen.fillStyle='#ffbc52';pen.beginPath();pen.arc(base.x,base.z,6/scale,0,2*PI);pen.fill()
 }
 const nav=snowy?petrolMap(winter,scale):null
 pen.translate(x,z);pen.rotate(-yaw);pen.scale(1/scale,1/scale)
 pen.fillStyle='#c3ff52';pen.beginPath();pen.moveTo(0,-10);pen.lineTo(7,8);pen.lineTo(-7,8);pen.fill();pen.restore()
 $('speed').textContent=Math.round(Math.abs(vel)*3.6);$('count').textContent=countdown>.65?Math.ceil(countdown-.65):countdown>0?'GO!':''
 $('race').textContent=(snowy?'THÀNH PHỐ TUYẾT':'QUẢNG CHÂU')+(flying()?'':freeIce?'  •  03 • Ba Đình   V • Vòng quay '+Math.round(wheelDistance()*4)+' m':backIce?'  •  Về map 1  •  '+Math.ceil(iceD+iceRamp*4)+' m':iceFinish?'  •  W xuống phố':'  /  '+Math.floor(iceD)+' / '+Math.round(winter.length)+' m  •  '+time.toFixed(1)+' s')
 $('info').textContent=flying()?flightInfo():cruise?cruiseKmh+' km/h':freeIce?'':'U quay đầu'
 fuelReadout(nav)
}
function viewDragon(t){
 let a=playing?yaw:orbit,scale=snowy?.25:1
 let pos=playing?new T.Vector3(x,y,z):new T.Vector3(830,210,-350)
 if(!playing){a=0;bank=flightY=0}
 dragon.obj.scale.setScalar(1)
 const climb=playing?clamp((sim-mountStart)/1.85,0,1):1
 dragon.move(pos,a,t,bank,flightY,climb)
 const frame=dragon.harness.frame
 const focus=frame.position.clone(),up=new T.Vector3(0,1,0).applyQuaternion(frame.quaternion)
 const nose=new T.Vector3(0,0,1).applyQuaternion(frame.quaternion),right=new T.Vector3().crossVectors(up,nose)
 const target=focus.clone().addScaledVector(up,2.35)
 if(!playing){
  camera.position.copy(target).addScaledVector(nose,14*Math.cos(orbit)*zoom).addScaledVector(right,17*Math.sin(orbit)*zoom).addScaledVector(up,5*zoom)
 }else if(view&&climb===1){
  camera.position.copy(target).addScaledVector(up,1.31).addScaledVector(nose,1.65)
  target.copy(camera.position).addScaledVector(nose,15).addScaledVector(up,-4.7)
 }else{
  const fly=T.MathUtils.smoothstep(sim-mountStart,1.18,2.65)
  camera.position.copy(target).addScaledVector(nose,-3.6-5.8*fly).addScaledVector(right,-5.7+3.45*fly).addScaledVector(up,2+2.41*fly)
  target.addScaledVector(nose,3.7*fly)
 }
 camera.lookAt(target)
 camera.fov=playing?63:53;camera.updateProjectionMatrix()
}

function checkpoint(){
 if(!playing||!ready||transfer)return
 const p=park||{x,y,z,yaw}
 data.resume={roadVersion:20,x:p.x,y:p.y,z:p.z,yaw:p.yaw,car:data.car,hanoi,snowy,freeIce,iceD,iceLane,iceFinish,iceRamp,backIce,prize,racing,next,time,trip}
}
function canResume(){
 const p=data.resume
 return p&&p.car===data.car&&[p.x,p.y,p.z,p.yaw,p.iceD,p.iceLane,p.iceRamp,p.next,p.time,p.trip].every(Number.isFinite)&&p.next>=1&&p.next<=13&&Math.abs(p.x)<7000&&Math.abs(p.z)<8000
}
function refreshResume(){
 $('resume').hidden=!canResume();$('resume').disabled=!ready
 if(canResume())$('resume').textContent='Tiếp tục · '+(data.resume.hanoi?'Ba Đình':data.resume.snowy?'Thành phố tuyết':data.resume.racing?'Đường đua':'Quảng Châu')
}
$('resume').onclick=()=>{
 if(!ready||!canResume())return
 const p={...data.resume}
 start(false);if(p.snowy||p.hanoi)changeMap(true)
 if(p.hanoi){crossMap(true,p);return}
 restore(p)
}
function restore(p){
 ;({x,y,z,yaw,freeIce,iceD,iceLane,iceFinish,iceRamp,backIce,prize,racing,next,time,trip}=p)
 if(!p.roadVersion&&!flying()){
  if(hanoi||snowy&&freeIce){
   const g=gate(),pos=g.local(x,z),old=snowy?156:114
   if(pos.d>0&&pos.d<old+1&&Math.abs(pos.v)<7)({x,y,z}=g.point(pos.d*g.L/old,pos.v))
  }else if(!snowy){
   if(Math.abs(x-830)<14&&z>=-1065&&z< -55){z=-55+(z+55)*.7;y=goldDeck(z)+.025}
   for(let i=0;i<2;i++)if(Math.abs(bridges[i]-x)<10&&z>=edge[i]&&z< -100)y=bridgeDeck(z,edge[i])
  }
 }
 // Older saves could park inside the steps or the newly solid crowd.
 if((hanoi||snowy&&freeIce)&&!flying()&&!cityIce(x,z)){
  let found=false
  for(let d=.5;d<=42&&!found;d+=.5)for(let i=0;i<24;i++){
   const u=x+Math.cos(i*PI/12)*d,v=z+Math.sin(i*PI/12)*d
   if(cityIce(u,v)){x=u;z=v;y=townY(u,v);found=true;break}
  }
  if(!found){const g=gate();({x,y,z}=g.point(12));yaw=g.angle}
 }
 if(flying())altitude=clamp(y*(snowy?4:1),snowy?152:36,300)
 if(snowy)iceD=clamp(iceD,0,winter.length)
 countdown=0;vel=0;cruise=false
}
window.addEventListener('pagehide',checkpoint,true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint()},true)
let countdown=0,braking=0,mouse=0,manual=0,full=false,epoch=0,signal='',lastSave=0
if(!Number.isFinite(data.fuel)||data.fuel<0)data.fuel=80000;data.meters??=0
if(!data.longTrack){data.best=[];data.longTrack=true}

let delivery=null,fuelMessage='',fuelUntil=0
const atPump=()=>hanoi?ba.petrol.near(x,z):snowy?freeIce&&winter.petrol.near(x,z):pumps.some(p=>(x-p.x)**2+(z-p.z)**2<324)
function petrolMap(town,scale){
 let nav=null
 if(!flying()&&!walking&&(full||data.fuel<=10000)){
  if(snowy&&!freeIce){
   const end=winter.dock
   const ground=town.petrol.route(end.x,end.z,town.open,town.bridge)
   const i=Math.floor(iceD/winter.length*(winter.mapPoints.length-1))
   nav={best:[{x,z},...winter.mapPoints.slice(i),...ground.best],len:winter.length-iceD+(7-iceRamp)*4+ground.len}
  }else nav=town.petrol.route(x,z,town.open,town.bridge)
 }
 drawPetrol(pen,scale,town.petrol.sites,nav,full||snowy&&!freeIce,x,z)
 return nav
}
function fuelReadout(nav){
 const label=$('fuel')
 label.style.color='white'
 if(flying()){label.textContent='Độ cao '+Math.round(y*(snowy?4:1))+' m';return}
 const low=data.fuel<=10000,near=atPump()
 const distance=nav&&Number.isFinite(nav.len)?Math.round(nav.len)+' m':''
 const hint=delivery||!data.fuel?'':near&&data.fuel<80000?(phone?'Xăng':'F đổ đầy')+' · 400 vàng':low?'Sắp hết xăng · '+(nav?.direct?'Hướng trạm ':'Trạm ')+distance:cruise&&hanoi?cruiseKmh+' km/h':''
 label.style.color=low?'#ffba43':'white'
 label.textContent='⛽ '+(data.fuel/1000).toFixed(2)+' / 80 km'+(hint?'　'+hint:'')
}
function fuelNote(msg){fuelMessage=msg;fuelUntil=performance.now()+3000}
function cancelDelivery(){
 delivery=null;fuelUntil=0
 $('supply').hidden=true
}
function finishFill(){
 const emergency=!data.used&&data.gold<400
 cancelDelivery()
 if(emergency&&data.fuel>0)return fuelNote('Cần 400 vàng')
 if(!data.used&&!emergency)data.gold-=400
 data.fuel=emergency?2000:80000
 checkpoint();ui();save()
 fuelNote(emergency?'Hỗ trợ 2 km để kiếm vàng':'Đã đổ đầy · 80 km')
}
function fill(){
 if(delivery||flying()||walking||pending||!playing||transfer)return
 if(data.fuel>=80000)return fuelNote('Bình đã đầy')
 if(Math.abs(vel)>.3&&data.fuel>0)return fuelNote('Dừng xe để tiếp tế')
 if(!data.used&&data.gold<400&&data.fuel>0)return fuelNote('Cần 400 vàng')
 vel=mouse=steer=0;cruise=false
 if(atPump()&&(data.used||data.gold>=400))return finishFill()
 delivery={left:10000,stamp:performance.now()}
 $('supplyCost').textContent=!data.used&&data.gold<400?'Hỗ trợ 2 km':data.used?'80 km':'80 km  ·  400 vàng'
 $('supply').hidden=false
 updateDelivery(delivery.stamp)
}
function updateDelivery(now){
 if(!delivery)return
 delivery.left-=Math.max(0,now-delivery.stamp)
 delivery.stamp=now
 if(delivery.left<=0){finishFill();return}
 $('supplyTime').textContent=Math.ceil(delivery.left/1000)+' s'
 $('supplyBar').style.transform='scaleX('+(1-delivery.left/10000)+')'
}
const vehicle=new T.Group(),body=new T.Group();scene.add(vehicle);vehicle.add(body)
let shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x040513,transparent:true,opacity:.56,depthWrite:false}));shadow.rotation.x=-PI/2;shadow.position.y=.032;vehicle.add(shadow)
let loader=new GLTFLoader(),model,rider,serial=0,playing=false,paused=false,ready=false,orbit=2.43,zoom=1,view,quality,mood,ctx,engine,waves=[],vel=0,yaw=0,x,z,y,steer=0,time=0,next=1,racing=false,laps=0,notice='',until=0,frames=0
const models=[]
 const extras={}
 
 data.slots??={}
 function slotReady(id){return !!(data.slots[id]&&extras[id])}
 function showSlot(id){$(customNames[id].toLowerCase()).hidden=!slotReady(id)}
 await Promise.all([3,4].map(async id=>{
 const name=customNames[id]
 const files=[]
 extras[id]=files.find(f=>f.toUpperCase()===name+'.GLB')||files[0]
 showSlot(id)
 }))
 if(data.id>2&&!slotReady(data.id))data.id=0
 function unlockUI(){if(!data.aaUnlocked||!models.length)return
 $('aa').hidden=false;$('custom').hidden=models.length<2
 if(!models.includes(data.extra))data.extra=models.find(f=>f.toLowerCase()==='aa.glb')||models[0]
 $('custom').add(new Option('Chọn nhân vật từ thư mục…',''))
 for(let file of models)$('custom').add(new Option(file.slice(0,-4),file))
 $('custom').onchange=()=>{data.extra=$('custom').value;data.id=data.extra?2:0;person()}
 }
 unlockUI()
 if(data.id===2&&(!data.aaUnlocked||!models.includes(data.extra)))data.id=0
let aaAngle=0;$('spinAA').onclick=()=>aaAngle+=Math.PI/4
 const opts=all('#settings input,#settings select')
function applyLight(){
 renderer.toneMappingExposure=snowy?.49:hanoi?1:.93
 renderer.domElement.style.filter='brightness('+($('light').value*(snowy?.78:1))+'%)'
}
function config(){
 for(let e of opts)data.prefs[e.id]=e.tagName==='SELECT'?e.selectedIndex:e.type==='checkbox'?e.checked:e.value
 view=+$('cam').selectedIndex;quality=Math.min(2,$('quality').selectedIndex);mood=[0,1,2,2,0][$('mood').selectedIndex]??0
 applyLight()

 tracks.config();tv.config();if(!$('petChoice').selectedIndex)buddy.hide();else buddy.preload($('petChoice').selectedIndex);cheers.muted=$('silence').checked
 save()
}
let renderScale=1,frameAverage=22,checkAt=0
function size(){
 const ultra=$('quality').selectedIndex===3
 const maximum=phone?[410000,720000,1150000,1780000][$('quality').selectedIndex]:ultra?8294400:[850000,1950000,3686400][quality]
 const ratio=ultra?Math.min(2,Math.max(1.5,devicePixelRatio)):[.8,1,Math.min(Math.max(devicePixelRatio,1.18),1.5)][quality]
 renderer.setPixelRatio(Math.min(ratio,Math.sqrt(maximum/(innerWidth*innerHeight)))*renderScale);renderer.setSize(innerWidth,innerHeight)
 home.refresh()
 camera.aspect=innerWidth/innerHeight;film.resize(renderer.domElement.width,renderer.domElement.height);world.resize(quality===2?1050:480,quality===2?620:270)
}
for(let e of opts){let v=data.prefs[e.id];if(v!=null){if(e.tagName==='SELECT')e.selectedIndex=v;else if(e.type==='checkbox')e.checked=v;else e.value=v}e.oninput=()=>{config();if(e.id==='quality'){renderScale=1;size()}}}
config();size();onresize=size
function sound(){
 tracks.start()
 cheers.play().catch(()=>{})
 if(ctx){ctx.resume();return}
 ctx=new AudioContext();config()
 engine=ctx.createGain();engine.gain.value=0
 let filter=ctx.createBiquadFilter();filter.frequency.value=540;filter.connect(engine).connect(ctx.destination)
 for(let type of ['sawtooth','triangle','square']){let osc=ctx.createOscillator();osc.type=type;osc.connect(filter);osc.start();waves.push(osc)}

}
const level=()=>data.lv[data.car],top=()=>[224,202,183,165,275,303][data.car]+level()*12
function ui(){
 refreshResume()
 $('custom').value=data.id===2?data.extra:''; $('dragon').hidden=!data.dragon
 $('spinAA').textContent='↻ Xoay '+customNames[data.id];$('spinAA').hidden=data.id<2||flying();
 $('upgrade').hidden=flying()
 $('free').textContent=flying()?'Bay tự do':'Dạo phố'

 $('gold').textContent='◆ '+(data.used?'∞':data.gold.toLocaleString('vi'))+' vàng'
 all('.car').forEach((e,i)=>e.classList.toggle('on',i===data.car));all('.person').forEach((e,i)=>e.classList.toggle('on',i===data.id))
 $('stats').textContent=(data.fuel<=0?'Hết xăng • F tiếp tế tại chỗ  |  ':'')+'Cấp '+level()+'　 •　'+top()+' km/h　 •　0–100: '+(100/3.6/acc()).toFixed(1)+' s'
 $('upgrade').textContent='↑ Nâng động cơ　◆ '+(level()+1)*500
 if(flying())$('stats').textContent=phone?'Dragon · Dùng phím mũi tên để bay':'Dragon · Chuột lái · W / S nâng hạ · Giữ chuột tăng tốc';$('upgrade').disabled=false;save()
}
function acc(){return [10,8,7,6.5,12,14][data.car]+level()*1.15}
$('claim').onclick=async()=>{let msg='Mã không hợp lệ'
 const input=$('code').value.trim().toLowerCase()
 const hashed=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input))),n=>n.toString(16).padStart(2,'0')).join('')
 if(hashed==='1a828ee4757611520bc35d1c2908959f7adb25c11be9479966d379f592722fae'){data.used=true;msg='Đã mở vàng vô hạn!'}if(hashed==='42b8846fb21b8bfdd23b1f9fe78b4e80f4be5c872295135a2277880f74707914'){data.dragon=true;msg='Đã mở Dragon!'}
 $('msg').textContent=msg;ui()}
$('upgrade').onclick=()=>{let cost=500*(level()+1);if(data.used||data.gold>=cost){if(!data.used)data.gold-=cost;data.lv[data.car]++;$('msg').textContent='Đã nâng cấp động cơ'}else $('msg').textContent='Chưa đủ vàng';ui()}
async function person(){
 if(data.id>2&&!slotReady(data.id))data.id=0
 let n=++epoch;showOriginal=false;ui();const mount=flying(),car=mount?0:data.car
 let r
 try{r=data.id>2?await customDriver(extras[data.id],car,customNames[data.id]+'/'):data.id===2?await customDriver(data.extra,car):await driver(data.id,car)}
 catch(e){if(n!==epoch)return;console.error(e);$('msg').textContent='Không tải được nhân vật';data.id=1;ui();r=await driver(1,car)}
 if(n!==epoch){r.dispose();return}
 if(dragon)dragon.harness.attach(null)
 if(rider){body.remove(rider.group);rider.dispose()}
 rider=r;body.add(r.group)
 if(mount){const rig=await r.makeWalker(data.walkFlip[data.id]??false);if(n!==epoch){rig.dispose();return}dragon.harness.attach(rig)}
}
async function load(){
 epoch++;let id=++serial,c=data.car;showOriginal=false;if(dragon)dragon.obj.visible=false;ready=false;$('myHome').disabled=true;$('go').disabled=$('free').disabled=true;$('go').textContent='Đang tải…';ui()
 try{
 if(flying()){
 if(!dragon){dragon=makeDragon();scene.add(dragon.obj)}
 await person();if(id!==serial)return;dragon.obj.visible=true;ready=true;$('go').disabled=$('free').disabled=false;$('go').textContent='Cất cánh';ui();return
 }
 let [g]=await Promise.all([loader.loadAsync(''+'YMSPDF'[c]+'.glb'),island])
 if(id!==serial)return
 if(model){body.remove(model);model.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(let t of Object.values(o.material))if(t?.isTexture)t.dispose();o.material.dispose()}})}
 model=g.scene
 let pivot=new T.Group();pivot.add(model)
 model.position.set(...[[0,.397,.223],[0,.133,0],[5,0,9.912],[0,-.015,0],[0,.004,0],[0,.009,0]][c]);pivot.rotation.y=c===5?-PI/2:c?PI:0
 if(c>=4){
 model.scale.setScalar(c===4?100:.755)
 model.traverse(o=>{if(!o.isMesh)return
 let m=o.material
 if(/windows|^glass$|Light_Glass/i.test(m.name)){m.transparent=true;m.opacity=.32;m.alphaTest=0;m.depthWrite=false;m.color.setHex(0x587984)}
 else if(c===4&&!/badges|emiss/i.test(m.name)){m.transparent=false;m.depthWrite=true;m.opacity=1;m.alphaTest=0;m.color.setHex(0xffffff);m.roughness=.43;if(/mm_ext1/.test(m.name)){m.metalness=.32;m.roughness=.24;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb+=vec3(.042,.11,.16);')}}}
 })
 }
 const bb=new T.Box3().setFromObject(pivot,true)
 carRadius=Math.hypot(Math.max(Math.abs(bb.min.x),Math.abs(bb.max.x)),Math.max(Math.abs(bb.min.z),Math.abs(bb.max.z)))+.12
 spinWheels=wheelDrive(pivot,c);model=pivot;body.add(model);await person();if(id!==serial)return
 $('myHome').disabled=false;shadow.scale.set(c?.96:.37,c?2:1.21,1)
 ready=true;$('go').disabled=$('free').disabled=false;$('go').textContent='Đua 1 vòng';ui()
 }catch(e){console.error(e);$('msg').textContent='Chưa tải được model'}
}
all('.car').forEach((e,i)=>e.onclick=()=>{if(i!==data.car){data.car=i;load()}})
all('.person').forEach((e,i)=>e.onclick=()=>{if(i>2&&!slotReady(i))return;if(i===2&&(!data.aaUnlocked||!models.length))return;data.id=i;if(i===2&&!data.extra)data.extra=models[0];person()})
function reset(r=true){
 clearBanner()
 trip=frameTravel=0
 cruise=false;curb=false;jolt=0
 countdown=r?3.65:0;manual=mouse=braking=0;racing=r;next=1;time=0;vel=steer=0
 x=r?path[0].x:bridges[0];z=r?path[0].z:-236;y=r?H:bridgeDeck(z,edge[0]);yaw=r?heading(0):PI
 notice='';until=0
}
function panels(){if(delivery)delivery.stamp=performance.now();if(!playing)buddy.hide();if(paused)buddy.quiet();tv.pause(paused);if(!playing&&full){full=false;$('map').classList.remove('full');$('map').width=224;$('map').height=164}if((paused||!playing)&&document.pointerLockElement)document.exitPointerLock();settings.hidden=!paused;menu.hidden=playing||paused;hud.hidden=!playing||paused;$('tip').hidden=menu.hidden;for(let k in keys)keys[k]=false;document.activeElement?.blur()}
function rescue(){
 if(!ready||transfer||delivery)return
 if(flying()){checkpoint();save();playing=paused=false;changeMap(false);panels();refreshResume();return}
 if(playing&&!data.fuel){
  if(paused){paused=false;panels()}
  if(walking){
   if(park){x=park.x;y=park.y;z=park.z;yaw=park.yaw}
   clearWalk()
  }
  scenic=0;fill();return
 }
 start(false)
 held=false;stepRate=walkPitch=0;signal=''
 if(!data.fuel)fill()
 else tell('Đã về cầu')
 save()
}
$('myHome').onclick=()=>{
 if(!ready||flying())return
 start(false);home.exterior()
 x=W+12.5;z=-5.3;y=2.54;yaw=-2.20;vel=0
 tell('Nhà tôi  •  E xuống xe  •  N vào nhà')
}
$('rescue').onclick=rescue
window.addEventListener('pageshow',e=>{if(e.persisted&&playing){prev=performance.now();panels()}})
function start(r){if(!ready)return;playing=true;paused=false;showOriginal=false;held=false
 mountStart=sim;changeMap(false);if(!flying())reset(r);else vel=0;panels();sound()
 if(!phone&&!flying())renderer.domElement.requestPointerLock?.()?.catch(()=>{})}
renderer.domElement.onpointerdown=()=>held=true
window.addEventListener('pointerup',()=>held=false)
$('go').onclick=()=>start(true);$('free').onclick=()=>start(false)
$('garage').onclick=()=>{checkpoint();save();playing=paused=false;changeMap(false);reset();panels();refreshResume()}
$('gear').onclick=$('back').onclick=()=>{checkpoint();save();paused=!paused;panels()}
onkeydown=e=>{
 if(wheelAsk.open){
  if(['KeyY','KeyN','Escape'].includes(e.code)){e.preventDefault();wheelAnswer(e.code==='KeyY')}
  return
 }
 if(tv.busy||transfer||e.target.tagName==='INPUT'&&e.code!=='Escape')return
 if(e.code==='Space')e.preventDefault()
 if(e.code==='KeyT'&&!e.repeat&&e.target.id!=='code'){rescue();return}
 if(e.repeat)return
 if(delivery&&playing&&!paused){
  if(e.code==='KeyX'){cancelDelivery();fuelNote('Đã hủy tiếp tế');return}
  if(!['Escape','KeyG','KeyM','KeyC'].includes(e.code))return
 }
 keys[e.code]=true
 if(e.code==='Escape')$('gear').click()
 if(e.code==='KeyG')$('garage').click()
 if(!playing||paused)return
 if(home.inside){home.key(e.code);return}
 if(hanoi&&e.code==='KeyP'&&!flying()&&Math.abs(vel)<.2){
  scenic=(scenic+1)%4;cruise=false;vel=0;return
 }
 if(scenic){scenic=0;if(e.code==='KeyC'||e.code==='KeyM')return}
 if(fish.active){fish.key(e.code);return}
 if(!snowy&&!hanoi&&!flying()){
  if(walking&&yard.atLake(x,z)&&e.code==='KeyV'){
   jump=jumpV=mouse=0;fish.key('KeyV');return
  }
  if(yard.atDoor(x,z)){
   if(e.code==='KeyO'){tell(yard.toggle(x,z,park,walking?.38:carRadius));return}
   if(!walking&&e.code==='KeyB'){
    if(!yard.ready||Math.abs(vel)>1){tell('Dừng xe và mở hết cửa');return}
    x=W+23;z=-18;y=2.67;yaw=PI/2;vel=0;checkpoint();save();onFoot();return
   }
  }
 }
 if(['KeyJ','KeyK','KeyL'].includes(e.code)){buddy.cue(['KeyJ','KeyK','KeyL'].indexOf(e.code)+1,sim);return}
 if(walking&&market.busy)return
 if(walking&&!snowy&&e.code==='KeyF'){if(!jump)market.buy(sim);return}
 if(walking&&!ride&&e.code==='Space'&&!jump){jumpV=5.6;jump=.001;return}
 if(walking&&e.code==='KeyN'&&nearHome()){jump=jumpV=0;checkpoint();save();home.enter(0,walker);return}
 if(walking&&e.code==='KeyV'&&snowy&&freeIce){boardWheel();return}
 if(ride&&e.code==='KeyC')ride.inside=!ride.inside
 if(ride&&e.code!=='KeyM')return
 if(e.code==='KeyE'){onFoot();return}
 if(walking&&e.code==='KeyH'&&data.id>=2){
 const flip=!(data.walkFlip[data.id]??false),nextRig=rider.makeWalker(flip)
 nextRig.group.scale.copy(walker.group.scale);nextRig.group.rotation.copy(walker.group.rotation)
 walker.group.parent.add(nextRig.group);walker.group.removeFromParent();walker.dispose();walker=nextRig
 data.walkFlip[data.id]=flip;save();return
 }
 if(walking&&e.code!=='KeyM')return
 if(e.code==='KeyC'){$('cam').selectedIndex=(view+1)%(flying()?2:4);config()}
 if(e.code==='KeyR'){if(hanoi){placeCity(true);const p=ba.bridge.point(12);x=p.x;y=flying()?160:p.y;z=p.z;yaw=ba.bridge.angle;vel=0;altitude=160}else if(snowy||flying())changeMap(snowy);else reset()}
 if(e.code==='KeyI'&&!flying()){cruise=!cruise;cruiseKmh=120}
 if(cruise&&/^(Digit|Numpad)[12]$/.test(e.code))cruiseKmh=clamp(cruiseKmh+(e.code.endsWith('1')?-20:20),20,Math.floor(top()/20)*20)
 if(e.code==='KeyU'&&snowy&&!freeIce&&!flying()&&countdown<=.65){
 backIce=!backIce;yaw+=PI;cruise=false;vel=mouse=steer=0
 }

 if(e.code==='KeyM'){full=!full;$('map').classList.toggle('full',full);$('map').width=full?770:224;$('map').height=full?960:164}
 if(e.code==='KeyF')fill()
}
onkeyup=e=>keys[e.code]=false
const touch=touchControls(renderer.domElement,(dx,dy)=>{
 if(tv.busy||paused||delivery)return
 if(home.inside){home.mouse(dx*1.6,dy*1.6);return}
 if(ride){turnCabin(dx*1.7,dy*1.7);return}
 if(walking)walkPitch=clamp(walkPitch+dy*.007,-.8,2.1)
 if(!flying()){mouse-=dx*.006;manual=1}
})
function padMode(){
 if(!playing||paused||tv.busy||transfer||wheelAsk.open)return ''
 if(delivery)return 'supply'
 if(!walking&&!flying()&&!data.fuel&&!scenic)return 'empty'
 if(fish.active)return 'fish'
 if(scenic)return 'scenic'
 if(home.inside)return home.mode==='pc'?'pc':home.mode?'rest':tv.active?'tv':home.focus?'pet':'house'
 return ride?'wheel':walking?'walk':flying()?'flight':'drive'
}
onblur=()=>{if(tv.busy||wheelAsk.open)return;checkpoint();flush();if(playing&&!paused)$('gear').click()}
document.addEventListener('mousemove',e=>{
 if(tv.busy||phone||wheelAsk.open||delivery)return
 if(home.inside&&!paused){home.mouse(e.movementX,e.movementY);return}
 if(ride&&!paused){turnCabin(e.movementX,e.movementY);return}
 if(walking&&!ride&&playing&&!paused)walkPitch=clamp(walkPitch+e.movementY*.005,-.8,2.1)
 if(flying()&&playing&&!paused){flightX=clamp(e.clientX/innerWidth*2-1,-1,1);flightY=clamp(1-e.clientY/innerHeight*2,-1,1);return}
 if(playing&&!paused&&countdown<=.65&&e.movementX){mouse-=clamp(e.movementX,-110,110)*.0042;manual=1}
})
renderer.domElement.onclick=()=>{if(!phone&&playing&&!paused&&!flying())renderer.domElement.requestPointerLock?.()?.catch(()=>{})}
renderer.domElement.onpointermove=e=>{if(!playing&&e.buttons){if(e.shiftKey&&data.id>=2)aaAngle+=e.movementX*.012;else orbit-=e.movementX*.009}}
renderer.domElement.onwheel=e=>zoom=clamp(zoom+e.deltaY*.0007,.72,1.65)
function tell(t){notice=t;until=performance.now()+2700}
function step(dt){
 if(transfer||fish.active||scenic||delivery)return
 if(walking){if(!ride)stroll(dt);return}
 if(flying()){flight(dt);return}
 if(countdown>.65||data.fuel<=0){vel=0;return}
 const throttle=keys.KeyW,brake=keys.KeyS
 if(brake||keys.Space||keys.KeyZ)cruise=false
 braking=brake?braking+dt:0
 let turn=Number(!!keys.KeyA)-Number(!!keys.KeyD)
 let priorYaw=yaw,angle=mouse*(1-Math.exp(-dt*20));mouse-=angle;yaw+=angle;manual-=dt
 steer+=(clamp(turn+angle/dt*.36,-1,1)-steer)*Math.min(1,dt*8)
 if(cruise)vel+=clamp(cruiseKmh/3.6-vel,-20*dt,acc()*dt)
 else if(keys.KeyZ&&!brake)vel=Math.max(-8,vel-dt*6)
 else if(throttle&&!brake&&!keys.Space)vel=Math.min(top()/3.6,vel+dt*acc())
 else vel=Math.sign(vel)*Math.max(0,Math.abs(vel)-dt*(keys.Space?39:brake?6+Math.min(32,braking*32):3))
 if(snowy||hanoi){if(hanoi||freeIce)driveTown(dt,priorYaw);else icy(dt);return}
 let [idx,d]=racing?near(x,z):[0,Infinity]
 let a=heading(idx),diff=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw))
 if(racing&&$('assist').checked&&manual<=0&&!turn&&d<12&&Math.abs(diff)<1.35&&vel>0){
 let q=path[(idx+2+Math.round(vel*.02))%720],target=Math.atan2(x-q.x,z-q.z)
 yaw+=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw))*Math.min(1,dt*(4+vel*.07))
 }
 yaw+=turn*dt*clamp(vel*.24,-1.7,1.85)/(1+Math.abs(vel)*.009)
 let u=x-Math.sin(yaw)*vel*dt,v=z-Math.cos(yaw)*vel*dt
 let [j,dist]=v< -1150?near(u,v):[0,Infinity],b=bridges.findIndex((n,i)=>Math.abs(u-n)<8.95&&v>=edge[i]&&v<=-95)
 const dx=Math.abs(u-Math.round(u/W)*W),dz=Math.abs(v+55-Math.round((v+55)/123)*123)
 let city=v>=-100&&v<=7343&&u>=-19*W-18&&u<=41*W+18&&Math.min(dx,dz)<18
 let golden=Math.abs(u-830)<13.8&&v<=-55&&v>=GOLD_END
 if(Math.abs(u-830)<14&&v< GOLD_END&&z>=GOLD_END){changeMap(true);return}
 if((v>7332||u< -19*W-7||u>41*W+7)&&z>=-100){changeMap(true);return}
 const radius=data.car?1.08:.44
 let plot=yard.allowed(u,v,radius,false)
 if(!flying()&&u>W+9&&u<W+W-8&&Math.abs(v)<54){
  for(const f of [-1,-.5,.5,1]){
   const reach=f*Math.max(.2,carRadius-radius)
   if(yard.allowed(u+reach*Math.sin(yaw),v+reach*Math.cos(yaw),radius,false)===false){plot=false;break}
  }
 }
 if(plot===false){yaw=priorYaw;vel=0;cruise=false;return}
 if(plot)city=true
 if(streets.blocked(x,z,u,v)){vel=0;signal='Đèn đỏ • Chờ đèn xanh';return}
 if(city&&market.hit(u,v,data.car?1.05:.4)){vel=0;cruise=false;signal='Quầy hàng';return}
 if(streets.collision(x,z,u,v,carRadius)){cruise=false;vel=0;signal='Có xe phía trước';return}
 if(city&&Math.abs(vel)>.1&&streets.pedestrian(x,z,u,v)){vel=0;cruise=false;jolt=.25;signal='Dừng xe';return}
 if(dist<9||b>=0||city||golden){
 odometer(Math.hypot(x-u,z-v))
 let up=city&&Math.min(dx,dz)>14
 if(up!==curb){curb=up;jolt=.34}
 x=u;z=v;y=dist<9?H:golden?goldDeck(z)+.025:b>=0?bridgeDeck(z,edge[b]):plot?yard.ground(x,z):streetLevel(x,z,curb)
 if(dist>=9&&racing){racing=false;tell('Tự do khám phá • R để đua lại')}
 }else{vel=0;cruise=false;signal='Z lùi · T cứu hộ'}
 if(racing){
 if(time||Math.abs(vel)>.05)time+=dt
 let gate=next*60%720,pt=path[gate],ang=heading(gate);if((j===gate||j===(gate+1)%720)&&((x-pt.x)*Math.sin(ang)+(z-pt.z)*Math.cos(ang))<=0&&time>0){
 next++;announce(next)
 if(next===13){racing=false;data.gold+=1500;data.best[data.car]=Math.min(time,data.best[data.car]||Infinity);ui();tell('+1.500 vàng')}
 }
 }
}
const pen=$('map').getContext('2d')
function draw(){
 $('unit').textContent='km/h'
 if(hanoi)return baHud()
 if(snowy||flying())return specialHud()
 pen.clearRect(0,0,770,960);pen.save()
 let scale=full?.072:z<GOLD_END?.39:walking?1.58:.84
 pen.translate(full?385:112,full?480:82);pen.scale(scale,scale)
 const snap=v=>v
 if(!full&&z< GOLD_END)pen.rotate(yaw)
 pen.translate(full?-1510:-snap(x),full?-1300:-snap(z))
 function line(arr,c,w){pen.strokeStyle=c;pen.lineWidth=w;pen.beginPath();arr.forEach(p=>pen.lineTo(p.x,p.z));pen.stroke()}
 if(!full&&z>=-1200){
  pen.fillStyle='#1a3841';pen.fillRect(-19*W,-116,60*W,7450)
  pen.fillStyle='#284956';pen.fillRect(-19*W,-1160,60*W,1054)
  pen.fillStyle='#376252';pen.fillRect(W+17,-37,W-34,87)
  line([{x:W+17,z:-9.7},{x:W+42,z:-9.7},{x:W+42,z:4},{x:W+48,z:4}],'#d6bf90',1.54)
  pen.fillStyle='#4486a6';pen.beginPath();pen.ellipse(W+58,4,16,13,0,0,Math.PI*2);pen.fill()
  pen.fillStyle='#98a0ae';pen.fillRect(W+18,-22,10,8);pen.fillRect(W+17,-.66,13.4,10.72)
 }
 line([{x:830,z:-55},{x:830,z:GOLD_END}],'#ffd75c',25)
 line([...path,path[0]],'#e7edf6',19)
 bridges.forEach((x,i)=>line([{x,z:edge[i]},{x,z:-98}],'#28fce6',17))
 for(let i=-19;i<=41;i++)line([{x:i*W,z:-100},{x:i*W,z:7332}],'#7f8ba4',15)
 for(let i=0;i<=60;i++)line([{x:-19*W,z:i*123-55},{x:41*W,z:i*123-55}],'#7f8ba4',15)
 if(!full){
  for(const car of streets.cars)if(car.o.visible){
   let p=car.o.position;pen.beginPath();pen.arc(p.x,p.z,3.2/scale,0,2*PI);pen.fillStyle='#4ff4fa';pen.fill();pen.strokeStyle='#172332';pen.lineWidth=1/scale;pen.stroke()
  }
 }
 if(park){pen.fillStyle='#ffe52d';pen.fillRect(park.x-4/scale,park.z-4/scale,8/scale,8/scale)}
 if(racing){
  for(let j=1;j<=12;j++){
   const q=path[(j*60)%720]
   pen.fillStyle=j<next?'#59eab2':'#cadbe6';pen.beginPath();pen.arc(q.x,q.z,(full?7:3.5)/scale,0,2*PI);pen.fill()
   if(full){pen.fillStyle='#101825';pen.textAlign='center';pen.font='bold '+10/scale+'px Arial';pen.fillText(j,q.x,q.z+3/scale);pen.textAlign='left'}
  }
  const p=path[next*60%720]
  pen.strokeStyle='#58ffbc';pen.lineWidth=2/scale;pen.beginPath();pen.arc(p.x,p.z,(full?10:5)/scale,0,2*PI);pen.stroke()
  if(!full){
   const dx=p.x-x,dz=p.z-z,ex=dx*Math.cos(yaw)-dz*Math.sin(yaw),ez=dx*Math.sin(yaw)+dz*Math.cos(yaw)
   const limit=Math.max(Math.abs(ex)*scale/97,Math.abs(ez)*scale/67)
   if(limit>1){
    pen.beginPath();pen.arc(x+dx/limit,z+dz/limit,6/scale,0,2*PI)
    pen.fillStyle='#77ffc8';pen.fill();pen.strokeStyle='#183d30';pen.lineWidth=2/scale;pen.stroke()
   }
   const [i]=near(x,z)
   pen.strokeStyle='#aff76e';pen.lineWidth=4/scale;pen.beginPath()
   for(let j=0;j<=8;j++){let u=path[(i+j)%720];pen.lineTo(u.x,u.z)}
   pen.stroke()
  }
 }
 let low=data.fuel<=10000,nav=low||full?route(x,z):{len:Infinity,best:[]}
 pen.fillStyle='#82ffe6';pen.font='bold '+13/scale+'px Arial';pen.fillText('⌂ Nhà',home.door.x+4/scale,home.door.z-5/scale)
 pen.fillStyle='#ffba69';if(!full){pen.fillText('♨',W+17,24);pen.fillStyle='#ffd576';pen.fillText('P',W+23,-23);pen.fillStyle='#76edff';pen.fillText('Ao',W+61,10)}
 if(low||full)line(nav.best,'#ffbc42',6/scale)
 for(let p of pumps){pen.fillStyle='#1dca91';pen.fillRect(p.x-9/scale,p.z-9/scale,18/scale,18/scale);pen.font='bold '+14/scale+'px Arial';pen.fillStyle='#031729';pen.fillText('F',p.x-4/scale,p.z+5/scale)}
 fuelReadout(nav)
 $('count').textContent=countdown>.65?Math.ceil(countdown-.65):countdown>0?'GO!':''
 pen.translate(x,z);pen.rotate(-yaw);pen.scale(1/scale,1/scale);pen.fillStyle='#faffec';pen.strokeStyle='#131b2d';pen.lineWidth=2;pen.beginPath();pen.moveTo(0,-11);pen.lineTo(8,8);pen.lineTo(0,5);pen.lineTo(-8,8);pen.closePath();pen.stroke();pen.fill();pen.restore()
 if(!full){
  pen.font='bold 11px Arial';pen.fillStyle='#e6eefa';if(z>=GOLD_END)pen.fillText('N ↑',194,18)
  pen.fillRect(12,148,50*scale,2);pen.fillText('50 m',12,143)
 }
 $('speed').textContent=Math.round(Math.abs(vel)*3.6)
 $('info').textContent=(cruise?'I • '+cruiseKmh+' km/h':vel<0?'R':'D')+'  •  '+Math.floor(trip)+' m'
 $('race').textContent=signal||(performance.now()<until?notice:racing?'':'TỰ DO　 /　'+(z>=-100?'Phố ven hồ':Math.abs(x-830)<15&&z>GOLD_END?'Cầu Vàng':'Wilkesboro'))
}
reset();load()
let prev=performance.now()
const canvas3d=renderer.domElement
canvas3d.addEventListener('webglcontextlost',e=>{
 e.preventDefault();wasLost=true;vel=0;cruise=false
 $('race').textContent='Đang khôi phục hình ảnh 3D…'
})
canvas3d.addEventListener('webglcontextrestored',()=>{
 wasLost=false;renderFallback=true;prev=performance.now()
 renderer.resetState();size()
})
function frame(now){
 requestAnimationFrame(frame)
 if(wasLost||renderer.getContext().isContextLost())return
 try{tick(now)}
 catch(error){
  if(!renderFallback)console.error(error)
  renderFallback=true
  if(!playing||walking||flying())return
  // Keep the driving camera live even if a secondary render pass fails.
  const scale=snowy?.25:1
  vehicle.visible=true;vehicle.position.set(x,y+.025,z);vehicle.rotation.set(0,yaw,0)
  camera.position.set(x+scale*6*Math.sin(yaw),y+scale*2.65,z+scale*6*Math.cos(yaw))
  camera.lookAt(x,y+scale*.85,z);camera.updateProjectionMatrix()
  $('cockpit').hidden=true;renderer.setRenderTarget(null)
  renderer.setViewport(0,0,innerWidth,innerHeight);renderer.render(activeScene(),camera)
  $('race').textContent='Chế độ tương thích • '+error.message.slice(0,65)
 }
}
function tick(now){
 document.body.classList.toggle('inBa',hanoi);touch(padMode())
 if(transfer){$('race').textContent='Đang tải Ba Đình…';prev=now;if(engine)engine.gain.setTargetAtTime(0,ctx.currentTime,.04);return}
 if(home.inside){buddy.hide();lapHud(false,0,0,0,false)}
 const elapsed=now-prev
 let dt=Math.max(.0001,Math.min(.12,elapsed/1000));prev=now
 if(tv.busy){home.quiet();if(engine)engine.gain.setTargetAtTime(0,ctx.currentTime,.03);cheers.volume=0;return}
 if(paused){home.quiet();if(engine)engine.gain.setTargetAtTime(0,ctx.currentTime,.05);cheers.volume=0;return}
 if(playing&&elapsed>0&&!document.hidden&&(!home.inside||home.mode||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD)){
 frameAverage+=.06*(Math.min(100,elapsed)-frameAverage)
 if(now>checkAt){checkAt=now+3200
 const floor=$('quality').selectedIndex===3?.78:.66
 let nextScale=frameAverage>32?Math.max(floor,renderScale-.08):frameAverage<20?Math.min(1,renderScale+.06):renderScale
 if(nextScale!==renderScale){renderScale=nextScale;size()}
 }
 }
 if(!paused)sim+=dt
 jolt=Math.max(0,jolt-dt)
 cheers.volume=playing&&!paused&&!hanoi&&!snowy&&!flying()?streets.cheer(x,z)*$('motor').value*.009:0
 if(!home.inside&&!hanoi&&!snowy&&playing&&!flying())home.showStreet(x,z)
 if(home.inside){
  if(engine)engine.gain.setTargetAtTime(0,ctx.currentTime,.05)
  cheers.volume=0
  home.frame(renderer,keys,dt,sim,()=>{
   const act=sim%60/60
   streets.update(Math.min(.25,sim-windowTick),x,z,sim,park,carRadius);windowTick=sim
   market.update(dt,x,z,sim,false)
   world.update(sim,mood,$('mood').selectedIndex===3);city.update(sim,act,mood);tower.update(sim,act,mood)
   banks.update(sim,act,mood);boats.update(sim,act,mood)
   if(park){vehicle.position.copy(park.pos);vehicle.quaternion.copy(park.rot);vehicle.visible=true;rider.group.visible=false}
  });return
 }
 if(!hanoi&&!snowy)yard.update(dt,sim,x,z,$('mood').selectedIndex)
 else yard.update(0,sim,10000,0,0)
 if(!hanoi&&!snowy&&playing&&!flying())market.update(dt,x,z,sim,walking)
 if(!hanoi&&!snowy&&playing)streets.update(dt,x,z,sim,park,carRadius)
 if(!hanoi&&!snowy)updateRoads(playing?x:bridges[0],playing?z:-247,quality,sim,$('mood').selectedIndex)
 if(!hanoi&&!snowy)roadLighting(x,z,yaw,$('mood').selectedIndex,playing&&!walking&&!flying(),!data.car)
 if(playing&&!paused){
  frameTravel=0;signal='';countdown=Math.max(0,countdown-dt)
  if(delivery)updateDelivery(now)
  else{
   const steps=Math.max(1,Math.ceil(dt*95),Math.ceil(Math.abs(vel)*dt/.36))
   for(let i=0;i<steps;i++)step(dt/steps)
   if(!walking&&!flying())spinWheels(frameTravel)
  }
  draw()
  if(walking)walkHud()
  else if(!flying()){
   if(delivery)$('race').textContent=''
   else if(now<fuelUntil)$('race').textContent=fuelMessage
   else if(!data.fuel){
    const help=!data.used&&data.gold<400,delay=help||!atPump()
    $('race').textContent='Hết xăng · '+(phone?'Chạm Xăng':'Nhấn F')+(delay?' · 10 s':'')+(help?' · Hỗ trợ 2 km':data.used?'':' · 400 vàng')
    $('speed').textContent='0'
   }else if(now<until&&notice.includes('Dừng xe'))$('race').textContent=notice
  }
  if(now-lastSave>3000){checkpoint();save();lastSave=now}}
 lapHud(racing,next,time,data.best[data.car],playing&&!walking&&!flying())
 if(playing&&flying()&&blockedAir)$('race').textContent='Có công trình • Bay lên hoặc rẽ'
 if(ctx&&engine){engine.gain.setTargetAtTime(playing&&!paused&&!walking&&!flying()&&!$('silence').checked?$('motor').value*.00066:0,ctx.currentTime,.04);waves.forEach((w,i)=>w.frequency.setTargetAtTime((data.car?33:48)*(1+Math.abs(vel)*.05+Math.abs(vel)%16*.088)*[1,2.02,.503][i],ctx.currentTime,.065))}
 vehicle.position.set(x,y+.025,z);vehicle.rotation.set(0,yaw,0)
 if(!hanoi&&!snowy&&!flying()&&!walking&&playing&&z< -55){
  const b=bridges.findIndex((a,k)=>Math.abs(a-x)<10&&z>=edge[k]&&z<=-100)
  const grade=b>=0?(bridgeDeck(z+1,edge[b])-bridgeDeck(z-1,edge[b]))*.5:Math.abs(x-830)<14&&z>=GOLD_END?(goldDeck(z+1)-goldDeck(z-1))*.5:0
  if(grade){vehicle.rotateX(-Math.atan(grade*Math.cos(yaw)));vehicle.rotateZ(-Math.atan(grade*Math.sin(yaw)))}
 }
 if(snowy&&!flying()&&!freeIce&&!walking&&!iceFinish){
 let f=winter.at(iceD);vehicle.position.copy(f.loc(iceLane,.024))
 vehicle.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(f.r,f.n,f.t.clone().negate()))
 if(backIce)vehicle.rotateY(PI)
 }
 if(jolt>0)vehicle.position.y+=Math.sin(jolt*36)*jolt*.26;if(!playing){vehicle.position.set(bridges[0],bridgeDeck(-247,edge[0])+.025,-247);vehicle.rotation.y=0}
 body.rotation.z=data.car?0:steer*.24*Math.min(1,Math.abs(vel)/9)
 let first=playing&&view&&!flying()&&!walking
 if(rider&&!flying()){
  rider.detail?.(playing&&!home.inside&&$('quality').selectedIndex<3&&(phone||quality===0||renderScale<.94))
  rider.group.visible=!first&&!walking;rider.group.rotation.z=.043*steer;rider.group.rotation.x=-.016*Math.min(1,braking*4);rider.group.rotation.y=steer*.025;rider.animate(steer,braking,now*.001);rider.pose?.(playing,aaAngle)}
 let off=new T.Vector3(),target=new T.Vector3(),bike=!data.car
 if(!playing){let r=(data.id>=2?(bike?5.35:data.car>=3?9.9:8.6):bike?3.85:data.car>=3?8.6:6.8)*zoom;off.set(Math.sin(orbit)*r,r*.37,Math.cos(orbit)*r);target.y=bike?.89:data.car===3?1.3:.72;if(data.id>=2){target.x=bike?.52:.84;off.x+=target.x;target.y=1.02}}
 else if(first){
  off.set(0,view===2?.85:bike?1.52:data.car===3?1.65:1.34,view===2?-1.65:bike?-.5:-.85)
  target.set(view===3?7:0,off.y+(view===1&&!bike?-.55:view===3?-.1:-1.57),-14)
 }
 else{off.set(0,bike?2.28:data.car===3?3.4:2.7,bike?4.76:6.11);target.set(0,1.05,-4)}
 if(snowy){off.multiplyScalar(.25);target.multiplyScalar(.25)}
 if(!playing&&phone&&innerHeight>innerWidth){off.multiplyScalar(Math.max(1.33,.92/camera.aspect));off.y+=.24}
 if(showOriginal&&stock){stock.position.copy(vehicle.position);off.set(1.45*Math.sin(orbit)*zoom,.74,1.45*Math.cos(orbit)*zoom);target.set(0,.4,-.24)}
 if(stock)stock.visible=showOriginal&&!playing&&!flying()
 for(let p of [off,target])p.applyQuaternion(vehicle.quaternion).add(vehicle.position)
 if(playing&&!walking&&!first&&!flying()){
  const pull=Math.min(1.35,Math.abs(vel)*.039)*(snowy?.25:1)
  off.addScaledVector(new T.Vector3(0,.23,1).applyQuaternion(vehicle.quaternion),pull)
 }
 camera.position.copy(off);camera.lookAt(target);camera.fov=playing?(first?(view===3?68:61):59)+Math.min(13,Math.abs(vel)*.15):40;camera.updateProjectionMatrix()
 if(!playing&&phone&&innerHeight>innerWidth)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.255,innerWidth,innerHeight)
 else if(!playing&&(innerWidth>760||phone&&innerWidth>innerHeight))camera.setViewOffset(innerWidth,innerHeight,phone?-innerWidth*.22:-190,0,innerWidth,innerHeight)
 else camera.clearViewOffset()
 let t=sim
 if(flying()&&dragon&&dragon.obj.visible)viewDragon(t)
 if(walking){
 vehicle.position.copy(park.pos);vehicle.quaternion.copy(park.rot)
 let sc=snowy?.25:1
 walker.group.position.set(x,y+sc*jump,z)
 if(stepRate>.04)walker.group.rotation.y+=Math.atan2(Math.sin(tilt+PI-walker.group.rotation.y),Math.cos(tilt+PI-walker.group.rotation.y))*(1-Math.exp(-dt*16))
 walker.walk(walkTime,stepRate,keys.ShiftLeft||keys.ShiftRight)
 camera.position.set(x+sc*3.5*Math.sin(yaw),y+sc*(1.95+walkPitch+jump*.54),z+sc*3.5*Math.cos(yaw));camera.lookAt(x,y+sc*(1.22+jump*.6),z);if(jump)walker.leap(jump,jumpV);if(!hanoi&&!snowy)market.pose(walker)
 }
 if(ride){
 const pos=winter.wheel.cabin(sim,ride.id,ride.inside)
 walker.group.scale.setScalar(.48)
 walker.group.position.copy(pos);walker.group.position.y-=.367
 walker.group.position.x-=.021;walker.group.position.z+=.053;walker.group.rotation.y=-.38
 walker.sit(1)
 walker.group.visible=!ride.inside
 if(ride.inside){
 const angle=ride.orbit-.38
 const pitch=clamp(ride.pitch-.43*Math.min(1,pos.y/95),-1.27,.9)
 camera.position.copy(pos);camera.position.y+=.42
 camera.lookAt(pos.x+Math.sin(angle),pos.y+.42+Math.tan(pitch),pos.z+Math.cos(angle))
 camera.fov=78;camera.updateProjectionMatrix()
 }else{
 const angle=-.38+Math.sin((sim-ride.start)*.28)*.49+ride.orbit
 camera.position.copy(pos).add(new T.Vector3(Math.sin(angle)*1.19,.42+ride.pitch*.33,Math.cos(angle)*1.19))
 camera.lookAt(pos.x,pos.y+.07,pos.z)
 }
 }
 $('map').style.visibility=fish.active?'hidden':''
 if(fish.active){
  walker.group.visible=false;fish.view(camera,keys,dt)
 }else if(walking&&!ride)walker.group.visible=true
 if(!hanoi&&!snowy&&!flying()&&!walking&&playing&&yard.atDoor(x,z)){
  $('race').textContent='O '+(yard.open?'đóng':'mở')+' gara'+(yard.ready?'  ·  B cất xe':'')
 }
 // Scenic lenses have no cockpit or near subjects. Spend the depth precision
 // on the distant stone courses, bronze letters and the thin plaza paving.
 if(hanoi&&camera.near!==(scenic?3:.11)){camera.near=scenic?3:.11;camera.updateProjectionMatrix()}
 if(scenic){
  const [cx,cy,cz,X,Y,Z,fov]=[[13,2.8,-24,-107,11.5,36,21],[46,29,-9,-102,11,34,25],[18,2,90,-105,10.7,22,24]][scenic-1]
  camera.position.set(cx,cy,cz);camera.lookAt(X,Y,Z)
  camera.fov=fov*Math.max(1,1.56/camera.aspect);camera.fov=Math.min(camera.fov,85);camera.updateProjectionMatrix()
  first=false
 }
 document.body.classList.toggle('scenic',!!scenic)
 let active=activeScene()
 if(playing&&!ride&&!fish.active&&!scenic){
  const kind=walking?'walk':flying()?view?'first':'dragon':first?'cockpit':'grip'
  buddy.update(active,camera,sim,$('petChoice').selectedIndex,snowy?.25:1,kind,walking?walker.group.position:vehicle.position,yaw,rider,data.car)
 }else buddy.hide()
 if(!playing){
  $('cockpit').hidden=true
  if(!flying()||dragon?.obj.visible){displayCar(renderer,flying()?dragon.obj:vehicle,camera);return}
 }
 camera.updateMatrixWorld()
 if(hanoi)ba.update(t,camera,$('mood').selectedIndex,quality,phone,renderer,x,z,park)
 else if(snowy)winter.render(t,mood,renderer,camera,frames%[45,16,6][quality]===0||countdown===3.65,quality,$('mood').selectedIndex===3)
 else{
 let act=t%60/60
 world.update(t,mood,$('mood').selectedIndex===3);city.update(t,act,mood);tower.update(t,act,mood)
 banks.update(t,act,mood);boats.update(t,act,mood);swarm.update(t,act,center,camera,.972);world.spill(center,act)
 if(!renderFallback&&!phone&&z>-1630&&z<530&&frames%[120,20,4][quality]===0){vehicle.visible=false;world.reflect(renderer,camera);renderer.setRenderTarget(null)}
 }
 frames++
 vehicle.visible=!first&&!flying()&&!showOriginal
 cockpit(first,bike,renderer,active,camera,vel,steer,data.fuel,frames,quality,view)
 if(first)buddy.pass(renderer,sim,bike,view,steer)
 if(!renderFallback&&!snowy&&(quality>(phone?1:0)||[2,4].includes($('mood').selectedIndex)))film.render(active,camera,t,[2,4].includes($('mood').selectedIndex)?2:0,quality===2)
 else renderer.render(active,camera)
}
requestAnimationFrame(frame)






