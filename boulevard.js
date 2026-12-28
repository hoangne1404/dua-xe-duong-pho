import * as T from 'three'
import {treeCards} from './promenade.js'

function marquees(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024
 const b=canvas.getContext('2d')
 const labels=['CÀ PHÊ • 36','PHỞ HÀ NỘI','BÁNH MÌ','SÁCH & ĐỜI SỐNG','HOA TƯƠI','TIỆM ẢNH','GỐM VIỆT','TRÀ SEN']
 b.textAlign='center';b.textBaseline='middle'
 for(let i=0;i<8;i++){
  const y=128*i
  b.fillStyle=['#183635','#ab2920','#865325','#242b43','#65384c','#28303a','#643118','#166354'][i];b.fillRect(0,y,512,128)
  b.strokeStyle='#dabd8a';b.strokeRect(8,y+8,496,112)
  b.font='bold 56px Georgia';b.fillStyle='#fff3c4';b.fillText(labels[i],256,y+62,457)
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mat=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0x777777,roughness:.85})
 mat.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vMapUv.y=(vMapUv.y+floor(8.*fract(dot(instanceMatrix[3].xz,vec2(.1267,.32)))))/8.;
   vEmissiveMapUv=vMapUv;
  `)
 }
 return mat
}
export function boulevard(scene,u,height,lots,key,spawn){
 const root=new T.Group();scene.add(root)
 const leaves=[0,1,2].map(k=>treeCards(root,680,u,k))
 const geo=new T.BoxGeometry(),steel=new T.MeshStandardMaterial({color:0x3a4141,metalness:.56})
 const pole=new T.InstancedMesh(geo,steel,1900),lamp=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color:0xfff6d2}),950)
 const panels=new T.InstancedMesh(new T.PlaneGeometry(),marquees(),1350)
 const ledge=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0x977665}),1350)
 for(const o of [pole,lamp,panels,ledge]){root.add(o);o.frustumCulled=false}
 const matrix=new T.Matrix4()
 const put=(o,x,y,z,w,h,d,angle=0)=>{
  if(o.count>=o.instanceMatrix.count)return
  matrix.makeRotationY(angle);matrix.scale(new T.Vector3(w,h,d));matrix.setPosition(x,y,z)
  o.setMatrixAt(o.count++,matrix)
 }
 let last='',cars=[]
 function update(cam,time,x,z,park){
  const cx=Math.floor(cam.position.x/150),cz=Math.floor(cam.position.z/150)
  root.visible=Math.max(Math.abs(cx),Math.abs(cz))>=11
  if(!root.visible)return
  if(last!==cx+'/'+cz){
   last=cx+'/'+cz
   let n=0
   for(const o of [pole,lamp,panels,ledge])o.count=0
   for(let i=cx-3;i<=cx+3;i++)for(let j=cz-3;j<=cz+3;j++){
    const a=i*150,b=j*150,list=lots.get(key(a,b))
    if(!list)continue
    for(const side of [-1,1])for(let k=0;k<2;k++)for(let l=0;l<8;l++){
     const row=22+l*15.2,t=75+side*60
     const x=a+(k?t:row),z=b+(k?row:t),y=height(x,z)
     if(l%4===0){
      put(pole,x,y+3.8,z,.124,7.6,.124)
      put(pole,x+side*k*1.2,y+7.57,z+side*(1-k)*1.2,k?2.54:.11,.11,k?.11:2.54)
      put(lamp,x+side*k*2.25,y+7.46,z+side*(1-k)*2.25,.48,.14,.53)
     }else{
      const h=7.8+2*Math.sin(x+z)+l*.54
      leaves[n%3].place(Math.floor(n/3),x,y-.26,z,h,h)
      n++
     }
    }
    for(const bld of list){
     if(Math.hypot(bld.x-cam.position.x,bld.z-cam.position.z)>258)continue
     const X=bld.x-a-75,Z=bld.z-b-75,k=Math.abs(X)>Math.abs(Z),s=Math.sign(k?X:Z)
     const x=bld.x+(k?s*(bld.w+.11):0),z=bld.z+(k?0:s*(bld.d+.11))
     const y=height(x,z),angle=k?s*Math.PI/2:s<0?Math.PI:0
     put(panels,x,y+3.41,z,7.1,1.32,1,angle)
     put(ledge,x,y+2.66,z,8.36,.17,1.17,angle)
    }
   }
   for(const o of [pole,lamp,panels,ledge])o.instanceMatrix.needsUpdate=true
   leaves.forEach((o,i)=>o.flush(Math.ceil((n-i)/3)))
  }
  if(!spawn)return
  // Stable circuits stay on the inside lane around each suburban block.
  // Distance is integrated only while the block is active. Reuse the fleet.
  const wanted=new Set()
  for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++){
   const id=key(i*150,j*150)
   if(lots.has(id)&&Math.abs(cam.position.x-i*150-75)<219&&Math.abs(cam.position.z-j*150-75)<219)wanted.add(id)
  }
  for(const c of cars)if(!wanted.has(c.id)){c.id=null;c.o.visible=false}
  for(const id of wanted){
   if(cars.some(c=>c.id===id))continue
   const a=Math.round(id/128),b=id-a*128,slot=(a+b)&1
   let car=cars.find(c=>c.id===null&&c.slot===slot)
   if(!car){
    const o=spawn(slot);if(!o)continue
    o.visible=false;root.add(o);cars.push(car={o,p:o.position,slot})
   }
   Object.assign(car,{id,a:a*150+75,b:b*150+75,travel:Math.abs(id*173)%510,last:time})
  }
  const radius=9
  for(const car of cars){
   if(car.id===null)continue
   const dt=Math.min(.12,Math.max(0,time-car.last));car.last=time
   const leg=Math.max(Math.abs(car.a),Math.abs(car.b))>4050?116:124,quarter=leg+radius*Math.PI/2
   const d=(car.travel+dt*(car.slot?12:10))%(quarter*4)
   const q=Math.floor(d/quarter),t=d-q*quarter,angle=Math.max(0,t-leg)/radius
   const l=Math.min(t,leg)-leg/2+radius*Math.sin(angle),k=-leg/2-radius*Math.cos(angle)
   const X=car.a+[l,-k,-l,k][q],Z=car.b+[k,l,-k,-l][q]
   const yaw=Math.PI/2-q*Math.PI/2-angle
   if(Math.hypot(X-x,Z-z)<5.6||park&&Math.hypot(park.x-X,park.z-Z)<5.6){
    if(!car.o.visible)car.travel=(car.travel+35)%(quarter*4)
    continue
   }
   car.travel=d
   car.p.set(X,height(X,Z)-.13,Z);car.o.rotation.y=yaw
   car.o.visible=(X-cam.position.x)**2+(Z-cam.position.z)**2<148**2
  }
 }
 function hit(x,z,r){
  return root.visible&&cars.some(({o,p,slot})=>{
   if(!o.visible)return false
   const a=Math.cos(o.rotation.y),b=Math.sin(o.rotation.y),dx=p.x-x,dz=p.z-z
   return Math.abs(dx*a-dz*b)<r+(slot?.48:1.01)&&Math.abs(dx*b+dz*a)<r+(slot?1.28:2.52)
  })
 }
 return {update,hit}
}
