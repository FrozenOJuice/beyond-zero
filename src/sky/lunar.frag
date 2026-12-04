// Local tangent detail resolves small bowl floors and raised rims during the limb pass.
varying vec2 mapUv;
varying vec3 surfacePoint;
uniform sampler2D relief;
vec2 seed(vec2 id) {
  vec3 p=fract(id.xyx*vec3(.1031,.11369,.13787));
  p+=dot(p,p.yzx+19.19);
  return fract((p.xx+p.yz)*p.zy);
}
float craters(vec2 uv) {
  vec2 cell=floor(uv),fraction=fract(uv);
  float h=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 k=vec2(float(i),float(j)), rand=seed(cell+k);
    vec2 d=fraction-k-(.18+.64*rand);
    float radius=.07+.35*rand.x*rand.y;
    float r=length(d)/radius;
    float bowl=max(0.,1.-r*r);
    float lip=max(0.,1.-abs(r-.96)*4.7);
    h+=radius*(.26*lip*lip-.6*bowl);
  }
  return h;
}
void main() {
  vec3 p=surfacePoint,n=normalize(p);
  vec2 uv=p.xz*110.;
  float cover=1.-smoothstep(.25,1.1,length(fwidth(uv)));
  float h=texture2D(relief,mapUv).r*.021+cover*(craters(uv)/154.+craters(uv*3.37+8.)/610.);
  vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,n),r2=cross(n,dx);
  float det=dot(dx,r1);
  vec3 shaped=normalize(abs(det)*n-sign(det)*(dFdx(h)*r1+dFdy(h)*r2));
  vec3 sun=normalize(vec3(-.62,.74,-.25));
  float light=max(0.,dot(shaped,sun));
  float albedo=texture2D(relief,mapUv).r;
  float regolith=.48+.5*albedo+.055*cover*seed(floor(uv*14.)).x;
  gl_FragColor=vec4(vec3(1.,.974,.928)*regolith*(.115+.81*sqrt(light)),1.);
}
