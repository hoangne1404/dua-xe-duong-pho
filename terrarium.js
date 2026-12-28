// Organic detail is painted once onto reusable canvas layers.
function surface(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 return canvas.getContext('2d')
}
function ellipse(c,x,y,a,b,fill,rotation=0){
 c.beginPath();c.ellipse(x,y,a,b,rotation,0,Math.PI*2);c.fillStyle=fill;c.fill()
}
function gradient(g,colors){
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
}
function grove(){
 const c=surface(1600,900)
 let seed=700
 const rand=()=>((seed=seed*48271%2147483647)/2147483647)
 c.fillStyle=gradient(c.createRadialGradient(720,320,110,800,410,940),['#4b5634','#233e2d','#0d2923','#061a15'])
 c.fillRect(0,0,1600,900)
 for(let i=0;i<1400;i++){
  const x=rand()*1600,y=rand()*900,r=20+rand()*117
  const glow=c.createRadialGradient(x,y,0,x,y,r)
  glow.addColorStop(0,rand()>.55?'#caca6821':'#03170f35');glow.addColorStop(1,'#22261100')
  ellipse(c,x,y,r,r,glow)
 }
 const img=c.getImageData(0,0,1600,900)
 for(let i=0;i<img.data.length;i+=4){
  const grain=(rand()-.5)*17
  for(let k=0;k<3;k++)img.data[i+k]+=grain
 }
 c.putImageData(img,0,0)
 for(let i=0;i<16000;i++){
  const x=rand()*1600,y=rand()*900
  ellipse(c,x,y,1+rand()*3,.4+rand()*1.4,rand()>.52?'#bcc78628':'#08110b40',rand()*Math.PI)
 }
 function leaf(x,y,angle,len,col){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(len,len)
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.37,-.25,.72,-.22,1,-.06);c.bezierCurveTo(.68,-.03,.47,.29,0,0)
  c.fillStyle=gradient(c.createLinearGradient(0,-.2,0,.14),[col,'#31522c','#0d3024']);c.fill()
  c.lineWidth=.008;c.strokeStyle='#c4d58066';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.45,-.02,.95,-.06)
  for(let k=.14;k<.78;k+=.115){c.moveTo(k,-k*.05);c.lineTo(k+.115,-.14);c.moveTo(k,-k*.05);c.lineTo(k+.115,.052)}
  c.stroke();c.restore()
 }
 for(const x of [60,1540]){
  for(let i=0;i<65;i++){
   let y=rand()*900,a=rand()*6.28,r=16+rand()*75
   ellipse(c,x+Math.cos(a)*50,y,r,r*.68,'#06151066',a)
   leaf(x+rand()*105-52,y,a,r*1.83,rand()>.6?'#8faf4e':'#4b874a')
  }
 }
 for(let i=0;i<52;i++){
  const x=170+rand()*1260,y=rand()>.5?800:95
  leaf(x,y,rand()*6.28,25+rand()*83,'#b39341')
 }
 for(let i=0;i<230;i++){
  const x=rand()*1600,y=rand()*900,r=1+rand()*2.5
  ellipse(c,x,y,r,r,'#001a1499');ellipse(c,x-1,y-1,r*.58,r*.45,'#eefdc9aa')
 }
 // Bright lines mark tile centres only faintly, leaving clear boundaries.
 c.fillStyle='#07181474';c.fillRect(150,84,1300,732)
 for(let x=0;x<=32;x++){c.fillStyle='#e7ffb20d';c.fillRect(160+x*40,90,1,720)}
 for(let y=0;y<=18;y++)c.fillRect(160,90+y*40,1280,1)
 c.strokeStyle='#b6cf8185';c.lineWidth=3;c.strokeRect(159,89,1282,722)
 c.fillStyle='#051912cd';c.fillRect(0,0,1600,81);c.fillRect(0,819,1600,81)
 return c.canvas
}
function scaleTile(phase){
 const c=surface(40,88)
 c.fillStyle=gradient(c.createLinearGradient(0,0,0,88),['#172e18','#7aab37','#e6f58c','#70b13c','#286236','#162a11'])
 c.fillRect(0,0,40,88)
 for(let row=0;row<11;row++)for(let i=-1;i<4;i++){
  let x=17*i+8*(row%2)+phase%2*3,y=4+row*8
  const spot=Math.abs(Math.sin((phase+.24*row)*.66))>.79
  ellipse(c,x,y,10,5.2,spot?'#143f2fcb':'#183a2377',-.18)
  ellipse(c,x+1,y-.65,8.7,3.75,spot?'#327852':'#a5d55688',-.18)
  ellipse(c,x+1,y-2,5.6,.98,'#f5ffaf88',-.18)
 }
 return c.canvas
}
function apple(gold){
 const c=surface(120,120);c.translate(60,65)
 c.fillStyle=gradient(c.createRadialGradient(-14,-20,0,0,1,43),gold?['#fffbbb','#ffdb3c','#f38c0b','#8a430c']:['#ffba8d','#ff4434','#bd0921','#580a16'])
 c.beginPath();c.moveTo(0,-30);c.bezierCurveTo(-55,-60,-48,43,-10,37);c.quadraticCurveTo(0,34,10,37);c.bezierCurveTo(48,43,55,-60,0,-30);c.fill()
 ellipse(c,0,-29,11,4,'#3a171277')
 c.strokeStyle='#6c4622';c.lineWidth=5;c.beginPath();c.moveTo(0,-28);c.lineTo(-4,-46);c.stroke()
 ellipse(c,11,-43,17,7,'#8aca43',-.49)
 ellipse(c,-18,-16,6,10,'#ffeadaad',.5)
 for(let n=0;n<45;n++)ellipse(c,Math.sin(n*3.4)*27,Math.cos(n*4.19)*24,.7,.6,'#fee68585')
 return c.canvas
}
function face(c,time){
 const tongue=Math.pow(Math.max(0,Math.cos(time*4)),4)
 if(tongue>.12){
  const a=24+27*tongue
  c.beginPath();c.moveTo(18,0);c.lineTo(a,Math.sin(time*30)*2)
  c.lineTo(a+8,5);c.moveTo(a,Math.sin(time*30)*2);c.lineTo(a+8,-5)
  c.lineWidth=2.5;c.lineCap='round';c.strokeStyle='#ff8796';c.stroke()
 }
 c.beginPath();c.moveTo(-18,-10);c.bezierCurveTo(-13,-27,23,-18,24,-5);c.quadraticCurveTo(26,0,24,5);c.bezierCurveTo(23,18,-13,27,-18,10);c.quadraticCurveTo(-22,0,-18,-10)
 c.fillStyle=gradient(c.createLinearGradient(0,-18,0,19),['#345522','#b8e55c','#a9d74e','#428436','#173720']);c.fill()
 for(let x=-13;x<17;x+=7)for(let s of [-1,1])ellipse(c,x,s*4,4.5,3.6,'#28511b44',s*.38)
 for(const s of [-1,1]){
  ellipse(c,6,12*s,6.5,5.2,'#17341c',s*-.46)
  ellipse(c,7,12*s,4.3,4.3,'#fbb841')
  ellipse(c,7,12*s,1.5,4.2,'#151812',s*.36)
  ellipse(c,8,12*s-1.7,1.45,1.4,'#ffffff')
  ellipse(c,19,5*s,1.9,1.1,'#344815',s*-.35)
 }
}
export function terrarium(ctx){
 const background=grove(),tiles=Array.from({length:10},(_,i)=>scaleTile(i)),fruits=[apple(false),apple(true)]
 return (points,fruit,bonus,time,angle,bump)=>{
  ctx.drawImage(background,0,0)
  ctx.save();ctx.translate(160,90)
  for(const [i,p] of [fruit,bonus].entries()){
   if(!p)continue
   const x=p[0]*40+20,y=p[1]*40+20
   ctx.save();ctx.translate(x,y)
   ellipse(ctx,2,9,16,11,'#0007');ctx.rotate(.1*Math.sin(time*2))
   ctx.shadowColor=i?'#ffcc1c':'#fb412899';ctx.shadowBlur=i?24:10
   ctx.drawImage(fruits[i],-24,-24+Math.sin(time*3),48,48);ctx.restore()
  }
  ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#01140ecc';ctx.lineWidth=31
  ctx.beginPath()
  const tail=points.length-1
  for(let j=0;j<tail*.83;j++)ctx.lineTo(points[j][0]+3,points[j][1]+7)
  ctx.stroke()
  for(let i=tail;i>=0;i--){
   const [x,y]=points[i],q=points[Math.max(0,i-1)],r=points[Math.min(tail,i+1)]
   const width=(13+2.6*Math.sin(Math.PI*i/tail)+bump*3*Math.exp(-((i-6)**2)/10))*Math.min(1,.09+(tail-i)/10)
   const a=Math.atan2(q[1]-r[1],q[0]-r[0])
   ctx.save();ctx.translate(x,y);ctx.rotate(a)
   ctx.drawImage(tiles[Math.floor(i/2)%10],-7,-width,15,width*2)
   ctx.restore()
  }
  ctx.translate(...points[0]);ctx.rotate(angle);face(ctx,time)
  ctx.restore()
 }
}
