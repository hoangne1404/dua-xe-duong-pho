import {forecourts} from './fuel.js'
import {groveIndex,fenceLine} from './boundary.js'
import {obstacleGrid} from './surface.js'
import {suburbs,streetGLSL} from './district.js'
import {skyDome,squareShadows,shadowGLSL} from './hanoiLight.js'
import {stoneGLSL} from './monument.js'
import {promenade,treeCards} from './promenade.js'
import * as T from 'three'
import {unpack} from './companion.js'
import {gateway} from './gateway.js'

export async function baDinh(environment,spawn){
 const [buf,grid,ao,footprint,contact,flow]=await Promise.all([unpack('bd18'),unpack('bdgrid'),unpack('bdshade'),unpack('square-footprint'),unpack('square-ao'),unpack('bd-fuel')])
 const scene=new T.Scene(),sun=new T.DirectionalLight(0xffecda,2.2),skyLight=new T.HemisphereLight(0xd3efff,0xbba89a,1.5)
 sun.position.set(-230,310,-140);scene.environment=environment;scene.environmentIntensity=.45
 scene.fog=new T.FogExp2(0xb6d8f5,.0014);scene.add(sun,skyLight)
 const bridge=gateway(scene,false),dem=new Float32Array(grid,0,169*169),walls=new Uint8Array(grid,dem.byteLength)
 function height(x,z){
  let u=T.MathUtils.clamp(84+x/25,0,167.999),v=T.MathUtils.clamp(84-z/25,0,167.999)
  const i=Math.floor(u)+169*Math.floor(v);u%=1;v%=1
  return .209+(1-T.MathUtils.smoothstep(Math.max(Math.abs(x),Math.abs(z)),2100,2200))*((dem[i]*(1-u)+dem[i+1]*u)*(1-v)+(dem[i+169]*(1-u)+dem[i+170]*u)*v)
 }
 const cell=(x,z)=>Math.floor(x+2100)+4200*Math.floor(z+2100)
 const petrol=forecourts(scene,false,height,new Uint8Array(flow))
 const grove=groveIndex()
 const blocked=obstacleGrid(footprint,-180,-180,8,2400)
 function open(x,z,r=.34){
  if(Math.max(Math.abs(x),Math.abs(z))+r>fenceLine-.24||grove.hit(x,z,r)||blocked(x,z,r)||decor.hit(x,z,r))return false
  if(petrol.hit(x,z,r)||outer.street.hit(x,z,r))return false
  if(Math.max(Math.abs(x),Math.abs(z))>2092)return Math.max(Math.abs(x),Math.abs(z))>=2100?outer.ceiling(x,z,r)===0:!walls[cell(x,z)]
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(walls[cell(x+i*r,z+j*r)])return false
  return true
 }
 function ceiling(x,z,r){
  if(Math.max(Math.abs(x),Math.abs(z))>2082)return outer.ceiling(x,z,r)
  const k=cell(x,z),n=Math.ceil(r);let h=0
  for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)h=Math.max(h,walls[k+i+4200*j])
  return h
 }
 const plan=new Image();plan.src='bdplan.png'
 const uniforms={sky:{value:scene.fog.color},sunDir:{value:sun.position.clone().normalize()},night:{value:0},wet:{value:0},tm:{value:0},dusk:{value:0},fog:{value:.0014}}
 const shade=new T.DataTexture(new Uint8Array(ao),2048,2048,T.RGFormat)
 shade.minFilter=shade.magFilter=T.LinearFilter;shade.needsUpdate=true
 uniforms.shade={value:shade}
 const occlusion=new T.DataTexture(new Uint8Array(contact),1200,1760,T.RedFormat)
 occlusion.magFilter=occlusion.minFilter=T.LinearFilter;occlusion.needsUpdate=true
 uniforms.contact={value:occlusion}
 for(const n of ['asphalt','pave','stone']){
  const t=new T.TextureLoader().load('bd-'+n+'.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
  uniforms[n]={value:t}
 }
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms,
 vertexShader:`
 attribute vec4 tint;uniform float tm;
 varying vec4 paint;varying vec3 world;
 void main(){
 vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 world=(modelMatrix*p).xyz;paint=tint;
 #ifdef USE_INSTANCING
 if(abs(tint.w*255.-5.)<.1){
  float a=fract(dot(instanceMatrix[3].xz,vec2(.01361,.649)));
  paint.rgb=mix(vec3(.55,.63,.67),vec3(.94,.81,.63),a);
  if(instanceMatrix[1].y<3.)paint=vec4(.41,.42,.44,7./255.);
 }
 #endif
 if(abs(tint.w*255.-15.)<.1){
  float d=smoothstep(.0,3.8,length(world.xz-vec2(-42.44,39.29)));
  world.x+=d*(.38*sin(world.z*2.3-tm*3.4+world.y*.24)+.13*sin(world.y*2.1-tm));
  world.y+=.21*d*cos(world.z*1.98-tm*3.);
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,
 fragmentShader:`
 varying vec4 paint;varying vec3 world;
 uniform sampler2D asphalt,pave,stone,shade,contact;
 uniform float night,wet,tm,fog,dusk;
 uniform vec3 sky,sunDir;
 float hash(vec2 p){return fract(sin(dot(p,vec2(17.1,91.7)))*4593.1);}
 ${shadowGLSL}
 ${stoneGLSL}
 void main(){
 vec3 p=world,n=normalize(cross(dFdx(p),dFdy(p))),v=cameraPosition-p;
 // The existing raised median must end under the approach to bridge 02.
 if(p.x>81.&&p.x<124.&&p.z>51.&&p.z<75.&&p.y<1.5){
  vec2 road=p.xz-vec2(83.,59.);
  if(dot(road,vec2(.98219,.18788))>.01&&abs(dot(road,vec2(.18788,-.98219)))<6.86)discard;
 }
 float dist=length(v),k=floor(paint.w*255.+.5);
 vec3 c=pow(paint.rgb,vec3(2.2)),glow=vec3(0.);
 vec2 uv=abs(n.y)>.55?p.xz:vec2(abs(n.x)>.6?p.z:p.x,p.y);
 if(k==1.)c*=.36+texture2D(asphalt,uv*.21).rgb*1.22;
 if(k==2.)c*=.35+texture2D(pave,uv*.26).rgb;
 if(k==7.||k==17.){
   vec2 q=mat2(.98219,-.1879,.1879,.98219)*p.xz;
   float stepEdge=band(p.y-.13,.65,.041);
   float join=band(q.y,2.14,.018);
   float dirt=texture2D(stone,vec2(q.y*.57,p.y*.07)).g;
   c*=vec3(.89,.936,.98)*(.42+texture2D(stone,uv*.3).rgb)*(.75+.33*dirt);
   c*=mix(.59,1.,min(join,abs(n.y)>.55?1.:stepEdge));
   c*=.81+.22*max(0.,n.y);
 }
 if(k==3.){
  float blades=hash(floor(uv*vec2(59.,43.)))*(.97-.79*smoothstep(7.,65.,dist));
  float tuft=texture2D(pave,uv*.067).g;
  float patchValue=texture2D(stone,uv*.14).r;
  float strip=sin((p.z-.19*p.x)*1.43);
  c=mix(vec3(.04,.123,.016),vec3(.172,.294,.046),tuft)*(.52+.69*patchValue+.74*blades+.083*strip);
  c+=vec3(.049,.091,.012)*smoothstep(.52,.86,patchValue);
 }
 if(k==16.){
  vec2 vu=mat2(.98219,-.1879,.1879,.98219)*p.xz;
  float line=min(band(vu.x,1.65,.013),band(vu.y,.89,.012));
  float tile=hash(floor(vu/vec2(1.65,.89)));
  c=vec3(.348,.367,.387)*(.68+.195*tile+.45*texture2D(pave,vu*.31).r)*mix(.54,1.,line);
  c*=.88+.24*texture2D(stone,vu*.094).r;
  float lights=max(night,dusk*.54);
  vec2 lamp=vec2(vu.x+23.,mod(vu.y+3.04,24.65)-12.325);
  glow+=vec3(.67,.53,.33)*lights*exp(-.024*dot(lamp,lamp));
  glow+=vec3(.23,.159,.064)*lights*exp(-.067*abs(vu.x+77.));
 }
 if(k==17.)c*=.89+.54*texture2D(stone,uv*.36).rgb;
 if(k==18.){
  vec3 leaf=texture2D(pave,uv*.81).rgb;
  c*=vec3(.61,.75,.71)*(.47+leaf*1.16);
 }
 if(k==20.)glow=mix(vec3(.33,.39,.45),vec3(3.,2.72,2.19),max(night,dusk));
 if(k==19.)c=vec3(.47,.74,.79);
 if(k==21.)c=vec3(.72,.012,.008);
 if(k==4.)glow=night*vec3(3.,1.75,.63);
 if((k==5.||p.y>29.&&k==0.)&&abs(n.y)<.35){
 vec2 st=uv/vec2(3.06,3.36);
 vec2 win=smoothstep(vec2(.1),vec2(.14),fract(st))*smoothstep(vec2(.1),vec2(.14),1.-fract(st));
 float w=mix(win.x*win.y,.57,smoothstep(1550.,3450.,dist));
 float tower=smoothstep(24.,58.,p.y);
 float lit=hash(floor(st));
 c=mix(c,vec3(.044,.069,.09),tower*.86);
 c=mix(c,vec3(.01,.033,.059)+(.17*lit)*sky,w*.94);
 glow=max(night,.73*dusk)*w*step(.81,lit)*vec3(.98,.62,.29);
 }
 ${streetGLSL}
 if(k==6.){c=mix(vec3(.025,.16,.21),sky,.23+.045*sin(p.z*3.+tm+p.x));}
 float sh=shadeAt(p,n);
 float sun=max(dot(n,sunDir),0.)*(1.-.91*sh);
 vec3 rgb=c*(mix(vec3(.57,.64,.75),vec3(.14,.21,.39),night)+sun*mix(vec3(1.18,1.03,.87),vec3(1.75,.75,.35),dusk)*(1.-night))+glow;
 if(k>=8.&&k<=14.)rgb=facade(p,n,v,c,k,sh);
 if(k==15.)rgb=c*vec3(1.38,1.,.87)*(.83+.23*n.y);
 if(k==19.||k==21.||k==17.)rgb=c*(.9+.23*sun-.25*night);
 if(k==16.||k==3.)rgb=c*(vec3(.47,.57,.68)+sun*vec3(1.,.93,.81))*mix(1.,.56,dusk)*mix(1.,.23,night)+glow;
 if(n.y>.52&&p.y<10.&&k!=6.&&!(k>=8.&&k<=14.)){
  vec2 sh=texture2D(shade,p.xz/4200.+.5).rg;
  rgb*=1.-mix(sh.x,sh.y,dusk)*(.58-.28*night-.12*wet);
 }
 if(wet>.1&&n.y>.7){
  float pool=smoothstep(.33,.52,texture2D(stone,p.xz*.069).g);
  float f=pow(1.-max(dot(n,normalize(v)),0.),3.);
  rgb=mix(rgb*.77,sky,(.16+.36*pool)*f);
 }
 if(k==0.&&p.y<2.4&&dist<230.){
  rgb*=.58+.46*smoothstep(.15,.95,p.y);
  rgb+=vec3(.014,.017,.023)*pow(1.-abs(dot(n,normalize(v))),3.);
 }
 if(p.y<.32&&abs(p.x+30.)<149.&&abs(p.z-40.)<219.){
  float ao=texture2D(contact,(p.xz+180.)/vec2(300.,440.)).r;
  rgb*=1.-.69*ao;
 }
 float haze=dist*fog;
 if(dist>420.&&p.y>12.)haze=mix(haze,min(haze,.31+dist*.000134),smoothstep(12.,35.,p.y));
 rgb=mix(rgb,sky,1.-exp(-haze*haze));
 gl_FragColor=vec4(rgb,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})
 const sky=skyDome(scene,uniforms),shadows=squareShadows(scene,uniforms)
 const decor=promenade(scene,uniforms,grove),outer=suburbs(scene,mat,height,spawn)
 // Adjust the flare of the cornice and the vertical proportions in the monument's own axes.
 function profile(g){
  const a=g.attributes.position.array,paint=g.attributes.tint.array
  const cos=Math.cos(.189025501),sin=Math.sin(.189025501)
  for(let j=0;j<paint.length/4;j++){
   const k=paint[j*4+3],i=j*3,h=a[i+1]
   if(h<10.54||k<8||k>14)continue
   let x=a[i]*cos+a[i+2]*sin+110.7,z=a[i+2]*cos-a[i]*sin-46.85
   if(h>=18.38&&h<=20.65&&(k===10||k===14||k===12&&h>=18.49)){
    const flare=.02+.062*T.MathUtils.clamp((h-18.4)/2.2,0,1)
    x*=1+flare;z*=1+flare
    if(k===14){z*=.89;x+=.035}
   }
   if(h>20.65&&h<21.04){x*=1.03;z*=1.03}
   x-=110.7;z+=46.85
   a[i]=x*cos-z*sin;a[i+2]=x*sin+z*cos
   a[i+1]+=1.95*T.MathUtils.smoothstep(h,10.54,18.39)
  }
  g.computeBoundingBox()
 }
 const head=new Uint32Array(buf),tiles=[],groups=[]
 let at=1
 for(let i=0;i<head[0];i++){
  const n=head[at++],m=head[at++],num=head[at++],geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(buf,at*4,n*3),3));at+=n*3
  geo.setAttribute('tint',new T.BufferAttribute(new Uint8Array(buf,at*4,n*4),4,true));at+=n
  geo.setIndex(new T.BufferAttribute(new Uint32Array(buf,at*4,m),1));at+=m
  if(num){
   const entries=new Float32Array(buf,at*4,num*16);at+=16*num
   const mesh=new T.InstancedMesh(geo,mat,num)
   mesh.frustumCulled=false;scene.add(mesh)
   const trees=m>40000||num===13428
   if(trees||num===4817||num===14||num===661){
    for(let j=0;j<num*16;j+=16){
     const x=entries[j+12],z=entries[j+14],q=bridge.local(x,z)
     if(q.d>0&&q.d<bridge.L+9&&Math.abs(q.v)<7.1){
      entries[j+13]=-500
      continue
     }
     grove.add(x,z,trees?.29*Math.abs(entries[j+5]):num===661?.68:.235)
    }
   }
   const cards=trees?treeCards(scene,num,uniforms):null
   groups.push({mesh,entries,num,cards,budget:m>40000?46:m>5000?75:255})
  }else{
   geo.computeBoundingBox()
   const o=new T.Mesh(geo,mat);scene.add(o);tiles.push(o)
   if(geo.boundingBox.distanceToPoint(new T.Vector3(-113,12,25))<45)profile(geo)
   o.userData.bake=geo.boundingBox.distanceToPoint(new T.Vector3(-88,0,32))<168
   o.userData.tower=geo.boundingBox.max.y>49
  }
 }
 let stamp=-1
 function update(t,cam,m,q,phone,renderer,x=cam.position.x,z=cam.position.z,park=null){
  petrol.update(cam)
  outer.street.update(cam,t,x,z,park)
  const night=m===0||m===4,dusk=m===1,rain=m===2||m===4
  scene.fog.color.setHex([0x243451,0xa7bed2,0x93a7b6,0xb3d5ed,0x1d2e48][m])
  uniforms.night.value=+night;uniforms.wet.value=+rain;uniforms.dusk.value=+dusk;uniforms.tm.value=t
  sun.intensity=night?.35:dusk?1.12:2.1;skyLight.intensity=night?.85:1.56
  uniforms.sunDir.value.set(dusk?-.92:.87,dusk?.18:.88,dusk?.25:.57).normalize()
  sun.position.copy(uniforms.sunDir.value).multiplyScalar(280)
  sky(cam,m);decor(t,m,q,cam,phone)
  const r=phone?[290,380,490][q]:[430,700,1150][q]
  uniforms.fog.value=scene.fog.density=(rain?1.79:1.04)/r
  
  const moved=(cam.position.x-(update.x??1e5))**2+(cam.position.z-(update.z??1e5))**2
  if(stamp>=0&&m===update.last&&q===update.detail&&(moved<2.25||moved<144&&t>=stamp&&t-stamp<.18))return
  update.x=cam.position.x;update.z=cam.position.z
  update.last=m;update.detail=q
  stamp=t;outer.update(cam,r)
  for(const o of tiles)o.visible=o.geometry.boundingBox.distanceToPoint(cam.position)<(o.userData.tower?(phone?1850:4150):r)
  
  for(const {mesh,entries,num,budget,cards} of groups){
   const limit=budget*(phone?.5:.92)*[.67,1,1.36][q],dst=mesh.instanceMatrix.array
   let count=0,far=0
   for(let i=0;i<num*16;i+=16){
    const x=entries[i+12]-cam.position.x,z=entries[i+14]-cam.position.z
    if(x*x+z*z>limit*limit){
     if(cards&&x*x+z*z<r*r)cards.set(far++,entries,i)
     continue
    }
    dst.set(entries.subarray(i,i+16),16*count++)
   }
   mesh.count=count;mesh.instanceMatrix.clearUpdateRanges();if(count){mesh.instanceMatrix.addUpdateRange(0,count*16);mesh.instanceMatrix.needsUpdate=true}
   if(cards)cards.flush(far)
  }
  shadows(renderer,m,q,phone)
 }
 return {scene,bridge,update,plan,height,open,ceiling,ring:outer.map,petrol}
}

