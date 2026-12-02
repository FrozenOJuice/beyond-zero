precision highp float;
varying vec2 screen;
uniform sampler2D plate;
uniform vec2 sizeRatio;
uniform float station,offset,focal,time,activity,ready,visibility;

void main() {
  float w=smoothstep(-.97,-.03,offset)*(1.-smoothstep(.45,.995,offset));
  w*=visibility;
  if(w<.001) discard;
  vec2 crop=vec2(min(1.,sizeRatio.x/sizeRatio.y),min(1.,sizeRatio.y/sizeRatio.x));
  vec2 uv=screen*crop+(1.-crop)*vec2(focal,.5);
  vec2 focus=vec2(focal,.51);
  float ground=pow(1.-uv.y,1.8);
  float drift=sin(time*.115);
  if(station<2.5){
    uv=(uv-focus)*(1.+.18*offset)+focus;
    uv.y+= ground*(.075*offset+.002*drift);
    uv.x+=.006*ground*sin(time*.16)+.03*offset;
  }else if(station<3.5){
    // A tracking pass across the terminator. The Earth falls away on exit.
    uv=(uv-vec2(.67,.53))*(1.+.30*offset)+vec2(.67,.53);
    // Keep the nearby station on a different optical plane from the coast.
    vec2 ship=(uv-vec2(.68,.56))/vec2(.16,.10);
    float nearCraft=exp(-dot(ship,ship)*1.3);
    uv.x+=.032*offset+.004*sin(time*.12)+nearCraft*(.020*offset+.002*sin(time*.26));
    uv.y+=nearCraft*.003*cos(time*.23);
    uv.y+=.028*offset;
  }else if(station<4.5){
    uv.y+=ground*(.15*offset+.003*drift);
    uv.x+=ground*(.12*offset+.004*sin(time*.21));
    uv=(uv-focus)*(1.-.085*offset)+focus;
  }else if(station>6.5){
    // Rack outward from the group to its observed surroundings. Preserve the
    // relative positions and photometry in the registered telescope field.
    float approach=smoothstep(-.25,0.,offset);
    vec2 nucleus=vec2(.64,.52);
    uv=(uv-nucleus)*mix(.64,.985,approach)+nucleus;
    uv.x+=.014*(1.-approach)+.0014*sin(time*.048);
  }else if(station>5.5){
    vec2 ridge=vec2(.59,.45);
    uv=(uv-ridge)*(.97+.34*offset)+ridge;
    uv.y-=.035*offset;
  }else{
    uv=(uv-focus)*(1.+offset*.24)+focus;
    uv.x+=.024*offset+.0025*drift;
  }
  float boundary=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
  vec3 c=texture2D(plate,clamp(uv,.001,.999)).rgb;
  if(station<2.5) {
    // Enhance only already-green auroral pixels. The curtain drifts above the airglow.
    float gas=smoothstep(.035,.15,c.g-max(c.r,c.b)*.77);
    float rays=.5+.5*sin(uv.x*85.+sin(uv.x*12.+time*.25)*2.-time*.32);
    c+=gas*vec3(.008,.13,.065)*(activity*.65+rays*.25);
    // A grazing meteor in the mesosphere below the high-altitude viewpoint.
    float cycle=floor(time/17.5+.18);
    float flight=fract(time/17.5+.18);
    float track=fract(sin(cycle*13.73)*1737.1);
    vec2 a=vec2(.49+.29*track+.40*flight,.59+.12*track-.20*flight);
    vec2 line=uv-a;
    float trail=exp(-abs(line.y+.5*line.x)*1350.)*smoothstep(-.055,0.,line.x)*(1.-smoothstep(0.,.002,line.x));
    c+=vec3(.9,.74,.52)*trail*(1.-smoothstep(.29,.44,flight))*smoothstep(.02,.07,flight);
  }
  c*=mix(.58,1.,1.-smoothstep(.15,.94,abs(offset)));
  gl_FragColor=vec4(c,w*ready*mix(1.,smoothstep(-.01,.035,boundary),smoothstep(.14,.7,abs(offset))));
  #include <colorspace_fragment>
}
