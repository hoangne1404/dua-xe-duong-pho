import {terrarium} from './terrarium.js'
// Fixed simulation steps; buffer quick corners between frames.
export function snake(canvas,profile,save){
 canvas.width=1600;canvas.height=900
 const ctx=canvas.getContext('2d'),cols=32,rows=18
 const vectors={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]}
 const arrows={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'}
 const id=([x,y])=>x+y*cols
 let body,dir,queue,fruit,bonus,timer,score,state,elapsed,pickups,dirty
 let prev,clock=0,paintTime=0,bump=0,lastAngle=0,artist
 const level=()=>1+Math.floor(pickups/5)
 function place(){
  const busy=new Set(body.map(id)),free=[]
  if(fruit)busy.add(id(fruit))
  if(bonus)busy.add(id(bonus))
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(!busy.has(x+y*cols))free.push([x,y])
  return free[Math.floor(Math.random()*free.length)]
 }
 function reset(){
  body=[[10,9],[9,9],[8,9],[7,9],[6,9],[5,9],[4,9],[3,9],[2,9]];prev=body.slice();bump=lastAngle=0;queue=[];dir=[1,0];bonus=null;fruit=[21,9]
  timer=elapsed=pickups=score=0;state='ready';dirty=true
 }
 function key(k){
  dirty=true
  if(k==='KeyP'||k==='Space'){
   if(state==='lost'||state==='won'){reset();state='play'}
   else state=state==='play'?'pause':'play'
   return
  }
  const d=vectors[arrows[k]||k],prev=queue.at(-1)||dir
  if(!d||state==='lost'||state==='pause'||state==='won')return
  if(prev[0]===-d[0]&&prev[1]===-d[1])return
  if(state==='ready')state='play'
  if(queue.length<2&&d!==prev)queue.push(d)
 }
 function step(){
  dir=queue.shift()||dir
  const [x,y]=[body[0][0]+dir[0],body[0][1]+dir[1]],n=[x,y],k=id(n)
  const normal=k===id(fruit),gold=bonus&&k===id(bonus),grow=normal||gold
  if(x<0||x>=cols||y<0||y>=rows||body.some((p,i)=>(grow||i<body.length-1)&&id(p)===k)){state='lost';return}
  prev=body.slice()
  body.unshift(n)
  if(!grow)body.pop()
  else{
   bump=1;score+=gold?50:10*level()
   if(score>(profile.snakeBest||0)){profile.snakeBest=score;save()}
   if(gold)bonus=null
   else{
    pickups++;fruit=null;fruit=place()
    if(!fruit&&bonus){fruit=bonus;bonus=null}
    if(!fruit){state='won';return}
    if(pickups%4===0){bonus=place();timer=5}
   }
  }
 }
 function rect(x,y,w,h,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 function label(text,x,y,size,color='#edf6f9',align='left'){
  ctx.fillStyle=color;ctx.textAlign=align;ctx.font='bold '+size+'px Segoe UI, Arial';ctx.fillText(text,x,y)
 }
 function draw(speed){
  if(typeof document==='undefined')return
  artist??=terrarium(ctx)
  const alpha=state==='play'?Math.min(1,elapsed/speed):1
  // Smooth along the actual sequence of occupied cells and round each bend.
  const nodes=body.map(([x,y],i)=>{
   const a=prev[Math.min(i,prev.length-1)]
   return [20+40*(a[0]+(x-a[0])*alpha),20+40*(a[1]+(y-a[1])*alpha)]
  })
  const out=[]
  let theta=Math.atan2(dir[1],dir[0])
  theta=lastAngle+Math.atan2(Math.sin(theta-lastAngle),Math.cos(theta-lastAngle))*Math.min(1,alpha*1.7)
  for(let i=0;i<nodes.length-1;i++){
   const a=nodes[i],b=nodes[i+1],p=nodes[Math.max(0,i-1)],q=nodes[Math.min(nodes.length-1,i+2)]
   const length=Math.hypot(b[0]-a[0],b[1]-a[1])
   if(length<.05)continue
   const steps=Math.ceil(length/6)
   for(let j=0;j<steps;j++){
    const t=j/steps,t2=t*t,t3=t*t2
    const axis=k=>.5*(2*a[k]+(-p[k]+b[k])*t+(2*p[k]-5*a[k]+4*b[k]-q[k])*t2+(-p[k]+3*a[k]-3*b[k]+q[k])*t3)
    const s=i+t,curve=(state==='ready'?9:3.2)*Math.sin(s*1.33-clock*5)*Math.min(1,s)
    const x=axis(0)-(b[1]-a[1])/length*curve,y=axis(1)+(b[0]-a[0])/length*curve
    out.push([x,y])
   }
  }
  out.push(nodes.at(-1))
  artist(out,fruit,bonus,clock,theta,bump)
  label('RẮN SĂN MỒI',58,55,34,'#d2ed9e')
  label('ĐIỂM    '+score,570,55,30)
  label('KỶ LỤC    '+(profile.snakeBest||0),926,55,30)
  label('CẤP    '+level(),1536,55,30,'#ffd17f','right')
  if(bonus)rect(160,810,1280*timer/5,6,3,'#ffce53')
  if(state==='ready'){
   rect(480,208,640,122,28,'#091910cf')
   label('Nhấn phím mũi tên để bắt đầu',800,259,33,'#effad6','center')
   label('Ăn táo đỏ  ·  Săn táo vàng  ·  Tránh chạm đuôi',800,302,22,'#bbd299','center')
  }else if(state!=='play'){
   rect(456,316,688,252,32,'#071912f5')
   const title={pause:'Tạm dừng',lost:'Kết thúc  ·  '+score+' điểm',won:'Chiến thắng!'}[state]
   label(title,800,430,50,'#c7ef87','center')
   label(state==='pause'?'P  ·  Tiếp tục':'Space  ·  Chơi lại',800,501,31,'white','center')
  }
  label('WASD  /  ↑ ↓ ← →          P   Tạm dừng          E   Rời máy',800,870,27,'#cccfae','center')
 }
 function update(dt){
  const speed=Math.max(.067,.168-.012*(level()-1))
  if(state==='play'||state==='ready'){
   clock+=dt;bump=Math.max(0,bump-dt*2.5)
   if(clock-paintTime>=(state==='ready'?1/20:1/45))dirty=true
  }
  if(state==='play'){
   elapsed+=dt
   if(bonus&&(timer-=dt)<=0)bonus=null
   while(state==='play'&&elapsed>=speed){
    elapsed-=speed;lastAngle=Math.atan2(dir[1],dir[0]);step();dirty=true
   }
  }
  if(!dirty)return false
  paintTime=clock;draw(speed);dirty=false;return true
 }
 reset();return {key,reset,update,get state(){return state},get score(){return score}}
}
