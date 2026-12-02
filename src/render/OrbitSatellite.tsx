import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { useJourney } from '../journey/store'
// One survey spacecraft on a separate optical plane from the illustrated ISS.
export function OrbitSatellite() {
  const bus = useRef<Group>(null),
    elapsed = useRef(0)
  useFrame(({ viewport }, dt) => {
    const craft = bus.current
    if (!craft) return
    const offset = useJourney.getState().position - 3
    elapsed.current += Math.min(0.1, dt)
    craft.visible = Math.abs(offset) < 0.45
    const scale = Math.max(0, 1 - (Math.abs(offset) / 0.45) ** 2)
    craft.scale.setScalar(viewport.height * 0.04 * scale)
    craft.position.set(
      viewport.width *
        (0.03 + 0.07 * Math.sin(elapsed.current * 0.042) - 0.72 * offset),
      viewport.height * (0.2 + 0.31 * offset),
      0.1,
    )
    craft.rotation.set(
      0.36,
      -0.23 + Math.sin(elapsed.current * 0.09) * 0.14,
      0.18,
    )
  })
  return (
    <group ref={bus}>
      <mesh renderOrder={34}>
        <boxGeometry args={[0.24, 0.28, 0.26]} />
        <meshBasicMaterial color="#c4b79b" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.44, 0, 0]}>
          <mesh renderOrder={34}>
            <boxGeometry args={[0.65, 0.025, 0.03]} />
            <meshBasicMaterial color="#c7bea9" />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              renderOrder={35}
              position={[(i - 1) * 0.17, 0, 0.025]}
            >
              <boxGeometry args={[0.16, 0.25, 0.025]} />
              <meshBasicMaterial color={i === 1 ? '#55687d' : '#43576f'} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
