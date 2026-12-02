precision highp float;
varying vec2 screen;
uniform sampler2D seaPlate, destination;
uniform float time, aspect, seaAspect, otherAspect, travel, waterline, cloud, mist, reef, otherReady, depthMeters;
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
  p.y-=.11*climb*(1.-smoothstep(.02,horizon,p.y));
  float below=horizon-p.y;
  if(below<=0.){
    float altitude=smoothstep(.012,.48,-below);
    float drift=sin(time*.045)*.009;
    p.x+=altitude*(drift+.002*sin(12.*p.y+time*.09));
    p.y+=altitude*.0018*sin(8.*p.x+time*.11);
    vec3 sky=texture2D(seaPlate,p).rgb;
    float veil=noise(p*vec2(8.,32.)+vec2(time*.018,0.));
    return mix(sky,vec3(.54,.45,.40),.022*altitude*veil);
  }
  // Intersect the view ray with a horizontal plane, then sample a directional wave spectrum.
  float distanceToEye=1.65/max(.011,below);
  vec2 world=vec2((p.x-.5)*seaAspect,1.)*distanceToEye;
  vec2 slope=vec2(0.);
  float h=swell(world,vec2(.38,.925),.83,.074,.6,slope);
  h+=swell(world,vec2(-.72,.694),1.47,.041,2.4,slope);
  h+=swell(world,vec2(.89,.456),2.67,.022,4.1,slope);
  h+=swell(world,vec2(-.22,.975),5.12,.009,1.6,slope);
  float near=smoothstep(.004,.21,below);
  p+=near*vec2(slope.x*.027,(h*.10+slope.y*.024));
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
  vec3 color=texture2D(destination,p).rgb;
  float path=exp(-abs(p.y-.57)*7.);
  vec3 scatter=vec3(.78,.62,.45);
  return mix(color,scatter,(.022+.16*(1.-cloud))*path);
}
float snow(vec2 uv,float cells,float rate){
  vec2 p=uv*vec2(aspect,1.)*cells+vec2(time*rate,time*rate*.47);
  vec2 id=floor(p);
  vec2 center=vec2(.20+.60*hash(id),.2+.6*hash(id+9.3));
  float d=length(fract(p)-center);
  return (1.-smoothstep(.012,.048,d))*step(.88,hash(id+2.))* (.4+.6*hash(id+6.));
}
vec3 underwater(vec2 st){
  vec2 p=cover(st,otherAspect,.66);
  p=(p-vec2(.66,.54))*(.77+.23*reef)+vec2(.66,.54);
  p.y+=(1.-reef)*.12;
  float floorMask=1.-smoothstep(.14,.66,p.y);
  float flex=.0014*sin(time*.73+15.*p.y)*smoothstep(.50,.95,p.x);
  p.x+=flex+(1.-reef)*.0018*sin(p.y*38.+time*.9);
  vec3 substrate=texture2D(destination,p).rgb;
  // Sunlight converges into moving filaments on the near reef.
  vec2 c=p*vec2(62.,39.);
  c+=vec2(sin(c.y*.41+time*.45),cos(c.x*.34-time*.36))*1.7;
  float crossing=abs(sin(c.x+time*.52)+.75*sin(c.y-time*.61));
  float caustic=1.-smoothstep(.01,.20,crossing);
  substrate*=1.+caustic*floorMask*.24;
  float beamX=(p.x-.78)/(.52+1.-p.y);
  float shafts=pow(noise(vec2(beamX*42.+time*.09,3.4)),3.);
  shafts+=.35*pow(noise(vec2(beamX*103.-time*.08,1.4)),3.);
  // Wavelength-dependent absorption plus in-scattered blue-green light.
  float path=depthMeters*.031+.17*(1.-p.y);
  vec3 transmission=exp(-vec3(.75,.24,.14)*path);
  vec3 waterColor=substrate*transmission+vec3(.013,.20,.26)*(1.-transmission);
  waterColor=mix(vec3(.024,.19,.22),waterColor,.53+.47*reef);
  float aperture=exp(-1.9*beamX*beamX);
  waterColor+=vec3(.063,.12,.12)*shafts*(.2+.8*p.y)*aperture*(.55+.45*reef);
  waterColor+=vec3(.12,.19,.18)*(snow(st,32.,.19)+.4*snow(st,55.,-.11))*reef;
  return waterColor;
}
void main(){
  vec2 st=screen;
  vec3 color;
  if(travel<0. && otherReady>0.){
    float ripple=.013*sin(st.x*9.+time*.75)+.006*sin(st.x*23.-time*.50);
    float edge=waterline+ripple-st.y;
    float immersed=smoothstep(-.014,.014,edge)*otherReady;
    float lens=exp(-abs(edge)*64.)*otherReady;
    vec2 refractUv=st+vec2(.005*sin(20.*st.x+time),.024)*lens;
    color=immersed>.999 ? underwater(refractUv) : mix(ocean(refractUv),underwater(refractUv),immersed);
    color=mix(color,vec3(.50,.72,.63),lens*.22);
  }else if(travel>0. && otherReady>0.){
    float turbulence=noise(vec2(st.x*3.+time*.018,st.y*3.5));
    float opacity=smoothstep(.0,1.,cloud+(turbulence-.5)*mist*.85)*otherReady;
    color=opacity>.999 ? atmosphere(st) : mix(ocean(st),atmosphere(st),opacity);
    vec3 fog=vec3(.66,.59,.51)*(1.+.15*turbulence);
    color=mix(color,fog,mist*otherReady*(.27+.28*turbulence));
  }else{color=ocean(st);}
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}
