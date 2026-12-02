precision highp float;
varying vec2 screen;
uniform sampler2D plate,previousPlate;
uniform float change;
uniform vec2 eye;
uniform float aspect,sourceRatio,focus,station,offset,time,opacity,lamp,daylight;

float softRegion(vec2 uv,vec2 center,vec2 radii) {
  vec2 d=(uv-center)/radii;
  return exp(-dot(d,d)*2.);
}
void main() {
  if(opacity<.002) discard;
  vec2 scale=vec2(min(1.,aspect/sourceRatio),min(1.,sourceRatio/aspect));
  vec2 uv=screen*scale+(1.-scale)*vec2(focus,.5);
  float d=clamp(offset,-1.,1.);
  vec2 center=vec2(focus,.48);
  // Move past each subject in optical space. Background and near surfaces have
  // different disparities, and reverse travel uses the identical optical path.
  float relief;
  if(station<2.5) {
    float bell=softRegion(uv,vec2(.75,.73),vec2(.24,.26));
    float train=softRegion(uv,vec2(.59,.46),vec2(.32,.29));
    relief=.12+.78*bell+.38*train;
    uv.x+=train*.007*sin(uv.y*18.-time*.62);
    float pulse=sin(time*.74+.22*sin(time*.31));
    uv+=(uv-vec2(.75,.73))*bell*vec2(.029,-.021)*pulse;
    uv.y+=bell*.003*sin(time*1.15+uv.x*11.);
    uv.y+=train*.004*sin(time*.52-uv.y*8.);
    uv.x+=.006*sin(time*.12)*relief;
  } else if(station<3.5) {
    float fish=softRegion(uv,vec2(.66,.5),vec2(.36,.33));
    float squid=softRegion(uv,vec2(.35,.82),vec2(.09,.09));
    relief=.04+.90*fish+.29*squid;
    uv.y+=fish*.005*sin(time*.5+uv.x*5.)+squid*.014*sin(time*.33);
    uv.x+=squid*.018*sin(time*.22);
  } else {
    float floorDepth=pow(1.-uv.y,1.55);
    float wall=station>4.5 ? smoothstep(.44,.94,uv.x)*.48 : 0.;
    relief=.04+floorDepth*.91+wall;
  }
  if(station>3.5 && station<4.5 && d<0.){
    uv.x+=d*(.10+.17*relief);
    uv.y+=.06*d*relief;
  }
  if(station>4.5){
    // Bank around the near wall, then level off just above the sediment.
    float bank=d*(.10+.12*d);
    uv.x-=bank*(.12+.68*relief);
    uv.y+=bank*(uv.x-.45)*.25;
    // At the floor, lower the lens toward the sediment. The near shelf
    // moves below the distant ridge as the camera rounds the escarpment.
    float settle=1.-smoothstep(.0,.65,d);
    uv.y+=settle*(.019-.045*pow(1.-uv.y,2.));
    uv.x+=settle*(uv.x-.58)*.05*relief;
  }
  uv=(uv-center)*(1.-.033+.11*d*relief)+center;
  uv+=relief*(eye+vec2(d*(station>4.5?-.20:.10),d*(station<3.5?.39:.21)));
  float edgeDistance=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
  float border=mix(1.,smoothstep(-.005,.046,edgeDistance),smoothstep(.10,.6,abs(d)));
  uv=clamp(uv,.001,.999);
  vec3 color=texture2D(plate,uv).rgb;
  if(change<1.) color=mix(texture2D(previousPlate,uv).rgb,color,smoothstep(0.,1.,change));
  if(station<2.5)color*=mix(vec3(.28,.34,.43),vec3(1.),daylight);
  if(station>2.5 && station<3.5) {
    float lure=softRegion(uv,vec2(.416,.645),vec2(.010,.017));
    float emission=smoothstep(.04,.27,color.b)*lure;
    vec2 spot=(uv-vec2(.63+.018*sin(time*.19),.49))*vec2(2.2,3.1);
    float lit=exp(-dot(spot,spot));
    color*=.17+lamp*(.55+1.24*lit)+.85*emission;
    color+=vec3(.10,.52,.78)*lure*(.52+.14*sin(time*.91));
  }
  if(station>3.5) {
    // The localized pool is the observation lamp. It moves across the terrain
    // on approach while adjacent slopes disappear into unlit water.
    vec2 beam=uv-vec2(.61-.12*d+.022*sin(time*.13),.46-.07*d);
    color*=.76+.46*exp(-dot(beam*vec2(1.7,2.),beam*vec2(1.7,2.)));
  }
  float terrain=1.;
  if(station>4.5){
    float arrival=1.-clamp(d,0.,1.);
    float wall=smoothstep(.16,.87,uv.x)*(.77+.23*(1.-uv.y));
    float ridge=.76-.62*wall+.10*uv.y-.09*clamp(dot(color,vec3(.25,.65,.10))*3.,0.,1.);
    terrain=smoothstep(ridge-.13,ridge+.13,arrival);
    // Grazing survey light follows the flank down to the final floor sounding.
    vec2 beam=(uv-vec2(.63+.21*d,.30+.29*d))*vec2(3.8,6.0);
    float pool=exp(-dot(beam,beam));
    float distant=smoothstep(.34,.84,uv.y)*(1.-wall*.6);
    color*=mix(vec3(.49,.61,.70),vec3(1.50,1.41,1.24),pool);
    color=mix(color,vec3(.002,.006,.010),.35*distant);
  } else if(station>3.5 && d<0.){
    color*=1.-smoothstep(.02,.68,-d)*(.55+.38*smoothstep(.25,.83,uv.x));
  }
  float distanceFog=smoothstep(.16,1.,abs(d));
  color=mix(color,vec3(.001,.005,.010),distanceFog*.70);
  float occlusion=1.-smoothstep(.24,.91,abs(d)+.12*(1.-relief));
  gl_FragColor=vec4(color,opacity*mix(.55,1.,occlusion)*border*terrain);
  #include <colorspace_fragment>
}
