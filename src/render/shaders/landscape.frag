precision highp float;
varying vec2 screen;
uniform sampler2D seaPlate, destination, relief, vapor;
uniform vec2 eye;
uniform vec3 spectrum;
uniform float reliefReady, roll, wind, sounding, lightProbe;
uniform float time, aspect, seaAspect, otherAspect, travel, waterline, cloud, reef, otherReady, depthMeters;
uniform float departure, upperClimb;
const float horizon=.485;
const float sunX=.688;

vec2 cover(vec2 uv,float ratio,float focus){
  vec2 scale=vec2(min(1.,aspect/ratio),min(1.,ratio/aspect));
  return uv*scale+(1.-scale)*vec2(focus,.5);
}
// Register both solar discs as the camera pans across differently cropped plates.
vec2 solarScreen(vec2 sun,float ratio,float focus){
  vec2 scale=vec2(min(1.,aspect/ratio),min(1.,ratio/aspect));
  return (sun-(1.-scale)*vec2(focus,.5))/scale;
}
vec2 panToSun(vec2 st,bool air){
  vec2 seaSun=solarScreen(vec2(sunX,.504),seaAspect,.68);
  vec2 cloudSun=solarScreen(vec2(.909,.587),otherAspect,.84);
  vec2 trackedSun=mix(seaSun,cloudSun,cloud);
  vec2 envelope=clamp(min(st/max(trackedSun,.01),(1.-st)/max(1.-trackedSun,.01)),0.,1.);
  return st+((air?cloudSun:seaSun)-trackedSun)*envelope;
}
float hash(vec2 p) {
  return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
}
float noise(vec2 p) {
  vec2 cell=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(cell),hash(cell+vec2(1,0)),f.x),
             mix(hash(cell+vec2(0,1)),hash(cell+1.),f.x),f.y);
}
// Reproject toward the near surface twice. Fine coral branches keep their
// registered silhouette while open water and the sky approach zero disparity.
vec2 reproject(vec2 uv,vec2 offset){
 float d=texture2D(relief,uv).r*reliefReady;
 vec2 first=uv+offset*d;
 float second=texture2D(relief,first).r*reliefReady;
 return uv+offset*mix(d,second,.65);
}
float swell(vec2 x,vec2 dir,float k,float amplitude,float phase,inout vec2 slope){
  float angle=dot(x,dir)*k-time*sqrt(9.81*k)+phase;
  slope+=amplitude*k*dir*cos(angle);
  return amplitude*sin(angle);
}
vec3 ocean(vec2 st){
  float climb=max(travel,0.), dive=max(-travel,0.);
  vec2 p=cover(travel>0. ? panToSun(st,false) : st,seaAspect,.68);
  // Tilt down into the receding ocean. The projected plane shares the plate horizon.
  p=(p-vec2(sunX,horizon))*(1.-.12*climb)+vec2(sunX,horizon);
  // The foreground wave field shrinks toward the horizon as eye height rises.
  if(p.y<horizon)p.y=horizon-(horizon-p.y)*(1.-.88*smoothstep(0.,.62,climb));
  p.y+=roll*(p.x-.5)+eye.y*.12;
  float below=horizon-p.y;
  if(below<=0.){
    float altitude=smoothstep(.012,.48,-below);
    float drift=(sin(time*.045)+.28*sin(time*.097+2.))*.009;
    p.x+=altitude*(drift+.002*sin(12.*p.y+time*.09));
    p.y+=altitude*.0018*sin(8.*p.x+time*.11);
    vec3 sky=texture2D(seaPlate,p).rgb;
    float veil=noise(p*vec2(8.,32.)+vec2(time*.018,0.));
    return mix(sky,vec3(.54,.45,.40),.022*altitude*veil);
  }
  // Intersect the view ray with a horizontal plane, then sample a directional wave spectrum.
  float distanceToEye=1.65/max(.011,below);
  vec2 world=vec2((p.x-.5)*seaAspect,1.)*distanceToEye+eye*16.;
  float envelope=.85+.28*sin(world.x*.19+world.y*.12-time*.16);
  float gust=.66+.55*texture2D(vapor,world*.024+time*.009).r;
  vec2 slope=vec2(0.);
  float h=swell(world,vec2(.38,.925),.04024,.31,.6,slope);
  h+=swell(world,vec2(.43,.903),.76,.067*envelope,1.7,slope);
  h+=swell(world,vec2(-.72,.694),1.47,.041,2.4,slope);
  h+=swell(world,vec2(.89,.456),2.67,.048*wind*gust,4.1,slope);
  h+=swell(world,vec2(-.22,.975),5.12,.028*wind*gust,1.6,slope);
  float near=smoothstep(.004,.21,below);
  p+=near*(eye*vec2(.62,.80)+vec2(slope.x*.038,h*.052+slope.y*.033));
  p.y=horizon+(p.y-horizon)*(1.+eye.y*.5);
  vec3 base=texture2D(seaPlate,p).rgb;
  vec3 sky=texture2D(seaPlate,vec2(p.x+slope.x*.18,horizon+below*.50+slope.y*.16)).rgb;
  vec3 normal=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 view=normalize(vec3(-world.x,1.65,-world.y));
  float fresnel=.025+.975*pow(1.-max(0.,dot(normal,view)),5.);
  float offset=(p.x-sunX-.07*below)/(.025+.19*below);
  float streak=exp(-offset*offset);
  float glitter=pow(max(0.,dot(normal,normalize(view+normalize(vec3(.30,.035,.99))))),55.);
  vec3 water=mix(base,sky,(.018+.11*fresnel)*near);
  float crest=smoothstep(.14,.48,dot(base,vec3(.3,.59,.11)));
  float facets=noise(world*vec2(6.,21.)+vec2(time*.7,0.));
  water+=vec3(1.,.67,.31)*streak*near*glitter*crest*facets*.24;
  return water*(1.-.035*dive);
}
vec3 atmosphere(vec2 st){
  vec2 p=cover(panToSun(st,true),otherAspect,.84);
  // Near cloud faces traverse a wider angle than distant banks.
  float near=1.-smoothstep(.08,.58,p.y);
  p=(p-vec2(.909,.587))*(1.-.12*(1.-cloud))+vec2(.909,.587);
  p.x+=(1.-cloud)*.04*near+sin(time*.035)*(.002+.011*near);
  p.y+=(1.-cloud)*.105*near+.002*near*sin(time*.10+6.*p.x);
  p=reproject(p,eye*vec2(.8,1.3)+(1.-cloud)*vec2(-.055,.09));
  // As the horizon falls away, near banks recede faster than the far deck.
  float climb=smoothstep(0.,.95,upperClimb);
  vec2 horizonPoint=vec2(.77,.56);
  p+=(p-horizonPoint)*vec2(.28,.53)*climb;
  p.y+=climb*(.055+.075*near);
  p.x+=climb*(.018+.040*near);
  vec3 color=texture2D(destination,clamp(p,.001,.999)).rgb;
  color*=mix(vec3(1.),vec3(.34,.51,.76),climb);
  color=mix(color,vec3(.046,.092,.16),climb*(.2+.18*near));
  if(sounding>=0.){
    float d=texture2D(relief,p).r;
    float selected=1.-smoothstep(.025,.075,abs(d-(1.-sounding)*.76));
    color=mix(color,vec3(.91,.72,.40),selected*.16*reliefReady);
  }
  float path=exp(-abs(p.y-.57)*7.);
  vec3 scatter=vec3(.78,.62,.45);
  return mix(color,scatter,(.022+.16*(1.-cloud))*path);
}
// Travel moves the eye through a bounded bank of vapor. Each ray samples
// different distances; near lobes expand, obscure the horizon and pass below.
vec3 cloudPassage(vec2 st){
 float height=travel*6.;
 vec3 ray=normalize(vec3((st.x-.5)*aspect,(st.y-.48)*.94,1.));
 vec3 origin=vec3(eye.x*3.+travel*1.65,height,travel*5.9+time*.021);
 float remaining=1.;
 vec3 scatter=vec3(0.);
 for(int i=0;i<6;i++){
   float dist=.22+float(i)*.72;
   vec3 p=origin+ray*dist;
   float broad=texture2D(vapor,p.xz*.105+vec2(p.y*.045,time*.0005)).r;
   float detail=texture2D(vapor,p.zy*.44+vec2(p.x*.29,0.)).r;
   float curl=texture2D(vapor,p.xy*.65+vec2(p.z*.39,time*.0015)).r;
   float middle=3.50+1.9*(broad-.5)-.27*p.x;
   float extent=.22+.76*broad;
   float shell=1.-smoothstep(extent*.3,extent,abs(p.y-middle));
   float flecks=smoothstep(.24,.74,.49*broad+.35*detail+.16*curl);
   float density=shell*flecks;
   float opacity=1.-exp(-density*1.75);
   float lit=clamp(.46+.40*(p.y-middle)/extent+.64*(detail-.5)+.36*ray.x+.22*curl,0.,1.);
   scatter+=remaining*opacity*mix(vec3(.19,.21,.27),vec3(.92,.70,.49),lit);
   remaining*=1.-opacity;
 }
 float exitBank=smoothstep(.51,.71,travel+.065*ray.y);
 vec3 distant= exitBank<=.001 ? ocean(st) : exitBank>=.999 ? atmosphere(st) : mix(ocean(st),atmosphere(st),exitBank);
 return scatter+remaining*distant;
}
vec3 underwater(vec2 st){
  vec2 p=cover(st,otherAspect,.66);
  p=(p-vec2(.66,.54))*(1.-.085*reef)+vec2(.66,.54);
  p.y+=(1.-reef)*.045;
  p=reproject(p,eye*vec2(1.1,1.4)+(1.-reef)*vec2(-.072,.10));
  float depth=texture2D(relief,p).r*reliefReady;
  float floorMask=mix(1.-smoothstep(.14,.66,p.y),depth,reliefReady);
  float flex=.0014*sin(time*.73+15.*p.y)*smoothstep(.50,.95,p.x);
  p.x+=flex+(1.-reef)*.0018*sin(p.y*38.+time*.9);
  vec3 substrate=texture2D(destination,p).rgb;
  // Sunlight converges into moving filaments on the near reef.
  vec2 c=p*vec2(62.,39.);
  c+=vec2(sin(c.y*.41+time*.45),cos(c.x*.34-time*.36))*1.7;
  vec2 drift=texture2D(vapor,p*2.6+vec2(time*.014,-time*.008)).rg;
  c+=2.3*(drift-.5);
  float crossing=abs(sin(c.x+time*.52)+.75*sin(c.y-time*.61)+.38*sin(dot(c,vec2(.41,.78))+time*.23));
  float caustic=(1.-smoothstep(.02,.22,crossing))*(.40+.60*drift.x);
  substrate*=1.+caustic*floorMask*.24;
  float beamX=(p.x-.78)/(.52+1.-p.y);
  float shafts=pow(noise(vec2(beamX*42.+time*.09,3.4)),3.);
  shafts+=.35*pow(noise(vec2(beamX*103.-time*.08,1.4)),3.);
  // Wavelength-dependent absorption plus in-scattered blue-green light.
  float path=depthMeters*.031+.17*(1.-p.y);
  vec3 transmission=exp(-vec3(.75,.24,.14)*path);
  vec3 waterColor=substrate*transmission+vec3(.013,.20,.26)*(1.-transmission);
  waterColor=mix(vec3(.024,.19,.22),waterColor,.14+.86*reef);
  float aperture=exp(-1.9*beamX*beamX);
  waterColor+=vec3(.063,.12,.12)*shafts*(.2+.8*p.y)*aperture*(.55+.45*reef);
  // A local optical probe leaves the adjacent reef available for comparison.
  vec2 lens=(st-vec2(.66,.65))*vec2(aspect,1.);
  float sampleArea=(1.-smoothstep(.121,.130,length(lens)))*smoothstep(-.001,.001,lens.x)*lightProbe;
  waterColor=mix(waterColor,waterColor*spectrum,sampleArea);
  return waterColor;
}
void main(){
  vec2 st=screen;
  vec3 color;
  if(travel<0. && otherReady>0.){
    float x=st.x*aspect;
    float longWave=sin(x*5.3-time*.73+.55*sin(x*2.3+time*.39));
    float chop=sin(x*18.1+time*1.06)+.42*sin(x*31.5-time*1.61);
    float ripple=.016*longWave+.0038*chop+eye.y;
    float edge=waterline+ripple-st.y;
    float immersed=smoothstep(-.004,.006,edge)*otherReady;
    float lens=exp(-abs(edge)*43.)*otherReady;
    float slope=.015*cos(5.3*x-time*.73)+.006*cos(x*18.1+time*1.06);
    vec2 bent=st+vec2(slope,.036+.010*longWave)*lens;
    vec2 submerged=(bent-vec2(.52,.58))*(1.-.075*lens)+vec2(.52,.58);
    color=immersed>.999 ? underwater(submerged) : mix(ocean(bent),underwater(submerged),immersed);
    // A thin grazing-angle reflection wraps the sky around the wet face of the lens.
    float lip=exp(-abs(edge-.010)*115.)*otherReady;
    color=mix(color,texture2D(seaPlate,vec2(sunX+(st.x-.68)*.45,.51+.09*lens)).rgb,lip*.26);
    color=mix(color,vec3(.36,.57,.52),lens*.18);
    color+=vec3(.11,.096,.068)*exp(-abs(edge+.001)*410.)*(.4+.6*longWave*longWave);
  }else if(travel>0. && otherReady>0.){
    if(travel<.075)color=ocean(st);
    else if(travel>.94)color=atmosphere(st);
    else color=cloudPassage(st);
    if(otherReady<1.)color=mix(ocean(st),color,otherReady);
  }else{color=travel < -.48 ? vec3(.022,.14,.18) : ocean(st);}
  color=mix(color,vec3(.0012,.006,.016),smoothstep(0.,1.,departure));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}
