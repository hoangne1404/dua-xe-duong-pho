// Distinct surface responses for the surveyed plinth, columns, inset walls and tiers.
export const stoneGLSL=`
float band(float x,float pitch,float radius){
 float footprint=max(fwidth(x),.002);
 float dist=abs(fract(x/pitch+.5)-.5)*pitch;
 float cover=1.-smoothstep(max(.0,radius-.5*footprint),radius+.63*footprint,dist);
 return 1.-cover*min(1.,1.7*radius/footprint);
}
float lampPool(float u,float y,float spacing,float spread){
 float x=(fract(u/spacing+.5)-.5)*spacing;
 return exp(-abs(y)*.76-x*x/(.045+spread*y*y));
}
vec3 facade(vec3 p,vec3 n,vec3 v,vec3 color,float kind,float occlusion){

 float h=p.y-1.95*smoothstep(10.54,20.34,p.y);
 vec3 sunColor=mix(vec3(1.2,1.09,.95),vec3(.62,.54,.49),wet);
 float direct=max(0.,dot(n,sunDir))*(1.-occlusion);
 float dx=dot(p.xz,vec2(.98219,.1879));
 float dz=dot(p.xz,vec2(-.1879,.98219));
 float len=dz-46.84;
 float wx=dot(n.xz,vec2(.98219,.1879));
 float side=abs(wx)>.64?1.:0.;
 vec2 stoneUV=abs(n.y)>.7?vec2(dx,dz):vec2(mix(dx+110.65,len,side),h);
 float u=stoneUV.x;
 vec3 sampleA=texture2D(stone,stoneUV*.285).rgb;
 vec3 sampleB=texture2D(stone,stoneUV.yx*.72+.25).rgb;
 float mottling=dot(sampleA,vec3(.28,.48,.24))-.52;
 float pore=hash(floor(stoneUV*113.))-.5;
 float veins=texture2D(pave,stoneUV*vec2(.42,.12)+sampleB.xy*.05).g-.5;
 float relief=1.+.84*mottling+.51*(sampleB.r-.5)+.52*veins+.19*pore*(1.-smoothstep(9.,45.,length(v)));
 vec2 tile=floor(stoneUV*vec2(.7194,1.0917));
 float slab=hash(tile);
 float bedding=texture2D(stone,stoneUV*vec2(.083,.194)+.43*slab).g;
 float fissure=1.-smoothstep(.004,.042,abs(bedding+.19*veins+.085*mottling-.431));
 float rainMark=texture2D(stone,vec2(stoneUV.x*.7,stoneUV.y*.034)).g;
 relief*=mix(.86,1.12,slab)*(.93+.26*bedding)*(1.-.13*fissure);
 relief*=1.-.43*(1.-smoothstep(.02,.57,h))*rainMark;
 vec3 halfDir=normalize(sunDir+normalize(v));
 vec2 small=vec2(dFdx(relief),dFdy(relief));
 float highlight=pow(clamp(dot(halfDir,normalize(n+(vec3(small.x,small.y,0.)*.41))),0.,1.),23.);
 float water=texture2D(stone,stoneUV*vec2(.57,.075)).r;
 relief*=.84+.31*water;
 vec3 base=color;
 float seam=1.,bevel=0.,wash=0.;
 vec3 fire=vec3(0.);
 if(kind==8.||kind==12.){
  float top=step(7.94,h);
  base=mix(vec3(.128,.164,.188),vec3(.184,.235,.258),top)*(.84+color.g*.9);
  float h0=h<7.94?.21:h<9.48?7.95:9.51;
  float pitch=h<7.94?.916:h<9.48?1.37:.94;
  float joint=min(band(u,1.39,.031),band(h-h0,pitch,.028));
  seam=mix(.43,1.,joint);
  bevel=.18*exp(-55.*mod(h-h0,pitch));
  float lift=h<7.91?h-.27:h<9.49?h-7.94:h<10.54?h-9.51:h-20.63;
  wash=.055+.74*exp(-abs(lift)*1.16)+1.55*lampPool(u,lift,1.48,.36);
  if(h>10.54&&h<20.61)wash=.2;
  base*=.66+.34*smoothstep(.15,1.15,h);
  float under=exp(-max(0.,7.94-h)*1.1)*step(h,7.94);
  base*=1.-under*(.23+.39*rainMark);
  base*=vec3(.83,.88,.92)+vec3(.11,.077,.044)*slab;
 }else if(kind==9.){
  base=vec3(.39,.43,.44)*(.83+.6*color.g);
  seam=mix(.45,1.,band(h-10.59,1.276,.019));
  bevel=.18*exp(-57.*mod(h-10.59,1.276));
  float fluting=texture2D(stone,vec2(u*.86,h*.044)).r;
  base*=.84+.31*fluting;
  base*=.77+.23*smoothstep(.0,.52,h-10.54);
  wash=.37+1.52*exp(-.49*(h-10.54))+.19*exp(-.7*abs(h-18.2));
  base*=mix(.43,1.,smoothstep(.14,.87,abs(wx)))*(.74+.26*wx);
  base*=.59+.41*smoothstep(.0,.54,18.5-h);
  wash*=.38+.68*abs(wx);
 }else if(kind==10.){
  base=mix(vec3(.293,.363,.382),color,.3);
  seam=mix(.44,1.,min(band(h-18.48,1.05,.021),band(u,2.02,.016)));
  wash=.34+.72*exp(-1.3*abs(h-18.51))+.41*lampPool(u,h-18.5,1.09,.12);
 }else if(kind==11.){
  base=mix(color,vec3(.35,.111,.067),.44)*.64;
  seam=mix(.57,1.,min(band(h-10.54,.965,.013),band(u,.89,.012)));
  base*=.36+.64*smoothstep(0.,2.3,min(h-10.54,18.45-h));
  fire=vec3(1.,.057,.018)*(.08+2.2*exp(-.49*(h-10.54)));
 }else if(kind==13.){
  wash=.05+.37*exp(-.31*(h-2.5));
  if(color.r>.5)fire=vec3(1.4,.75,.26);
 }else if(kind==14.)return vec3(.057,.009,.012)*(.79+direct);
 if(kind==8.||kind==12.){
  float groove=min(abs(h-7.91),min(abs(h-9.47),abs(h-10.51)));
  base*=1.-.42*exp(-8.*groove);
  if(h>20.53){wash=.31+.5*exp(-abs(h-20.8)*4.);}
  if(h<7.94&&dx>-91.&&abs(len)<7.)wash*=.38;
 }
 float twilight=max(night,dusk*.87);
 vec3 fill=mix(vec3(.365,.48,.61),vec3(.085,.122,.207),twilight);
 float lip=1.-.31*exp(-3.5*abs(h-18.39))-.18*exp(-4.*abs(h-10.53));
 vec3 lit=base*(fill+direct*sunColor*(1.-night)*(1.-dusk*.69))*lip;
 vec3 polished=vec3(.067,.084,.1)*pow(1.-abs(dot(n,normalize(v))),4.)*(1.-night);
 lit+=(fire+wash*vec3(1.,.803,.504)*(.48+.84*base))*twilight;
 lit*=.91+.15*slab;
 lit+=vec3(.082,.09,.097)*highlight*(1.-occlusion)*(1.-night);
 lit*=1.-wet*.23;
 if(kind==9.||kind==10.)lit*=mix(.61,1.,smoothstep(-.01,.38,wx));
 return (lit*relief+polished)*seam*(1.+bevel);
}`

