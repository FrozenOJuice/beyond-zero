precision highp float;
varying vec2 screen;
uniform sampler2D globe,rings,orbitImage;
uniform float transfer;
uniform float aspect,body,clock,hasRings;
uniform vec2 center;
uniform vec4 settings;
const float PI=3.14159265;
float hash(vec2 p){return fract(sin(dot(p,vec2(17.17,29.39)))*41752.41);}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
void main(){
  if(settings.w<.001)discard;
  vec2 sky=(screen-.5)*vec2(aspect,1.);
  vec2 cell=sky*172.;
  float h=hash(floor(cell));
  vec2 starPos=vec2(hash(floor(cell)+3.),hash(floor(cell)-7.))*.8+.1;
  float speck=(1.-smoothstep(.018,.14,length(fract(cell)-starPos)))*smoothstep(.975,.999,h);
  vec3 color=vec3(.0018,.0028,.005)+vec3(.36,.39,.44)*speck;
  vec2 q=rot(settings.y)*((screen-center)*vec2(aspect,1.))/settings.x;
  vec3 L=normalize(vec3(-.75,.46,.59));
  bool exo=body>8.5;
  if(exo){L=normalize(vec3(-.86,.31,-.15));float s=length((screen-vec2(.27,.67))*vec2(aspect,1.));color+=vec3(.95,.41,.20)*(1.-smoothstep(.006,.009,s))+.018*vec3(1.,.35,.14)*exp(-s*36.);}
  float r=length(q), z=sqrt(max(0.,1.-r*r));
  float tilt=.34;
  vec3 ringPoint=vec3(q.x,q.y,-q.y/tilt);
  float ringR=length(ringPoint);
  if(r<1.){
    vec3 n=vec3(q,z);
    float longitude=atan(n.x,n.z)/6.283185+.50+clock*.0016;
    float latitude=asin(clamp(n.y,-1.,1.))/PI+.5;
    vec3 base=texture2D(globe,vec2(fract(longitude),latitude)).rgb;
    if(exo){float rock=dot(base,vec3(.3,.6,.1));base=mix(vec3(.04,.024,.02),vec3(.69,.40,.23),sqrt(rock));if(body>9.5)base*=vec3(.73,.84,1.01);}
    float diffuse=max(dot(n,L),0.);
    color=base*(.032+1.45*diffuse);
    if(body<.5)color=base*(.65+.46*pow(z,.33));
    if(body>2.5 && body<3.5)color+=vec3(.007,.05,.14)*pow(1.-z,3.)*(.2+diffuse);
    if(body>5.5&&body<6.5){
      vec3 ringN=normalize(vec3(0.,1.,tilt));
      float hit=-dot(n,ringN)/dot(L,ringN);
      vec3 crossing=n+L*hit;
      if(hit>0. && length(crossing)>1.23 && length(crossing)<2.17)color*=.62;
    }
  }
  if(body>5.5 && body<6.5 && ringR>1.23 && ringR<2.17 && (r>=1.||ringPoint.z>z)){
    float v=(ringR-1.23)/.94;
    vec4 bands=texture2D(rings,vec2(v,.5));
    float line=.68+.25*sin(v*190.)+.08*sin(v*880.);
    vec3 ringColor=hasRings>.5?bands.rgb:vec3(.61,.49,.35)*line;
    float opacity=hasRings>.5?bands.a:smoothstep(.02,.10,v)*(1.-smoothstep(.89,.99,v));
    float toLight=dot(ringPoint,L);
    if(toLight<0. && length(ringPoint-L*toLight)<1.)ringColor*=.26;
    color=mix(color,ringColor*.95,opacity);
  }
  if(transfer>=0.){
    // Register the near orbital view within one receding Earth limb.
    // Once the limb clears the lens, only the curved surface samples Earth.
    vec2 cover=vec2(min(1.,aspect/1.777),min(1.,1.777/aspect));
    vec2 uv=screen*cover+(1.-cover)*vec2(.75,.5);
    vec3 nearColor=texture2D(orbitImage,clamp(uv,.001,.999)).rgb;
    if(r<1.)color=mix(nearColor,color,smoothstep(.04,.24,transfer));
    color=mix(nearColor,color,smoothstep(.015,.125,transfer));
  }
  gl_FragColor=vec4(color,settings.w);
  #include <colorspace_fragment>
}
