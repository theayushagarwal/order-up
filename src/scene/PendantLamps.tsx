import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, MathUtils, MeshBasicMaterial, MeshStandardMaterial, type Group } from 'three'
import { useViewStore } from '../store/useViewStore'
import type { Stage } from '../store/types'
import { COUNTER_TOP } from './layout'
import { useMaterials } from './materials'
import { Model } from './Model'
import type { Parts } from './parts'
import { ring, spun, tube } from './shapes'
import { useDisposable } from './useDisposable'

const addShade = (parts: Parts) =>
  parts
    .add('iron', tube(0.006, 0.006, 1.6, 8), { at: [0, 1, 0], color: '#191613' })
    .add('copper', spun([[0.165, 0], [0.16, 0.035], [0.12, 0.105], [0.06, 0.15], [0.032, 0.165], [0.03, 0.21], [0, 0.215]], 36), { color: '#cf8452' })
    .add('copper', spun([[0.155, 0.002], [0.15, 0.03], [0.11, 0.095], [0.03, 0.14]], 36), { color: '#ffe0b0' })
    .add('brass', ring(0.163, 0.005), { turn: [Math.PI / 2, 0, 0], color: '#e0b878' })

/**
 * Lamps over a counter. They give no real light, which would be slow. The bulb
 * glows, a soft halo sits around it, and a warm spot lies on the worktop below.
 * `pulse` makes them flare up, from 0 to 1.
 */
export function PendantLamps({ stage, places, height = 1.98, pulse }: { stage: Stage; places: number[]; height?: number; pulse?: React.RefObject<number> }) {
  const { spot } = useMaterials()
  const power = useRef(0.6)
  const halos = useRef<Group>(null)
  const bulb = useDisposable(() => new MeshStandardMaterial({ color: '#fff1d6', emissive: '#ffb65c', emissiveIntensity: 2 }))
  const halo = useDisposable(() => glowOf(spot, '#ffae57'))
  const pool = useDisposable(() => glowOf(spot, '#ffb469'))
  const pools = useMemo(() => places.map((x) => [x, COUNTER_TOP + 0.003, 0] as const), [places])

  useFrame((_, dt) => {
    const { focus, glance } = useViewStore.getState()
    const isLit = (glance ?? focus) === stage
    power.current = MathUtils.damp(power.current, isLit ? 1 : 0.6, 4, dt)
    const now = power.current + (pulse?.current ?? 0) * 1.6
    bulb.emissiveIntensity = 1.4 + now * 1.6
    halo.opacity = 0.3 * now
    pool.opacity = 0.34 * now
    halos.current?.children.forEach((child) => child.scale.setScalar(0.5 + (pulse?.current ?? 0) * 0.45))
  })

  return (
    <>
      {places.map((x) => (
        <group key={x} position={[x, height, 0]}>
          <Model build={addShade} />
          <mesh material={bulb} position={[0, 0.03, 0]}>
            <sphereGeometry args={[0.055, 18, 14]} />
          </mesh>
        </group>
      ))}
      <group ref={halos}>
        {places.map((x) => (
          <mesh key={x} material={halo} position={[x, height + 0.01, 0.17]} renderOrder={2}>
            <planeGeometry />
          </mesh>
        ))}
      </group>
      {pools.map((at) => (
        <mesh key={at[0]} material={pool} position={at} rotation-x={-Math.PI / 2} renderOrder={1}>
          <planeGeometry args={[1.15, 0.8]} />
        </mesh>
      ))}
    </>
  )
}

/** A light spot that only adds light to what is behind it. */
const glowOf = (spot: MeshBasicMaterial['map'], color: string) =>
  new MeshBasicMaterial({ map: spot, color, transparent: true, blending: AdditiveBlending, depthWrite: false })
