precision highp float;
uniform float clock, aspect, tilt, heading;
uniform vec3 eye;
uniform float oceanDepth, survey;
uniform sampler2D habitat, cloudLayer, windDetail, waveField, shelfAlbedo;
varying vec2 screen;
const vec3 sun=vec3(.288,.079,-.954);
const vec3 horizon=vec3(.86,.74,.65);
const float infinity=100000.;
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
vec3 daylight(vec3 d);
#include <orbital_sky>
float swell(vec2 p){
  return .32*sin(dot(p,vec2(.31,.14))+clock*.89)
        +.17*sin(dot(p,vec2(-.22,.48))-clock*.94)
        +.085*sin(dot(p,vec2(.68,-.41))+clock*1.37);
}
// Start at the near face of the swell envelope. Very distant swells cover less
// than a pixel and only their mean height contributes to the intersection.
float surfaceDistance(vec3 o,vec3 r,float side){
  float y=o.y*side,dy=r.y*side;
  if(y>.58 && dy>=0.)return infinity;
  float planeDistance=abs(dy)>.00001?-y/dy:infinity;
  if(y>.58 && planeDistance>140.)return min(infinity,planeDistance);
  float t=y>.58?(y-.58)/max(.00001,-dy):0.;
  for(int i=0;i<42;i++){
    vec3 p=o+t*r;
    float gap=side*(p.y-swell(p.xz));
    if(gap<.006+.00016*t)return t;
    if(p.y*side>.59 && dy>=0.)break;
    t+=gap/max(.09,.285-dy);
    if(t>140.)break;
  }
  // In the trough the dry lens can be below mean sea level. A descending
  // ray still enters the water. Bracket against the opposite envelope and
  // resolve the remaining crossing, including nearly tangent directions.
  if(dy<-.00001){
    float lo=0.,hi=max(.01,(-.59-y)/dy);
    for(int k=0;k<8;k++){
      float mid=(lo+hi)*.5;
      vec3 p=o+mid*r;
      if(side*(p.y-swell(p.xz))>0.)lo=mid;else hi=mid;
    }
    return hi;
  }
  return infinity;
}
vec3 waveNormal(vec2 p,float distance,float grazing) {
  // The projected footprint grows rapidly at grazing angles. Integrate out
  // individual wave bands before they become rows of shimmering pixels.
  float foot=distance*.0016/max(.055,grazing);
  vec2 slope=vec2(.31,.14)*.32*cos(dot(p,vec2(.31,.14))+clock*.89)*exp(-.12*foot)
            +vec2(-.22,.48)*.17*cos(dot(p,vec2(-.22,.48))-clock*.94)*exp(-.20*foot)
            +vec2(.68,-.41)*.085*cos(dot(p,vec2(.68,-.41))+clock*1.37)*exp(-.34*foot);
  vec2 drift=p+vec2(clock*.42,-clock*.16);
  vec2 bend=vec2(noise(drift*.16),noise(drift*.21+17.));
  // At an elevated viewpoint a handful of analytic swells would form a
  // visible lattice. Resolve the full wind spectrum over the distant sea.
  float farField=smoothstep(14.,68.,distance);
  vec2 meander=vec2(noise(p*.009),noise(p*.013+61.));
  vec2 longWaves=texture2D(windDetail,p*.012+.31*meander+clock*vec2(.002,.001)).rg-.5;
  slope=mix(slope,longWaves*.49*exp(-.13*foot),farField);
  vec2 windA=texture2D(windDetail,p*.049+vec2(clock*.012,-clock*.003)+.035*bend).rg-.5;
  vec2 crossP=mat2(.8,.6,-.6,.8)*p*.106;
  vec2 windB=texture2D(windDetail,crossP+vec2(-clock*.009,clock*.014)).rg-.5;
  slope+=(.30+.14*bend.x)*windA*exp(-.30*foot);
  slope+=(texture2D(windDetail,drift*.32+.014*bend).rg-.5)*.084*exp(-1.7*foot);
  slope+=.17*mat2(.8,-.6,.6,.8)*windB*exp(-.75*foot);
  return normalize(vec3(-slope.x,1.,-slope.y));
}
vec3 daylight(vec3 d){
  float h=max(0.,d.y);
  float warmth=pow(max(dot(d,sun),0.),13.);
  return mix(horizon,vec3(.285,.476,.66),1.-exp(-h*3.6))
        +vec3(.14,.056,.008)*warmth*exp(-h*4.);
}
vec3 sky(vec3 d){
  float a=length(d-sun);
  return daylight(d)+vec3(.24,.14,.056)*exp(-a*12.)
         +vec3(.72,.65,.48)*(1.-smoothstep(.010,.014,a));
}
vec3 underwater(vec3 ray,float surfaceT,vec3 origin){
  vec3 water=mix(vec3(.018,.125,.158),vec3(.077,.445,.447),smoothstep(-.7,.85,ray.y));
  float pelagic=smoothstep(12.,120.,oceanDepth);
  float overhead=smoothstep(-.72,.96,ray.y);
  float solar=(1.-smoothstep(660.,1000.,oceanDepth))*exp(-max(0.,oceanDepth-32.)/570.);
  float beam=exp(-2.8*dot(screen*vec2(aspect,1.)-vec2(.07,-.22),screen*vec2(aspect,1.)-vec2(.07,-.22)));
  vec3 deep=vec3(.003,.006,.009)+solar*mix(vec3(.014,.094,.17),vec3(.11,.39,.6),overhead);
  deep+=survey*(vec3(.014,.025,.033)+beam*vec3(.038,.05,.057));
  water=mix(water,deep,pelagic);
  if(surfaceT<infinity){
    vec3 p=origin+ray*surfaceT;
    vec3 n=-waveNormal(p.xz,surfaceT,abs(ray.y));
    vec3 outRay=refract(ray,n,1.333);
    vec3 window=dot(outRay,outRay)<.01?vec3(.048,.29,.30):sky(outRay)*vec3(.77,1.01,1.0);
    water=mix(water,window,exp(-surfaceT*.047)*(1.-pelagic));
  }
  vec4 reef=texture2D(habitat,screen*.5+.5);
  vec3 linear=max(reef.rgb,0.);
  vec3 unassociated=linear/max(.001,reef.a);
  vec3 surveyColor=mix(12.92*unassociated,1.055*pow(unassociated,vec3(1./2.4))-.055,step(vec3(.0031308),unassociated));
  water=mix(water,mix(pow(linear,vec3(.4545)),surveyColor,pelagic),reef.a);
  if(pelagic>=1.)return water;
  float shafts=0.;
  for(int i=0;i<4;i++){
    vec3 p=eye+ray*(float(i)*3.9+1.);
    shafts+=smoothstep(.54,.89,noise((p.xz+p.y*vec2(.38,-.18))*vec2(.85,.22)+clock*.038))*exp(-abs(p.y)*.08);
  }
  return water+vec3(.008,.027,.021)*shafts*(1.-pelagic);
}
vec3 ocean(vec3 ray,vec3 p,float t){
  vec3 n=waveNormal(p.xz,t,abs(ray.y));
  // Two rotated fetches avoid a repeated tile as the shelf comes into view.
  vec2 uv=p.xz/96.;
  vec2 warp=vec2(noise(uv*.49),noise(uv*.44+19.))*.22;
  mat2 turn=mat2(.68,.733,-.733,.68);
  vec4 waves=texture2D(waveField,uv+warp);
  vec4 crossSea=texture2D(waveField,turn*uv*.71+vec2(.61,.18)-clock*vec2(.001,-.002));
  vec2 slopes=(waves.rg-.5)*.81+transpose(turn)*(crossSea.rg-.5)*.50;
  vec4 capillary=texture2D(waveField,turn*uv*3.31+vec2(-clock*.016,clock*.011));
  slopes+=.23*transpose(turn)*(capillary.rg-.5);
  float aerial=smoothstep(10.,70.,t);
  float footprint=t*.0013/max(.055,abs(ray.y));
  n=normalize(mix(n,normalize(vec3(-slopes.x+.065*(texture2D(windDetail,p.xz*.12+clock*.009).r-.5),1.,-slopes.y+.065*(texture2D(windDetail,p.xz*.12+clock*.009).g-.5))),aerial*.86*exp(-footprint*.035)));
  vec3 reflected=reflect(ray,n);
  float f=.045+.76*pow(1.-clamp(dot(-ray,n),0.,1.),3.7);
  float wind=texture2D(windDetail,p.xz*vec2(.00046,.0012)+noise(p.xz*.00065)*.12).b;
  float swellLight=smoothstep(-.16,.18,n.x*.40-n.z*.92);
  vec3 body=mix(vec3(.020,.135,.198),vec3(.063,.281,.327),smoothstep(.22,.72,wind));
  // Sand channels and submerged spurs give stationary depth cues through
  // the traveling surface. Deep water gradually obscures the shelf.
  vec2 shelf=p.xz*.012+vec2(.8,-.4);
  float relief=noise(shelf+1.6*noise(shelf*.64))*.68+.32*noise(shelf*2.3);
  float shelfMask=exp(-dot(p.xz,p.xz)*.000018);
  body=mix(body,mix(vec3(.029,.224,.25),vec3(.12,.46,.43),smoothstep(.32,.72,relief)),shelfMask*.72);
  float heightLight=(waves.a*.66+crossSea.a*.34)-.5;
  // Trace light down through the surface to the shallow shelf. The bed
  // stays registered as the slope distorts its image and crests pass over it.
  vec3 transmitted=refract(ray,n,1./1.333);
  vec2 bedPoint=p.xz+transmitted.xz*16./max(.30,-transmitted.y);
  float shelfRange=1.-smoothstep(23.,84.,length(bedPoint));
  vec2 bedUv=bedPoint*.16+.14*noise(bedPoint*.09);
  vec3 substrate=pow(texture2D(shelfAlbedo,bedUv).rgb,vec3(.4545));
  float sand=smoothstep(.37,.70,noise(bedPoint*.056+noise(bedPoint*.13)));
  vec3 bed=mix(substrate*vec3(.25,.48,.50),vec3(.22,.46,.44),sand);
  body=mix(body,bed,shelfRange*smoothstep(.12,.83,-ray.y)*(.52+.26*sand));
  body*=.85+.27*swellLight + aerial*(.64*heightLight+.19*dot(slopes,vec2(.42,.91)));
  if(eye.y<33. && ray.y<-.09){
    vec4 reef=texture2D(habitat,clamp(screen*.5+.5+n.xz*.018,.001,.999));
    float transmission=smoothstep(.09,.68,-ray.y)*exp(-t*.04)*reef.a*.65;
    body=mix(body,pow(max(reef.rgb,0.),vec3(.4545))*vec3(.44,.71,.73),transmission);
  }
  float distanceBlur=smoothstep(70.,650.,t);
  float glint=pow(max(dot(reflected,sun),0.),mix(480.,96.,distanceBlur));
  vec3 radiance=mix(body,daylight(reflected)*vec3(.85,.91,.98),f)+vec3(.91,.65,.39)*glint*mix(1.12,.22,distanceBlur);
  float compression=.73*waves.b+.27*crossSea.b;
  vec2 frothUv=uv*3.2+vec2(-clock*.010,clock*.004)+warp;
  float bubbles=texture2D(windDetail,frothUv).b;
  float veil=smoothstep(.705,.85,compression);
  float crestLip=exp(-19.*abs(dot(waves.rg-.5,vec2(.90,.43))-.045));
  float residue=smoothstep(.57,.76,texture2D(windDetail,frothUv*2.03+waves.rg*.38).b);
  float foam=veil*(.19*residue+.72*crestLip)*smoothstep(.32,.64,bubbles)*.67*smoothstep(6.,32.,t)*exp(-t*.002);
  radiance=mix(radiance,vec3(.77,.85,.80),foam);
  return mix(radiance,daylight(vec3(ray.x,0.,ray.z)),1.-exp(-t*.00014));
}
void main(){
  vec3 ray=normalize(vec3(screen.x*aspect*.61,screen.y*.61,-1.));
  ray.yz=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*ray.yz;
  ray.xz=mat2(cos(heading),sin(heading),-sin(heading),cos(heading))*ray.xz;
  if(travel>=18.){gl_FragColor=vec4(orbitalSky(ray,vec3(0.)),1.);return;}
  float contact=exp(-5.*abs(eye.y-swell(eye.xz)));
  ray=normalize(ray+contact*.029*vec3(sin(screen.y*13.+clock),sin(screen.x*8.+clock*1.7),0.));
  vec3 origin=eye+ray*.53;
  bool wet=origin.y<swell(origin.xz);
  float t=surfaceDistance(origin,ray,wet?-1.:1.);
  vec3 color;
  if(wet){
    color=underwater(ray,t,origin);
  }else{
    color=t<infinity?ocean(ray,origin+ray*t,t):sky(ray);
    if(ray.z<-.02){
      float dist=(-2380.-eye.z)/ray.z;
      vec3 point=eye+ray*dist;
      float taper=exp(-pow(abs(point.x+1160.)/590.,2.));
      float crest=taper*(47.+82.*noise(vec2(point.x*.003,4.))+26.*noise(vec2(point.x*.015,7.)));
      if(point.y>0. && point.y<crest && dist<t)
        color=mix(color,mix(vec3(.53,.55,.56),horizon,.36+.20*point.y/max(crest,1.)),1.-smoothstep(70.,340.,eye.y));
    }
    if(travel>10.)color=orbitalSky(ray,color);
    vec2 uv=screen*.5+.5;
    vec2 texel=.5/vec2(textureSize(cloudLayer,0));
    vec4 cloud=.25*(texture2D(cloudLayer,uv+texel)+texture2D(cloudLayer,uv-texel)
                   +texture2D(cloudLayer,uv+vec2(texel.x,-texel.y))
                   +texture2D(cloudLayer,uv+vec2(-texel.x,texel.y)));
    if(eye.y>=145. || t>=infinity)color=cloud.rgb+(1.-cloud.a)*color;
  }

  gl_FragColor=vec4(color*(1.-.045*dot(screen,screen)),1.);
}
