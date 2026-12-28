// Live scene through the windscreen. Only the frame and controls come from the player's references.
const shots=[null,...[1,2,3,4,5].map(n=>{let img=new Image();img.src='cockpit-'+n+'.jpg';return img})]
const rims=[null,
 'M0 0H1280V168Q830 118 341 171L392 339Q407 363 450 347L570 353Q754 334 934 351L1097 361L1280 236V720H0V540L277 407Q224 130 0 66Z',
 'M264 0H1040Q618 128 264 0Z M175 720Q199 599 282 604L335 530L390 492L416 456L377 442L351 395L379 385L430 379L492 401L534 389L550 362L625 353L669 335L718 334L769 300L843 281L850 332L806 367L778 376L816 391L810 417L801 446L856 463L942 491L985 471L1041 463L1101 487L1161 551L1280 631V720Z',
 'M140 720Q621 571 1160 720Z',
 'M0 0H539Q252 53 240 140L257 438Q300 497 376 488L603 472L728 481L826 479L1280 500V720H0V493L188 461L156 154Q100 96 0 80Z',
 'M0 0H1280V78L233 78Q294 259 327 479Q364 527 411 502Q757 465 1280 517V720H0V574L237 484L153 145L0 72Z']
export function photoDrive(c,mirror,bike,view,speed,rpm,turn,v,fuel){
 const i=view===2?3:view===3?4:bike?2:5,p=shots[i]
 if(!p.naturalWidth)return false
 c.save();c.scale(1.25,1.25)
 const path=d=>new Path2D(d)
 function clip(d){c.save();c.clip(path(d));c.drawImage(p,0,0,1280,720);c.restore()}
 function plate(x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function label(s,x,y,n,color='white'){c.fillStyle=color;c.textAlign='center';c.font='bold '+n+'px Arial';c.fillText(s,x,y)}
 function glass(d,x,y,w,h){c.save();c.clip(path(d));c.translate(x+w,y);c.scale(-1,1);c.drawImage(mirror,0,0,w,h);c.restore();c.strokeStyle='#101218';c.lineWidth=6;c.stroke(path(d))}
 function leds(x,y,n){
  for(let j=0;j<12;j++){c.fillStyle=j<rpm*12?j<6?'#5fff8b':j<9?'#ff7226':'#87b8ff':'#3c4244'
   c.shadowBlur=5;c.shadowColor=c.fillStyle;c.beginPath();c.arc(x+j*n,y+Math.abs(j-5)*1.2,3.1,0,7);c.fill()}
  c.shadowBlur=0
 }
 const gear=v<0?'R':Math.min(8,1+Math.floor(speed/48))
 clip(rims[i])
 if(i===4||i===5){
  const trim=c.createLinearGradient(0,0,0,160)
  trim.addColorStop(0,'#0b0c0e');trim.addColorStop(.38,'#24252a');trim.addColorStop(.47,'#151619');trim.addColorStop(1,'#08090c')
  c.fillStyle=trim
  c.fill(path(i===4?'M0 0H392L220 106H0Z':'M0 0H1280V83Q751 69 248 84L186 142L0 73Z'))
  c.fillStyle='#141518'
  c.fill(path('M0 586L241 493L296 720H0Z'))
  c.strokeStyle='#535158';c.lineWidth=3;c.stroke(path('M0 594L244 501L285 720'))
 }
 if(i===5){
  const strut=c.createLinearGradient(106,264,275,223)
  strut.addColorStop(0,'#353639');strut.addColorStop(.2,'#181a1c');strut.addColorStop(.67,'#0b0c0d');strut.addColorStop(.77,'#393531');strut.addColorStop(.8,'#151615');strut.addColorStop(1,'#070809')
  c.fillStyle=strut
  c.fill(path('M0 60L192 104L318 548L218 613L132 140Z'))
  c.fillStyle='#14171b'
  c.fill(path('M944 205L985 147H1280V208Z'))
  glass('M961 172Q965 152 994 152H1277V206H983Q950 206 961 172Z',954,149,326,60)
  glass('M-5 534Q63 523 137 537L120 587Q41 617 -4 597Z',-10,527,154,84)
  c.save();c.translate(651,698);c.rotate(-turn*.096)
  c.beginPath();c.arc(0,0,191,Math.PI,Math.PI*2);c.lineTo(191,32);c.lineTo(-191,32);c.clip()
  c.drawImage(p,-651,-698,1280,720);c.restore()
  plate(596,568,127,55,19,'#11141a');label(speed,639,605,29);label(gear,693,606,25,'#90ffd1')
  leds(605,578,9)
  c.fillStyle='#171a1c';c.fill(path('M956 601L1103 602L1137 720H935Z'))
  c.strokeStyle='#424449';c.stroke(path('M962 607H1092L1109 718'))
  for(let j=0;j<7;j++){plate(973,624+j*11,69,4,2,'#0a0d10')}
 }else if(i===2){
  c.save();c.translate(624,416);c.rotate(-.178)
  plate(-76,-51,152,105,13,'#0c131c');leds(-59,-42,10.4)
  label(speed,-12,10,41);label('KM/H',-12,25,10);label(gear,54,8,23,'#c2f596')
  label(Math.round(rpm*12900)+' RPM',0,41,10,'#bceafd');c.restore()
  const d='M408 384Q487 176 596 196Q713 210 791 322L676 358L475 403Z'
  c.fillStyle='#57779322';c.fill(path(d));c.strokeStyle='#cbe5ff77';c.lineWidth=2;c.stroke(path(d))
 }else if(i===3)glass('M491 25H785V88H491Z',491,25,294,63)
 else{
  c.fillStyle='#151619';c.fill(path('M946 612H1095L1120 720H940Z'))
  c.fillStyle='#232327';c.fill(path('M0 492L181 460L178 513L0 610Z'))
  glass('M930 564H1063V607H930Z',930,564,133,43)
  glass('M-20 404Q52 389 40 431L0 453Z',-21,391,68,64)
 }
 // Opaque live tachometer covers all reference instrument readouts.
 if(i===2){
  // A padded cuff follows the rider's wrist, under the live dial.
  const pad=c.createLinearGradient(947,656,1069,549)
  pad.addColorStop(0,'#08090c');pad.addColorStop(.32,'#202127');pad.addColorStop(.57,'#414247');pad.addColorStop(1,'#111217')
  const seam=path('M926 720Q954 606 1056 548L1230 720Z')
  c.fillStyle=pad;c.fill(seam);c.lineWidth=3;c.strokeStyle='#090b0e';c.stroke(seam)
  c.save();c.clip(seam)
  for(let j=0;j<17;j++){
   const line=path('M'+(912+j*8)+' 741q16 -91 151 -172')
   c.strokeStyle='#090a10aa';c.lineWidth=4;c.stroke(line)
   c.strokeStyle='#89888788';c.lineWidth=1;c.stroke(line)
  }
  c.setLineDash([4,3]);c.lineWidth=2;c.strokeStyle='#e8dfcc'
  c.stroke(path('M934 720Q960 612 1062 554'));c.restore()
 }
 const px=1157,py=610
 c.save();c.translate(px,py)
 const g=c.createRadialGradient(-28,-30,1,0,0,118);g.addColorStop(0,'#2c353e');g.addColorStop(1,'#06080e')
 c.beginPath();c.arc(0,0,109,0,7);c.fillStyle=g;c.fill()
 for(let j=0;j<=50;j++){
  let a=(j/50-.5)*4.7
  c.save();c.rotate(a);c.fillStyle=j>=40?'#ff513c':'#fff';c.fillRect(-1,-102,j%5?1.6:3.5,j%5?6:12);c.restore()
  if(!(j%5))label(j/5,Math.sin(a)*80,5-Math.cos(a)*80,13)
 }
 c.strokeStyle='white';c.lineWidth=4;c.beginPath();c.arc(0,0,105,-3.92,.78);c.stroke()
 c.save();c.rotate((rpm-.5)*4.7);c.fillStyle='#ff3427';c.fillRect(-2,-102,4,52);c.restore()
 label(speed,0,7,47);label('KM/H',0,25,12,'#d2d5de');label(gear,0,70,36)
 c.restore()
 c.restore();return true
}
