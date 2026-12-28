import * as T from 'three'
// Render the same pose in its own transparent pass above the dashboard.
export function glove(){
 const n=144,canvas=document.createElement('canvas')
 canvas.width=canvas.height=n
 const ctx=canvas.getContext('2d'),pixels=new Uint8Array(n*n*4),frame=ctx.createImageData(n,n)
 const scene=new T.Scene(),eye=new T.OrthographicCamera(-.85,.85,1.35,-.35,.1,10)
 eye.position.z=3
 const output=new T.WebGLRenderTarget(n,n,{colorSpace:T.SRGBColorSpace})
 let busy=false,last=-1,mesh,from
 function draw(renderer,pet,time,id,hop,bike,mode,steer){
  if(!pet||!id||mode===2)return
  const src=pet.obj.children[0]
  if(from!==src){
   mesh?.removeFromParent();mesh=src.clone();scene.add(mesh);from=src;last=-1
   ctx.clearRect(0,0,n,n)
  }
  if(!busy&&(last<0||time-last>=1/24)){
   last=time
   mesh.rotation.z=.095*Math.sin(time*3)
   const target=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),clear=renderer.getClearColor(new T.Color())
   try{
    renderer.setRenderTarget(output);renderer.setClearColor(0,0);renderer.clear()
    renderer.render(scene,eye);busy=true
    renderer.readRenderTargetPixelsAsync(output,0,0,n,n,pixels).then(()=>{
     if(src!==from)return
     frame.data.set(pixels);ctx.putImageData(frame,0,0)
    }).finally(()=>busy=false)
   }finally{renderer.setRenderTarget(target);renderer.setClearColor(clear,alpha)}
  }
  const hud=document.getElementById('cockpit'),b=hud.getContext('2d')
  const [x,y]=mode===3?[398,551]:bike?[1020,442]:[858,602]
  const h=(id===1?88:70)*(mode===3?.85:1),d=h*1.7
  b.save();b.setTransform(hud.width/1280,0,0,hud.height/720,0,0)
  if(mode===1&&!bike){
   b.translate(651,698);b.rotate(-steer*.096);b.translate(x-651,y-698)
  }else b.translate(x,y)
  b.save()
  b.scale(1,.23)
  const shade=b.createRadialGradient(0,0,2,0,0,d*(.17+hop*.04))
  shade.addColorStop(0,'rgba(2,5,10,'+(.76-.53*hop)+')');shade.addColorStop(1,'rgba(2,5,10,0)')
  b.fillStyle=shade;b.fillRect(-d*.22,-d*.22,d*.44,d*.44);b.restore()
  b.rotate(.065*steer)
  b.scale(1,-1);b.drawImage(canvas,-d/2,-.35*h+hop*h*.66,d,d);b.restore()
 }
 return draw
}
