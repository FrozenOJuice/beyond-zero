precision highp float;
uniform float clock;
varying vec2 screen;
// Each component advances at its own deep-water dispersion frequency.
// Slopes, crest compression and elevation share phase at every point.
uniform vec4 modes[48];
void main() {
  vec2 uv=screen*.5+.5;
  vec2 slope=vec2(0.);
  float compression=0.,elevation=0.;
  for(int i=0;i<48;i++){
    vec4 m=modes[i];
    float k=length(m.xy)*.06544985;
    float phase=6.2831853*dot(m.xy,uv)-sqrt(9.81*k)*clock+m.w;
    vec2 normal=normalize(m.xy);
    slope+=m.z*normal*cos(phase);
    compression+=m.z*sin(phase);
    elevation+=m.z/k*sin(phase);
  }
  gl_FragColor=vec4(.5+slope,.5+.91*compression,.5+.17*elevation);
}
