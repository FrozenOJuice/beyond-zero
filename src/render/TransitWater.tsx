import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { ShaderMaterial, type DataTexture } from 'three'
import { useJourney } from '../journey/store'
import { relativeDaylight } from '../discovery/oceanModels'
import { sampleJourney } from '../journey/model'
import { cloudNoise } from './cloudNoise'
import vertex from './shaders/landscape.vert?raw'

// A short ray integral through moving suspended sediment between camera stations.
const fragment = `
varying vec2 screen;
uniform float travel,time,aspect,solar,lamp;
uniform sampler2D densityMap;
void main(){
 float passage=pow(sin(3.141593*travel),2.);
 if(passage<.002) discard;
 vec3 ray=normalize(vec3((screen.x-.5)*aspect,screen.y-.48,1.));
 vec3 origin=vec3(travel*.46,-travel*2.6,travel*3.1);
 float scatter=0.;
 for(int j=0;j<4;j++){
   float range=.7+float(j)*1.42;
   vec3 p=origin+ray*range;
   float density=texture2D(densityMap,p.xy*.21+p.z*.11+vec2(time*.002,0.)).r;
   float beam=exp(-length(ray.xy-vec2(.29,-.11))*2.9);
   scatter+=density*(.15+.32*beam)*exp(-.22*range);
 }
 vec3 daylight=mix(vec3(.002,.015,.038),vec3(.008,.073,.14),screen.y)*solar;
 vec3 color=vec3(.0006,.0016,.0026)+daylight+lamp*scatter*vec3(.032,.043,.043);
 gl_FragColor=vec4(color,passage*(.60+.22*scatter));
 #include <colorspace_fragment>
}`
export function TransitWater() {
  const ref = useRef<ShaderMaterial>(null)
  const u = useMemo(
    () => ({
      travel: { value: 1 },
      time: { value: 0 },
      aspect: { value: 1 },
      solar: { value: 1 },
      lamp: { value: 0 },
      densityMap: { value: null as DataTexture | null },
    }),
    [],
  )
  useLayoutEffect(() => {
    if (ref.current) ref.current.uniforms = u
  }, [u])
  useEffect(() => {
    const t = cloudNoise()
    u.densityMap.value = t
    return () => t.dispose()
  }, [u])
  useFrame(({ size }, dt) => {
    const p = useJourney.getState().position
    const depth = -sampleJourney(p).elevationMeters
    u.travel.value = -p
    u.time.value += Math.min(dt, 0.1)
    u.aspect.value = size.width / size.height
    u.solar.value = Math.cbrt(relativeDaylight(depth))
    u.lamp.value = Math.min(1, Math.max(0, (depth - 3200) / 1300))
  })
  return (
    <mesh renderOrder={7} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={ref}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
      />
    </mesh>
  )
}
