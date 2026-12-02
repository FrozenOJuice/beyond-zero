import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  ShaderMaterial,
} from 'three'
import { useJourney } from '../journey/store'
import {
  makeStructure,
  structureWeight,
  type Structure,
} from './galaxyDistribution'
const vertex = `
attribute float diameter;
varying vec3 tint;
uniform float ratio,dpr,angle,zoom,level;
void main(){
  tint=color;
  vec3 p=position;
  p.xz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p.xz;
  float perspective=2.7/(2.7-.47*p.z);
  gl_Position=vec4(p.x*zoom*perspective/ratio+.12,p.y*zoom*perspective,0.,1.);
  gl_PointSize=clamp(diameter*dpr*perspective,1.,6.);
}`
const fragment = `
varying vec3 tint;
uniform float level;
void main(){
  float r=length(gl_PointCoord-.5)*2.;
  if(r>=1.) discard;
  gl_FragColor=vec4(tint,level*(1.-r*r)*.63);
}`
export function SkyStructure({
  kind,
  web,
  dense,
}: {
  kind: Structure
  web: boolean
  dense: boolean
}) {
  const mat = useRef<ShaderMaterial>(null),
    t = useRef(0)
  const geometry = useMemo(() => {
    const data = makeStructure(kind, dense),
      g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(data.positions, 3))
    g.setAttribute('color', new Float32BufferAttribute(data.colors, 3))
    g.setAttribute('diameter', new Float32BufferAttribute(data.diameters, 1))
    return g
  }, [kind, dense])
  const u = useMemo(
    () => ({
      ratio: { value: 1 },
      dpr: { value: 1 },
      angle: { value: 0 },
      zoom: { value: 1 },
      level: { value: 0 },
    }),
    [],
  )
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame(({ size, gl }, dt) => {
    if (!mat.current) return
    const v = mat.current.uniforms,
      p = useJourney.getState().position,
      local = p - (kind === 'disk' ? 6.22 : kind === 'cluster' ? 6.58 : 6.9)
    t.current += Math.min(dt, 0.1)
    v.ratio!.value = size.width / size.height
    v.dpr!.value =
      gl.getPixelRatio() * Math.min(1.5, Math.max(0.9, size.height / 650))
    v.angle!.value = local * 0.46 + 0.04 * Math.sin(t.current * 0.07)
    v.zoom!.value =
      (kind === 'disk' ? 1.65 : 1.17) *
      Math.exp(-local * (kind === 'disk' ? 3.2 : 1.9)) *
      Math.min(1.04, Math.max(0.58, size.width / size.height))
    v.level!.value = structureWeight(kind, p, web)
  })
  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={42}>
      <shaderMaterial
        ref={mat}
        uniforms={u}
        vertexColors
        transparent
        depthTest={false}
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </points>
  )
}
