precision highp float;
uniform sampler2D eddies, bank;
uniform vec3 eye;
uniform float clock, aspect, tilt, heading;
varying vec2 screen;

vec2 smallSlice(vec2 cell,float k) {
  vec2 tile=vec2(mod(k,8.),floor(k/8.));
  return texture2D(eddies,(tile*50.+cell)/vec2(400.,300.)).rg;
}
vec2 turbulence(vec3 p) {
  vec3 grid=fract(p)*48.;
  vec2 cell=grid.xz+1.5;
  float k=floor(grid.y);
  return mix(smallSlice(cell,k),smallSlice(cell,mod(k+1.,48.)),fract(grid.y));
}
vec2 weatherUv(vec2 xz){return (xz+vec2(clock*.92,clock*.37))/1780.+vec2(.48,.45);}
vec2 bankSlice(vec2 cell,float k){
  vec2 tile=vec2(mod(k,8.),floor(k/8.));
  return texture2D(bank,(tile*162.+cell)/vec2(1296.,810.)).rg;
}
vec2 densityLight(vec3 point){
  vec2 uv=1.-abs(mod(weatherUv(point.xz),2.)-1.);
  vec2 cell=uv*159.+1.5;
  float y=clamp((point.y-145.)/420.,0.,1.)*39.;
  float k=floor(y);
  return mix(bankSlice(cell,k),bankSlice(cell,min(k+1.,39.)),fract(y));
}
void main() {
  vec3 ray = normalize(vec3(screen.x * aspect * .61,screen.y * .61,-1.0));
  ray.yz = mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt)) * ray.yz;
  ray.xz = mat2(cos(heading),sin(heading),-sin(heading),cos(heading)) * ray.xz;
  float dy = abs(ray.y) < .0001 ? (ray.y < 0.0 ? -.0001 : .0001) : ray.y;
  vec2 slab = (vec2(145.0,565.0)-eye.y)/dy;
  float nearT = max(0.0,min(slab.x,slab.y));
  float farT = min(6200.0,max(slab.x,slab.y));
  if(farT<=nearT){gl_FragColor=vec4(0.0);return;}
  vec3 radiance = vec3(0.0);
  float trans = 1.0;
  // Give nearby lobes shorter steps. Stagger samples within each step
  // to keep long grazing rays from drawing visible sheets through the bank.
  float span=farT-nearT;
  int steps=int(clamp(ceil(span/29.),32.,100.));
  vec2 parity=mod(floor(gl_FragCoord.xy),2.);
  float phase=.125+dot(parity,vec2(.5,.25));
  float previousT=nearT;
  for(int i=0;i<100;i++){
    if(i>=steps)break;
    float fraction=float(i+1)/float(steps);
    float nextT=nearT+span*fraction*(.64+.36*fraction);
    float ds=nextT-previousT;
    float t=previousT+ds*fract(phase+float(i)*.618034);
    previousT=nextT;
    vec3 point = eye + ray*t;
    vec3 wind=vec3(clock*.92,clock*.13,clock*.37);
    vec2 field=densityLight(point);
    if(field.r<.009)continue;
    vec2 billow=turbulence((point+wind)/126.);
    float erosion=.48-.58*billow.r;
    float density=max(0.,field.r-erosion);
    float a=1.-exp(-density*ds*.038);
    float ambient=clamp((point.y-215.)/290.,0.,1.);
    float scatter=clamp(.08+.83*field.g+.12*ambient+.48*(billow.g-.5),0.,1.);
    vec3 shade=mix(vec3(.31,.39,.50),vec3(1.,.92,.81),scatter);
    float haze = 1.0-exp(-t*.00013);
    shade=mix(shade,vec3(.85,.73,.66),haze);
    a *= 1.0-smoothstep(3850.0,6200.0,t);
    radiance += trans*a*shade;
    trans *= 1.0-a;
    if(trans<.012)break;
  }
  gl_FragColor=vec4(radiance,1.0-trans);
}
