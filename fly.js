import {saddle} from './saddle.js'
import * as T from 'three'
import {buildDragon,VS_DR,FS_DR,SPA,deform} from './body.js'
export function makeDragon(){
 let m=buildDragon(),g=new T.BufferGeometry()
 for(let [n,a,k] of [['position',m.p,3],['aN',m.n,3],['aC',m.c,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,k))
 g.setIndex(m.i)
 const map=new T.DataTexture(SPA,96,3,T.RGBAFormat,T.FloatType)
 const uniforms={}
 for(let [k,value] of Object.entries({uSp:map,uVP:new T.Matrix4(),uEye:new T.Vector3(),uTime:0,uSway:1,uThick:1.55,uLen:78,uYaw:0,uPitch:0,uDraw:2,uDCol:1,uEyeOn:1,uRim:.28,uDrA:1,uGlow:.45,uDark:0,uPap:[.92,.88,.76],uSkyT:[.86,.845,.80],uSunD:[.55,.16,-.8],uSunC:[.80,.20,.12],uSunA:0,uWash:0,uFog:.0006,uFlat:1}))uniforms[k]={value}
 let obj=new T.Mesh(g,new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms,vertexShader:VS_DR.replace('#version 300 es','').replaceAll('aP','position'),fragmentShader:FS_DR.replace('#version 300 es',''),side:T.DoubleSide}))
 obj.frustumCulled=false
 obj.onBeforeRender=(r,s,c)=>{uniforms.uVP.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);uniforms.uEye.value.copy(c.position)}
 const harness=saddle();obj.add(harness.frame)
 let prev=null
 function move(p,a,t,bank,pitch,climb){
 const d=[-Math.sin(a),0,-Math.cos(a)],up=[Math.cos(a)*bank,1,-Math.sin(a)*bank]
 deform(t,p.toArray(),up,!prev||prev.distanceTo(p)>55,d)
 prev=p.clone();map.needsUpdate=true;uniforms.uTime.value=t;uniforms.uYaw.value=bank*.3;uniforms.uPitch.value=pitch*.2;harness.update(t,bank,climb)
 }
 return {obj,move,harness}
}
