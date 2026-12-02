import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor, PerspectiveCamera } from '@react-three/drei'
import { EffectComposer, Vignette } from '@react-three/postprocessing'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Color, ShaderMaterial } from 'three'
import { useJourney } from '../journey/store'
import { sampleJourney } from '../journey/model'

const vertex = `
uniform float uTime;
uniform float uDpr;
void main(){
  vec3 p=position;
  p.x+=0.12*sin(uTime*0.12+p.y);
  p.y+=0.09*sin(uTime*0.16+p.z);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(9.0/-mv.z,1.0,2.4)*uDpr;
}`
const fragment = `
uniform vec3 uLight;
uniform float uDensity;
void main(){
  float glow=1.-smoothstep(.03,.5,length(gl_PointCoord-.5));
  gl_FragColor=vec4(uLight,glow*uDensity);
}`

function SceneRig({
  quality,
  onUnavailable,
}: {
  quality: boolean
  onUnavailable: () => void
}) {
  const shader = useRef<ShaderMaterial>(null)
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const canvas = gl.domElement
    const lost = (event: Event) => {
      event.preventDefault()
      onUnavailable()
    }
    canvas.addEventListener('webglcontextlost', lost)
    return () => canvas.removeEventListener('webglcontextlost', lost)
  }, [gl, onUnavailable])
  const points = useMemo(() => {
    let seed = 27
    const random = () => {
      seed = (seed * 48271) % 2147483647
      return seed / 2147483647
    }
    return Float32Array.from({ length: (quality ? 160 : 64) * 3 }, (_, i) =>
      i % 3 === 2 ? -random() * 10 : (random() - 0.5) * 20,
    )
  }, [quality])
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDpr: { value: 1 },
      uLight: { value: new Color() },
      uDensity: { value: 0.1 },
    }),
    [],
  )
  useFrame(({ camera, clock }) => {
    const { lower, upper, blend } = sampleJourney(
      useJourney.getState().position,
    )
    camera.position.y = lower.cameraY + (upper.cameraY - lower.cameraY) * blend
    const u = shader.current?.uniforms
    if (!u) return
    uniforms.uTime.value = clock.elapsedTime
    uniforms.uDpr.value = gl.getPixelRatio()
    const light = uniforms.uLight.value
    light.setRGB(...lower.light)
    light.r += (upper.light[0] - light.r) * blend
    light.g += (upper.light[1] - light.g) * blend
    light.b += (upper.light[2] - light.b) * blend
    uniforms.uDensity.value =
      0.075 + 0.24 * Math.min(1, Math.max(0, -useJourney.getState().position))
  })
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 6]} fov={50} />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <shaderMaterial
          ref={shader}
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </points>
      {quality && (
        <EffectComposer multisampling={0}>
          <Vignette darkness={0.06} offset={0.18} />
        </EffectComposer>
      )}
    </>
  )
}
export default function Scene({
  onUnavailable,
}: {
  onUnavailable: () => void
}) {
  const [high, setHigh] = useState(
    () => window.devicePixelRatio < 2 && window.innerWidth > 850,
  )
  return (
    <Canvas
      className="webgl"
      dpr={high ? [1, 1.5] : 1}
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
      fallback={null}
    >
      <PerformanceMonitor
        bounds={() => [26, 48]}
        iterations={3}
        onDecline={() => (high ? setHigh(false) : onUnavailable())}
        onFallback={onUnavailable}
      />
      <SceneRig quality={high} onUnavailable={onUnavailable} />
    </Canvas>
  )
}
