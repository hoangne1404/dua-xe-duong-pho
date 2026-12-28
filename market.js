import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
import {fitRig} from './rig.js'
import {W} from './track.js'

const items=[
 {id:'banhmi',title:'Bánh mì',color:'#ffd879',scale: .56,angle:-Math.PI/2},
 {id:'grill',title:'Xiên nướng',color:'#ff915d',scale:.91,angle:0},
 {id:'stall',title:'Quầy trái cây',color:'#a8f2bb',scale:1,angle:Math.PI}
]
const districts=[[1,0],[0,1],[4,3],[-3,4],[7,1],[14,7],[20,21],[29,40],[3,44],[13,57]]
export function nightMarket(scene,data,save){
 const loader=new GLTFLoader(),models=[],vendors=[],group=new T.Group(),food=new T.Group()
 const material=c=>new T.MeshStandardMaterial({color:c,roughness:.61})
 const metal=material(0x263342),wood=material(0x96532d)
 function add(parent,geometry,m,x,y,z){
  const mesh=new T.Mesh(geometry,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 function box(parent,m,x,y,z,w,h,d){return add(parent,new T.BoxGeometry(w,h,d),m,x,y,z)}
 function sign(parent,item){
  const c=document.createElement('canvas');c.width=512;c.height=112
  const p=c.getContext('2d');p.fillStyle='#0d242d';p.fillRect(0,0,512,112)
  p.strokeStyle=p.fillStyle=item.color;p.lineWidth=4;p.strokeRect(5,5,502,102)
  p.font='bold 49px Segoe UI';p.textAlign='center';p.fillText(item.title.toUpperCase(),256,74)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  add(parent,new T.PlaneGeometry(2.26,.49),new T.MeshBasicMaterial({map:t,toneMapped:false}),-.92,2.64,0).rotation.y=-Math.PI/2
  for(const s of [-1,1])box(parent,metal,-.885,1.28,s*1.06,.044,2.52,.044)
  const glow=new T.MeshBasicMaterial({color:item.color})
  for(let i=0;i<9;i++)add(parent,new T.SphereGeometry(.042,10,8),glow,-.92,2.32,i*.25-1)
 }
 const fruitMat=[material(0xf14638),material(0xbad95d),material(0xffbd32)]
 function snack(i){
  const g=new T.Group()
  if(!i){
   const bread=add(g,new T.CapsuleGeometry(.042,.135,6,12),material(0xe99936),0,0,0)
   bread.rotation.z=1.31
   box(g,fruitMat[1],0,.008,.035,.143,.018,.021)
  }else if(i===1){
   box(g,wood,0,.03,0,.007,.22,.007)
   for(let j=0;j<4;j++)box(g,j===1?fruitMat[1]:material(0xad4924),0,.039*j,0,.037,.037,.034)
  }else add(g,new T.SphereGeometry(.047,14,9),fruitMat[0],0,0,0)
  return g
 }
 let init=false,nearby=-1,active=-1,time=0,last=0,boost=0
 function load(){
  init=true
  const vendor=loader.loadAsync('cast6.glb')
  items.forEach(async (item,i)=>{
   try{
    const obj=new T.Group(),{scene:s}=await loader.loadAsync(''+item.id+'.glb')
    s.rotation.y=item.angle;s.scale.setScalar(item.scale)
    const b=new T.Box3().setFromObject(s),mid=b.getCenter(new T.Vector3())
    s.position.set(-mid.x,(i===1?.82:0)-b.min.y,-mid.z)
    obj.position.z=13+i*10;obj.add(s)
    if(i===1){
     box(obj,wood,0,.77,0,1.43,.095,2.7)
     for(const x of [-.53,.53])for(const z of [-1.16,1.16])box(obj,metal,x,.38,z,.07,.76,.07)
    }
    if(i===2){
     box(obj,wood,-.92,.87,.08,.31,.08,1.64)
     for(let j=0;j<21;j++)add(obj,new T.SphereGeometry(.072,12,8),fruitMat[j%3],-.865-.13*(j%2),.976,(j-10)*.068)
    }
    sign(obj,item)
    models[i]=obj;group.add(obj)
    const person=fitRig((await vendor).scene,'Visitor')
    person.group.position.set(-.12,0,1.89);person.group.rotation.y=-1.89
    obj.add(person.group);vendors[i]=person
   }catch(e){console.error(e)}
  })
 }
 function hit(x,z,r=.25){
  if(z<7)return false
  return districts.some(([col,row])=>Math.abs(x-(W*col+17.32))<.97+r&&items.some((_,i)=>Math.abs(z-123*row-13-i*10)<1.63+r))
 }
 function stop(){
  active=nearby=-1;food.removeFromParent();group.removeFromParent()
 }
 function update(dt,x,z,t,walking){
  boost=Math.max(0,boost-dt)
  const point=districts.find(([i,j])=>Math.abs(x-W*i-17.32)<101&&Math.abs(z-j*123-23)<101)
  if(!point){stop();return}
  if(!init)load()
  const [col,row]=point
  group.position.set(W*col+17.32,2.645,row*123)
  if(!group.parent)scene.add(group)
  nearby=-1
  vendors.forEach((v,i)=>{
   let close=Math.hypot(x-group.position.x,z-group.position.z-13-i*10)<3.5
   if(close&&walking)nearby=i
   v.walk(0,0)
   if(close){
    v.group.getObjectByName('Arm1').rotation.set(-1.47,0,.33)
    v.group.getObjectByName('Elbow1').rotation.set(-1.12,0,.35*Math.sin(6*t))
   }
   v.group.getObjectByName('Head').rotation.y=.17*Math.sin(1.71*t+i)
  })
  if(active>=0){
   time+=dt
   if(time>=2.7||!walking){active=-1;food.removeFromParent()}
  }
 }
 function buy(t){
  if(nearby<0||active>=0||t<last)return
  last=t+3;active=nearby;time=0;boost=30
  data.tasted=(data.tasted||0)|(1<<active)
  food.clear();food.add(snack(active));scene.add(food);save()
 }
 function pose(rig){
  if(active<0)return
  rig.activity('snack',time,{})
  rig.palm(food.position);food.scale.setScalar(1-T.MathUtils.smoothstep(time,2.08,2.64))
 }
 return {update,stop,hit,buy,pose,get busy(){return active>=0},get speed(){return boost>0?1.16:1},get hint(){
  if(active>=0)return items[active].title+'  ·  Tăng tốc 30 giây'
  if(nearby>=0)return 'F  ·  Thử '+items[nearby].title.toLowerCase()
  return ''
 }}
}
