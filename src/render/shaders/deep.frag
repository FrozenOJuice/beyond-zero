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
    uv.y+=bell*.005*sin(time*1.15+uv.x*11.);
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
    color*=mix(.17,1.75,lamp)+.85*emission;
    color+=vec3(.10,.52,.78)*lure*(.52+.14*sin(time*.91));
  }
  if(station>3.5) {
    // The localized pool is the observation lamp. It moves across the terrain
    // on approach while adjacent slopes disappear into unlit water.
    vec2 beam=uv-vec2(.61-.12*d+.022*sin(time*.13),.46-.07*d);
    color*=.76+.46*exp(-dot(beam*vec2(1.7,2.),beam*vec2(1.7,2.)));
  }
  float distanceFog=smoothstep(.16,1.,abs(d));
  color=mix(color,vec3(.001,.005,.010),distanceFog*.70);
  float occlusion=1.-smoothstep(.24,.91,abs(d)+.12*(1.-relief));
  gl_FragColor=vec4(color,opacity*mix(.55,1.,occlusion)*border);
  #include <colorspace_fragment>
}
