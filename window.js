import * as T from 'three'

// The window plane is also the near-plane aperture of the exterior camera.
// Project the four edges from the observer instead of stretching a panorama.
export function streetWindow(scene,W){
 const view=new T.PerspectiveCamera(),frustum=new T.Frustum(),vp=new T.Matrix4()
 const target=new T.WebGLRenderTarget(640,320,{type:T.HalfFloatType})
 const pane=new T.MeshBasicMaterial({map:target.texture})
 const clock={value:0},rain={value:0}
 pane.onBeforeCompile=s=>{
  s.uniforms.seconds=clock;s.uniforms.rain=rain
  s.fragmentShader='uniform float rain,seconds;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec2 uv=vMapUv;
    float water=0.;
    if(rain>.1){
      vec2 q=uv*vec2(67.,11.);
      q.x+=uv.y*1.3;
      float n=fract(sin(floor(q.x)*97.38)*143.25);
      q.y+=seconds*(1.1+n*1.9)+n*97.;
      vec2 drop=fract(q)-.5;
      water=(1.-smoothstep(.012,.155,abs(drop.x)))*(1.-smoothstep(.02,.5,abs(drop.y)))*step(.61,n);
      uv.x+=water*.003;
    }
    diffuseColor.rgb=texture2D(map,uv).rgb*vec3(.94,.98,1.)+vec3(.015,.022,.028)*(.5+uv.y)+water*.135;
  `)
 }
 const configs=[{width:3.72,height:1.82,x:3.928,y:1.64,z:-.03},{width:1.96,height:1.29,x:.05,y:1.75,z:1.943}]
 const panes=configs.map(({width,height,x,y,z},i)=>{
  const o=new T.Mesh(new T.PlaneGeometry(width,height),pane)
  o.rotation.y=i?Math.PI:-Math.PI/2;o.position.set(x,y,z);o.updateMatrixWorld()
  return o
 })
 let last=-100,floor=-1,mood=-1,shown=false
 function due(time,quality){return shown&&time-last>=1/[5,9,13,18][quality]}
 function draw(renderer,eye,i,time,quality,weather,shell,force,simulate){
  const cfg=configs[i],{x,y,z,width,height}=cfg,p=eye.position
  const dist=i?z-p.z:x-p.x
  eye.updateMatrixWorld(true)
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
  shown=dist>.04&&frustum.intersectsObject(panes[i])
  if(!shown||(!force&&i===floor&&weather===mood&&!due(time,quality)))return
  const horizontal=i?x-p.x:p.z-z,vertical=p.y-y
  const w=[384,576,800,1024][quality]
  target.setSize(w,Math.round(w*height/width))
  view.position.set(W+17.88+dist,2.65+i*3.93+p.y,-2.5-horizontal)
  view.rotation.set(0,Math.PI/2,0)
  view.near=dist+.005;view.far=1200
  const n=view.near/dist
  view.projectionMatrix.makePerspective((-width/2-horizontal)*n,(width/2-horizontal)*n,(height/2-vertical)*n,(-height/2-vertical)*n,view.near,view.far)
  view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
  view.updateMatrixWorld()
  const original=renderer.getRenderTarget(),show=shell?.visible
  try{
   if(shell)shell.visible=false
   simulate()
   renderer.setRenderTarget(target);renderer.render(scene,view)
   floor=i;last=time;mood=weather;clock.value=time;rain.value=+(weather===2||weather===4)
  }finally{
   renderer.setRenderTarget(original);if(shell)shell.visible=show
  }
 }
 return {panes,draw,due}
}
