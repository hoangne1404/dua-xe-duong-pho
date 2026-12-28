import {forecourts} from './fuel.js'
import {winterGround} from './ground.js'
import {GLTFLoader} from './GLTFLoader.js'
import {walkersIn} from './walkers.js'
import * as T from 'three'
import {Glare,nightFog} from './ice.js'
import {makePalace} from './palace.js'
import {makeLand} from './land.js'
import {makeSlide,atStation} from './slide.js'
import {makeWheel} from './wheel.js'
import {makeSky} from './sky.js'
import {makeCrowd,makeRiver,makeSnow} from './river.js'
export function makeWinter(camera,env){
 const scene=new T.Scene()
 scene.fog=new T.FogExp2(nightFog[0],.0025)
 const sky=makeSky(scene),river=makeRiver(scene),glare=new Glare(),palace=makePalace(scene,glare),skaters=makeCrowd(scene,glare)
 scene.add(glare.make())
 const wheel=makeWheel(scene),slide=makeSlide(scene,camera),land=makeLand(scene,slide.curve),snow=makeSnow(scene)
 scene.environment=env;scene.environmentIntensity=.52
 scene.add(new T.HemisphereLight(0xbbddff,0xaaaaff,2))
 const terrain=winterGround(scene,slide)
 const petrol=forecourts(scene,true,()=>.026)
 const groundOpen=terrain.open
 terrain.open=(x,z,r=.12)=>!petrol.hit(x,z,r)&&groundOpen(x,z,r)
 const crowd=walkersIn(scene,.25)
 const loader=new GLTFLoader()
 loader.load('cast6.glb',({scene:g})=>crowd.source(g))
 loader.load('cast1.eco.glb',({scene:g})=>crowd.source(g,true))
 for(let i=0;i<24;i++){
  const q=i<9?52:i<18?12:wheel.station.x,z=i<9?61+i*1.29:i<18?43+(i-9)*1.13:wheel.station.z+4+(i-18)*1.47
  let best=0,mid=q,run=0
  for(let x=q-10;x<q+10;x+=.25){
   if(terrain.open(x,z,.37)){run+=.25;if(run>best){best=run;mid=x-run*.5}}else run=0
  }
  if(best>3)crowd.street(mid,.018,z,best-.75,i,true)
 }
 const hit=crowd.hit
 let prev=0
 const length=slide.curve.getLength()*4
 let previous=-1;function render(t,m,r,cam,reflect,quality,clear=false){
 petrol.update(cam)
 let h=t%32/32
 crowd.update(Math.min(.12,t-prev),cam.position.x,cam.position.z,t)
 prev=t
 scene.fog.color.setHex(nightFog[m]);slide.update(t,m,h,false,0,0)
 sky(t,m,h);palace(t,m,h);skaters(t,m);land(t,m,h);wheel(t,m,h);snow(t,clear?3:m,h,quality)
 if(reflect||previous!==m){river(m,r,cam);previous=m}
 }
 return {hit,scene,render,wheel,petrol,...terrain,mapPoints:slide.curve.getSpacedPoints(1100),length,curve:slide.curve,at:d=>atStation(slide.curve,500*d/length)}
}

