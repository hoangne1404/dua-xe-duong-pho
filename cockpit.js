import {photoDrive} from './raceview.js'
import * as T from 'three'
const canvas=document.getElementById('cockpit'),c=canvas.getContext('2d'),rear=document.createElement('canvas'),rc=rear.getContext('2d'),cam=new T.PerspectiveCamera(73,3,.18,5000)
rear.width=480;rear.height=160
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function shape(d,col,stroke,w=1){let p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}return p}
function disc(x,y,r,m,edge,w=1){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=m;c.fill();if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}}
function text(s,x,y,n,color='#f4faff'){c.fillStyle=color;c.font='bold '+n+'px Arial';c.textAlign='center';c.fillText(s,x,y)}
function mirror(d,x,y,w,h,side=0){
 c.save();let p=shape(d,'#142130','#080c11',14);c.clip(p);c.translate(x+w,y);if(side===-1){c.translate(-w,0)}else c.scale(-1,1);c.drawImage(rear,side===1?211:0,0,side?269:480,160,0,0,w,h);c.fillStyle='#bfdbf82b';c.fillRect(0,0,w,h);c.restore();shape(d,null,'#626d78',2)
}
function dial(x,y,r,k,speed,fuel){
 c.save();c.translate(x,y)
 disc(0,0,r+8,grad(-r,2*r,'#b7bdc5','#272f38','#7f858a'),'#070b12',5)
 disc(0,0,r,grad(-r,2*r,'#25313d','#080e14'))
 for(let i=0;i<=40;i++){let a=-2.3+i*.115;c.save();c.rotate(a)
 c.fillStyle=i>=34?'#ff5540':'#bfdee9';c.fillRect(-1,-r+6,i%5?1.6:3,i%5?5:12);c.restore()
 if(i%5===0)text(i/5,Math.sin(a)*(r-29),-Math.cos(a)*(r-29)+4,12)}
 c.save();c.rotate(-2.3+k*4.6);shape('M-4 12 L0 -'+(r-8)+' L4 12Z','#ff4736');c.restore()
 disc(0,0,8,'#131c26','#78858b',2)
 text(x===668?Math.round(1000+k*7000):speed,0,30,23);text(x===668?'RPM':'km/h',0,43,10,'#a4baca');c.restore()
}
function hand(x,y,rot){
 c.save();c.translate(x,y);c.rotate(rot)
 shape('M-202 195 L-93 24 Q-65 -36 -14 -38 Q18 -49 36 -20 L50 20 L8 55 L-16 87 L-58 202Z',grad(-42,165,'#424b54','#171b20','#050810'),'#0a0b0c',4)
 for(let i=0;i<4;i++){c.save();c.translate(-50+i*22,-32+Math.abs(i-2)*4);c.rotate(-.23);shape('M-9 44 L-10 3 Q0 -16 10 3 L13 38Z',grad(-6,48,'#525965','#1b212a','#070a0f'),'#10161a',2);c.restore()}
 shape('M-97 63 Q-56 25 -29 55 L-54 104 L-121 93Z','#222930','#636975',2)
 shape('M-150 132 L-119 102 L-56 113 L-73 140Z','#852d26')
 c.restore()
}
export function cockpit(active,bike,renderer,scene,camera,v,turn,fuel,frame,quality,view){
 if(!active){canvas.hidden=true;return}
 if(canvas.hidden||frame%[18,8,4][quality]===0){
 cam.position.copy(camera.position);cam.quaternion.copy(camera.quaternion);cam.rotateY(Math.PI)
 let w=renderer.domElement.width,h=renderer.domElement.height,p=renderer.getPixelRatio(),a=Math.min(480,w,h*3)
 renderer.setViewport(0,0,a/p,a/3/p);renderer.render(scene,cam)
 rc.drawImage(renderer.domElement,0,h-a/3,a,a/3,0,0,480,160)
 renderer.setViewport(0,0,w/p,h/p)
 }
 canvas.hidden=false
 if(canvas.width!==innerWidth||canvas.height!==innerHeight){canvas.width=innerWidth;canvas.height=innerHeight}
 c.setTransform(innerWidth/1600,0,0,innerHeight/900,0,0);c.clearRect(0,0,1600,900)
 let speed=Math.round(Math.abs(v)*3.6),rpm=Math.min(1,.11+speed%48/68+speed*.0006),steel=grad(570,110,'#151920','#929ca5','#373e47','#080b0e')
 if(photoDrive(c,rear,bike,view,speed,rpm,turn,v,fuel))return
 if(bike){
 c.translate(800,820);c.rotate(-turn*.049);c.translate(-800,-820)
 shape('M429 614 Q800 112 1171 614 L1064 826 H536Z',grad(355,390,'#e9f6ff10','#16223944','#111827bd'),'#c4d2df84',3)
 shape('M420 900 Q475 677 638 570 L695 511 Q800 476 905 511 L962 570 Q1125 677 1180 900Z',grad(485,370,'#454e56','#080b0f','#222830'),'#050608',7)
 for(let i of [1,-1]){c.save();if(i<0){c.translate(1600,0);c.scale(-1,1)}
 shape('M638 593 L486 411 L460 415 L607 612Z',steel,'#111318',5)
 mirror('M275 352 Q288 304 456 351 Q530 373 475 438 Q425 459 300 428 Q260 413 275 352Z',260,308,255,150,i)
 shape('M680 672 L304 744 L312 795 L690 723Z',grad(675,96,'#12151b','#b8bcc3','#282e37','#06090d'),'#14181e',6)
 shape('M410 688 L493 674 L518 765 L441 796Z','#141a20','#454b58',4)
 disc(471,712,11,'#cf3e31');disc(610,706,45,steel,'#080b0d',6);disc(610,706,26,'#aa7830','#e1be78',5);disc(610,706,13,'#17202b')
 hand(369,733,.12);c.restore()}
 dial(800,579,82,rpm,speed,fuel)
 shape('M649 676 L951 676 L928 767 L800 809 L672 767Z',grad(670,120,'#47505a','#12161a'),'#0c0f14',6)
 disc(800,735,37,steel);disc(800,735,25,'#0d1116','#77838c',3)
 shape('M500 900 Q800 730 1100 900Z',grad(812,88,'#e25142','#720e0f'))
 }else{
 shape('M0 0H1600V64 Q800 13 0 64Z','#10151c')
 shape('M0 0L102 0L269 583L200 601L0 278ZM1600 0H1504L1358 583L1426 591L1600 290Z',grad(30,480,'#10141a','#393e46','#080b0d'))
 mirror('M897 70 Q897 60 913 60 H1190 Q1204 60 1200 72 L1190 139 Q1188 152 1175 152 H918 Q906 152 905 140Z',895,58,311,98)
 shape('M0 594 Q574 462 1600 587 V900H0Z',grad(530,290,'#69747b','#242a32','#070a0e'),'#191f24',8)
 shape('M0 676 Q829 610 1600 671',null,'#889199',6)
 shape('M451 795 Q480 476 633 493 H946 Q1090 476 1140 793Z',grad(536,155,'#414751','#080c12'),'#090f18',9)
 dial(668,601,77,rpm,speed,fuel);dial(932,601,77,Math.min(1,speed/350),speed,fuel)
 c.save();c.translate(800,945);c.rotate(-turn*.57)
 disc(0,0,282,'transparent','#07090d',64);disc(0,0,282,'transparent','#343b44',39)
 shape('M-251 -37 L-91 -60 H91 L251 -37 L238 25 L97 56 L61 127 H-61 L-97 56 L-238 25Z',grad(-55,157,'#434d56','#0e1419'),'#707982',5)
 disc(0,0,118,'#171c23','#555e6a',4);text('VS',0,-17,36)
 c.fillStyle='#ff493d';c.fillRect(-9,-313,18,59)
 for(let i of [-1,1]){c.save();c.scale(i,1);hand(-268,-120,-.18);c.restore()}
 c.restore()
 }
 text((v<0?'R':'D'+Math.min(8,1+Math.floor(speed/48)))+'   •   '+(fuel/1000).toFixed(1)+' km',800,bike?694:602,16,'#adffea')
}
