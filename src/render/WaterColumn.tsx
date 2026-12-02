import { useMemo, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { ShaderMaterial, Vector2 } from 'three'
import { useJourney } from '../journey/store'
import { opticalFrame } from './optics'
import { cameraDrift } from './camera'

const vertex = `
uniform float time,aspect,pixels,approach;
uniform vec2 eye;
attribute float seed;
varying float intensity;
varying float screenHeight;
void main(){
 vec3 p=position;
 float t=time*(.10+seed*.09);
 p.x+=.12*sin(t+.8*p.z)+.04*sin(1.9*t+seed*13.);
 p.y+=.11*cos(t*.64+p.x)+.04*sin(t*1.8+p.z);
 float range=p.z+.95*(1.-approach);
 vec2 projected=(p.xy-eye*vec2(3.2,2.1))/range;
 projected.x/=aspect;
 gl_Position=vec4(projected,0.,1.);
 screenHeight=projected.y*.5+.5;
 gl_PointSize=clamp((4.+seed*6.)*pixels/range,.9,5.);
 intensity=.13+.32*seed;
}`
const fragment = `
uniform float waterline;
varying float screenHeight,intensity;
void main(){
 vec2 d=gl_PointCoord-.5;
 float core=exp(-16.*dot(d,d));
 float alpha=core*intensity*smoothstep(0.,.10,waterline-screenHeight);
 if(alpha<.018)discard;
 gl_FragColor=vec4(.69,.85,.81,alpha);
}`
export function WaterColumn({ dense }: { dense: boolean }) {
  const ref = useRef<ShaderMaterial>(null)
  const count = dense ? 200 : 85
  const [coords, seeds] = useMemo(() => {
    let state = 901
    const random = () => {
      state = (state * 48271) % 2147483647
      return state / 2147483647
    }
    const xyz = new Float32Array(count * 3),
      s = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const z = 1.2 + random() * 6.7
      xyz[i * 3] = (random() - 0.5) * z * 5
      xyz[i * 3 + 1] = (random() - 0.5) * z * 2.8
      xyz[i * 3 + 2] = z
      s[i] = random()
    }
    return [xyz, s]
  }, [count])
  const u = useMemo(
    () => ({
      time: { value: 0 },
      aspect: { value: 1 },
      pixels: { value: 1 },
      approach: { value: 0 },
      eye: { value: new Vector2() },
      waterline: { value: 0 },
    }),
    [],
  )
  useLayoutEffect(() => {
    if (ref.current) ref.current.uniforms = u
  }, [u])
  useFrame(({ size, gl }, dt) => {
    const position = useJourney.getState().position
    const optics = opticalFrame(position)
    u.time.value += Math.min(dt, 0.1)
    const drift = cameraDrift(u.time.value, position)
    u.eye.value.set(drift.x, drift.y)
    u.approach.value = optics.reef
    u.waterline.value = optics.waterline
    u.aspect.value = size.width / size.height
    u.pixels.value = gl.getPixelRatio()
  })
  return (
    <points frustumCulled={false} renderOrder={3}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[coords, 3]} />
        <bufferAttribute attach="attributes-seed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={ref}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </points>
  )
}
