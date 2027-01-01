import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { useOrderStore } from '../store/useOrderStore'
import { addCounter } from './counter'
import { addBell, DISHES } from './dishes'
import { COUNTER_TOP as TOP, STATION_X } from './layout'
import { Model } from './Model'
import { calm } from './motion'
import type { Parts } from './parts'
import { PendantLamps } from './PendantLamps'
import { box, spun, tube } from './shapes'
import { StationTarget } from './StationTarget'
import { signals } from './signals'
import { useKitchenEvent } from './useKitchenEvent'

const LAMPS = [-0.78, 0, 0.78]
export const MAX_PLATES = 5
export const BELL: [number, number, number] = [0.98, TOP, 0.24]
export const plateAt = (i: number): [number, number, number] => [-0.96 + i * 0.37, TOP + 0.002, i % 2 ? -0.1 : 0.16]

/** Where finished orders wait under the lamps, with the bell that calls the waiter. */
export function PassCounter() {
  return (
    <group position={[STATION_X.served, 0, 0]}>
      <Model build={addPass} />
      <Plates />
      <Bell />
      <PendantLamps stage="served" places={LAMPS} height={1.86} pulse={signals.pulse} />
      <StationTarget stage="served" />
    </group>
  )
}

/** One dish for each served order, up to five. The newest waits for the waiter. */
function Plates() {
  const served = useOrderStore((state) => state.kitchen.columns.served.length)
  const count = Math.min(served, MAX_PLATES)
  const group = useRef<Group>(null)

  useFrame(() => {
    group.current?.children.forEach((plate, i) => {
      plate.visible = !(signals.carryingDish.current && i === count - 1)
    })
  })

  return (
    <group ref={group}>
      {DISHES.slice(0, count).map((build, i) => (
        <group key={i} position={plateAt(i)}>
          <Model build={build} />
        </group>
      ))}
    </group>
  )
}

function Bell() {
  const bell = useRef<Group>(null)
  // It rings as soon as an order is done, and once more when the waiter taps it.
  useKitchenEvent('serve', () => (signals.pulse.current = 1))
  useFrame(({ clock }, dt) => {
    const { pulse } = signals
    pulse.current = Math.max(0, pulse.current - calm(dt) * 0.55)
    bell.current?.rotation.set(0, 0, Math.sin(clock.elapsedTime * 46) * 0.09 * pulse.current)
  })
  return (
    <group ref={bell} position={BELL}>
      <Model build={addBell} />
    </group>
  )
}

function addPass(parts: Parts) {
  addCounter(parts, 'wood')
  // A stack of side plates and the cutlery jar
  for (let i = 0; i < 7; i++) parts.add('ceramic', spun([[0, 0], [0.055, 0], [0.085, 0.012], [0.086, 0.015], [0, 0.006]], 30), { at: [1.02, TOP + i * 0.008, -0.2], color: '#f2efe8' })
  parts.add('copper', spun([[0, 0], [0.042, 0], [0.045, 0.11], [0.042, 0.11], [0.038, 0.01], [0, 0.008]], 28), { at: [0.8, TOP, -0.24], color: '#cf8452' })
  for (let i = 0; i < 6; i++) {
    const turn = i * 1.05
    parts.add('steel', tube(0.0035, 0.0035, 0.2, 8), { at: [0.8 + Math.cos(turn) * 0.022, TOP + 0.11, -0.24 + Math.sin(turn) * 0.022], turn: [Math.sin(turn) * 0.16, 0, -Math.cos(turn) * 0.16] })
  }
  // A brass foot rail, and folded napkins
  parts.add('brass', tube(0.016, 0.016, 2.3, 16), { at: [0, 0.17, 0.5], turn: [0, 0, Math.PI / 2], color: '#dcb577' })
  for (const x of [-1, 0, 1]) parts.add('brass', tube(0.01, 0.01, 0.14, 10), { at: [x, 0.17, 0.43], turn: [Math.PI / 2, 0, 0], color: '#dcb577' })
  for (let i = 0; i < 4; i++) parts.add('cloth', box(0.13, 0.008, 0.13, 0.003), { at: [0.74, TOP + 0.005 + i * 0.0085, 0.24], turn: [0, 0.12 * i, 0], color: i % 2 ? '#1f4a3e' : '#f1ede4' })
}
