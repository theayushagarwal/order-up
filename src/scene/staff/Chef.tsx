import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector3, type Group } from 'three'
import { useOrderStore } from '../../store/useOrderStore'
import { STAFF_Z } from '../layout'
import { calm } from '../motion'
import { useKitchenEvent } from '../useKitchenEvent'
import { CHEF } from './looks'
import { idle, Person, reach, useRig } from './Person'

const TOSS_EVERY = 3.4 // seconds
export const PAN_HANDLE = new Vector3(-0.1, 0.06, -0.36) // from the pan's middle

/** The chef cooks while at least one order is in progress. `pan` and `spoon` move with the hands. */
export function Chef({ pan, spoon }: { pan: React.RefObject<Group | null>; spoon: React.RefObject<Group | null> }) {
  const rig = useRig()
  const clock = useRef(0)
  const busy = useRef(0) // 0 is resting, 1 is cooking
  const effort = useRef(0) // jumps to 1 when an order starts
  const hand = useRef(new Vector3())

  useKitchenEvent('start', () => {
    effort.current = 1
    clock.current = 0
  })

  useFrame((state, delta) => {
    const dt = calm(delta)
    const time = state.clock.elapsedTime
    const cooking = useOrderStore.getState().kitchen.columns.progress.length > 0
    clock.current += dt
    busy.current = MathUtils.damp(busy.current, cooking ? 1 : 0, 3, dt)
    effort.current = Math.max(0, effort.current - dt * 0.4)

    // A quick flick of the pan, then a rest. A new order makes it a bigger one.
    const beat = (clock.current % TOSS_EVERY) / 0.85
    const flick = beat < 1 ? Math.sin(beat * Math.PI) * busy.current * (0.7 + effort.current * 0.5) : 0
    const swirl = clock.current * 2.1

    idle(rig, time)
    rig.body.rotation.set(0.13 - effort.current * 0.05, Math.sin(time * 0.45) * 0.09, 0)
    rig.head.rotation.set(0.24 * busy.current - flick * 0.16, Math.sin(time * 0.45) * 0.3 + 0.06, Math.sin(time * 0.8) * 0.03)

    if (pan.current) {
      pan.current.position.y = pan.current.userData.restY + flick * 0.09
      pan.current.position.z = pan.current.userData.restZ + Math.sin(swirl * 2) * 0.008 * busy.current - flick * 0.04
      pan.current.rotation.x = -flick * 0.34
      pan.current.updateWorldMatrix(true, false)
      reach(rig, rig.right, pan.current.localToWorld(hand.current.copy(PAN_HANDLE)))
    }
    if (spoon.current) {
      const round = 0.055 * busy.current
      spoon.current.position.x = spoon.current.userData.restX + Math.cos(swirl) * round
      spoon.current.position.z = spoon.current.userData.restZ + Math.sin(swirl) * round
      spoon.current.updateWorldMatrix(true, false)
      reach(rig, rig.left, spoon.current.localToWorld(hand.current.set(0, 0.3, 0)))
    }
  })

  return (
    <group position={[0, 0, STAFF_Z + 0.06]}>
      <Person rig={rig} look={CHEF} />
    </group>
  )
}
