import * as T from 'three'
export function showroom(environment){
 const scene=new T.Scene()
 scene.environment=environment;scene.environmentIntensity=.66
 const img=new T.TextureLoader().load('cover.png')
 img.colorSpace=T.SRGBColorSpace
 const mat=new T.ShaderMaterial({
  uniforms:{poster:{value:img},screenRatio:{value:1}},
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 coord;uniform float screenRatio;uniform sampler2D poster;
  void main(){
   float aspect=screenRatio/(1672./941.);
   vec2 p=(coord-.5)*vec2(min(aspect,1.),min(1./aspect,1.))+.5;
   vec3 c=texture2D(poster,p).rgb;
   c=mix(vec3(.005,.006,.018),c, (.12+.72*smoothstep(.18,1.,coord.y))*(1.-smoothstep(.26,.81,length(coord-.5))*.68));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
  depthWrite:false,depthTest:false
 })
 const bg=new T.Mesh(new T.PlaneGeometry(2,2),mat);bg.frustumCulled=false;bg.renderOrder=-10000
 const lamp=new T.DirectionalLight(0xffe5ca,2.1),rim=new T.DirectionalLight(0xc6c8ff,2.6)
 lamp.position.set(-4,8,-1);rim.position.set(3,3,5)
 scene.add(bg,lamp,rim,new T.HemisphereLight(0xd5e9ff,0x886794,.82))
 return (renderer,object,cam)=>{
  const was=object.parent
  mat.uniforms.screenRatio.value=innerWidth/innerHeight
  scene.add(object);object.visible=true
  try{renderer.render(scene,cam)}finally{was.add(object)}
 }
}
