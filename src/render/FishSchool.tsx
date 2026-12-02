import { useEffect, useMemo, useState, useRef, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  ShaderMaterial,
  type Texture,
} from 'three'
import { useJourney } from '../journey/store'
import { opticalFrame } from './optics'

const swimVertex = `
attribute vec4 school;
uniform float time, aspect, approach;
varying vec2 fin;
varying float distanceTint;
void main(){
 fin=uv;
 float group=step(.65,school.z);
 float lead=time*(.095+.015*group)+group*3.2;
 float cycle=lead+.32*school.x+.15*sin(lead*.73+school.w);
 vec2 center=vec2(.58+.18*sin(cycle),.58+.045*sin(cycle*.8+group));
 center+=vec2(school.x*.22,school.y*.092+school.x*.026);
 center.y+=.0075*sin(time*.58+school.w)+.008*sin(cycle*2.1+school.y);
 center+=(1.-approach)*vec2(.08,-.09)*(school.z+.3);
 center.x+=sin(time*.17+school.y)*.006*(1.+school.z);
 float turn=cos(cycle);
 float breadth=(.011+.013*school.z)*(.79+.21*approach);
 float side=turn<0.?-1.:1.;
 float beat=sin(time*(5.5+school.z)+school.w);
 vec2 fish=vec2(position.x*breadth*side*mix(.28,1.,abs(turn)),position.y*breadth*.46*1.777);
 fish.y+=beat*.0021*pow(1.-uv.x,2.);
 vec2 crop=vec2(min(1.,aspect/1.777),min(1.,1.777/aspect));
 vec2 point=(center+fish-(1.-crop)*vec2(.66,.5))/crop;
 distanceTint=school.z;
 gl_Position=vec4(point*2.-1.,0.,1.);
}`
const swimFragment = `
uniform sampler2D skin;
uniform float visibility;
varying vec2 fin;
varying float distanceTint;
void main(){
 vec4 texel=texture2D(skin,fin);
 float alpha=texel.a*visibility*(.48+.4*distanceTint);
 if(alpha<.012)discard;
 vec3 color=mix(vec3(.018,.17,.21),texel.rgb*vec3(.35,.68,.73),.40+.36*distanceTint);
 gl_FragColor=vec4(color,alpha);
 #include <colorspace_fragment>
}`
export function FishSchool({ dense }: { dense: boolean }) {
  const [skin, setSkin] = useState<Texture | null>(null)
  useEffect(() => {
    let alive = true
    const texture = new TextureLoader().load(
      '/media/chromis.webp',
      (loaded) => {
        if (alive) setSkin(loaded)
      },
    )
    texture.colorSpace = SRGBColorSpace
    return () => {
      alive = false
      texture.dispose()
    }
  }, [])
  const geometry = useMemo(() => {
    const base = new PlaneGeometry(1, 1, 8, 2)
    const g = new InstancedBufferGeometry()
    g.index = base.index
    g.setAttribute('position', base.attributes.position!)
    g.setAttribute('uv', base.attributes.uv!)
    let seed = 103
    const random = () => {
      seed = (seed * 48271) % 2147483647
      return seed / 2147483647
    }
    const members = Array.from({ length: 32 }, () => [
      random() - 0.5,
      random() - 0.5,
      random(),
      random() * 6.28,
    ]).flat()
    g.setAttribute(
      'school',
      new InstancedBufferAttribute(new Float32Array(members), 4),
    )
    return g
  }, [])
  const uniforms = useMemo(
    () => ({
      skin: { value: skin },
      time: { value: 0 },
      aspect: { value: 1 },
      approach: { value: 0 },
      visibility: { value: 0 },
    }),
    [skin],
  )
  const material = useRef<ShaderMaterial>(null)
  useLayoutEffect(() => {
    if (material.current) material.current.uniforms = uniforms
  }, [uniforms])
  useFrame(({ size }, dt) => {
    geometry.instanceCount = dense ? 32 : 16
    uniforms.time.value += Math.min(dt, 0.1)
    uniforms.aspect.value = size.width / size.height
    uniforms.visibility.value = opticalFrame(
      useJourney.getState().position,
    ).reef
    uniforms.approach.value = uniforms.visibility.value
    uniforms.visibility.value *= Math.min(
      1,
      Math.max(0, (useJourney.getState().position + 1.65) / 0.65),
    )
  })
  useEffect(() => () => geometry.dispose(), [geometry])
  if (!skin) return null
  return (
    <mesh geometry={geometry} frustumCulled={false} renderOrder={2}>
      <shaderMaterial
        side={DoubleSide}
        ref={material}
        vertexShader={swimVertex}
        fragmentShader={swimFragment}
        transparent
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
      />
    </mesh>
  )
}
