import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ShaderMaterial } from 'three'
import vertex from './shaders/landscape.vert?raw'
import { skyDarkness } from './galaxyDistribution'
import { useJourney } from '../journey/store'
const fragment = `varying vec2 screen;
uniform float level,ratio,travel;
float hash(vec2 st){return fract(sin(dot(st,vec2(37.12,17.421)))*41753.54);}
void main(){
  vec2 p=(screen-.5)*vec2(ratio,1.);
  vec3 c=vec3(.010,.014,.024);
  for(int j=0;j<3;j++){
    float layer=float(j)+1.;
    vec2 field=(p*vec2(1.+travel*.08,1.)+vec2(travel*.031,travel*.01)*layer)*(85.+15.*layer);
    vec2 k=floor(field);float b=hash(k+layer);
    vec2 d=fract(field)-(.18+.64*vec2(hash(k+1.),hash(k-2.)));
    c+=mix(vec3(.76,.80,1.),vec3(1.,.83,.65),hash(k-5.))*smoothstep(.974,1.,b)*(1.-smoothstep(.01,.13,length(d)))*.62;
  }
  // Integrated light of unresolved stars underneath the individually drawn disk.
  float journey=travel+5.;
  if(journey>4. && journey<5.){
    vec2 sun=(screen-vec2(.69,.64))*vec2(ratio,1.);
    float radius=.005*exp(-(journey-4.)*1.65);
    c+=vec3(1.,.93,.78)*(1.-smoothstep(radius,radius+.001,length(sun)));
  }
  float disk=smoothstep(6.02,6.18,journey)*(1.-smoothstep(6.39,6.57,journey));
  if(disk>.001){
    float zoom=1.65*exp(-(journey-6.22)*3.2)*clamp(ratio,.58,1.04);
    vec2 v=((screen-.5)*2.-vec2(.12,0.))*vec2(ratio,1.)/zoom-vec2(.15,.05);
    vec2 xy=mat2(.98,-.199,.199,.98)*v/1.16;
    xy.y/=.45;
    float r=length(xy),a=atan(xy.y,xy.x);
    float phi=4.*(a-r*5.45-.15*sin(7.*r+2.*a)-.07*sin(12.*r-a));
    float lanes=.5+.5*sin(3.*a+12.*r+.7*sin(4.*a-7.*r));
    float mottling=hash(floor(xy*54.))*.12;
    float wisp=sin(xy.x*39.+sin(xy.y*54.))*.12+sin(r*135.+a*5.)*.08;
    float arm=pow(max(0.,.52+.48*cos(phi+wisp)),2.8)*(.27+.73*lanes);
    arm+=.17*pow(max(0.,cos(phi+1.5+.48*sin(r*12.))),4.)*lanes;
    float dust=pow(max(0.,.5+.5*cos(phi+.62)),9.)*.47;
    vec3 bulge=vec3(.86,.67,.41)*exp(-length(xy*vec2(.84,1.4))*10.);
    vec3 arms=mix(vec3(.24,.23,.26),vec3(.31,.36,.43),r)*arm*(.88-.5*r);
    c+=disk*(bulge+(arms+vec3(.039,.043,.054))*(1.-dust)*(.9+mottling))*(1.-smoothstep(.67,1.,r));
  }
  gl_FragColor=vec4(c,level);
}`
export function PassageSky({ web }: { web: boolean }) {
  const mat = useRef<ShaderMaterial>(null)
  useFrame(({ size }) => {
    if (mat.current) {
      const u = mat.current.uniforms,
        p = useJourney.getState().position
      u.level!.value = skyDarkness(p, web)
      u.ratio!.value = size.width / size.height
      u.travel!.value = p - 5
    }
  })
  return (
    <mesh frustumCulled={false} renderOrder={32}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        uniforms={{
          level: { value: 0 },
          ratio: { value: 1 },
          travel: { value: 0 },
        }}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}
