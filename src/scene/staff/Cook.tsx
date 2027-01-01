import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3, type Group } from 'three'
import { useOrderStore } from '../../store/useOrderStore'
import { Model } from '../Model'
import { COUNTER_TOP, STAFF_Z } from '../layout'
import { calm } from '../motion'
import type { Parts } from '../parts'
import { box } from '../shapes'
import { COOK } from './looks'
import { idle, Person, reach, useRig } from './Person'

const COOK_X = -0.48
const BOARD = new Vector3(COOK_X + 0.03, COUNTER_TOP + 0.045, -0.2)

const addKnife = (parts: Parts) =>
  parts
    .add('steel', box(0.19, 0.042, 0.004), { at: [0.11, 0, 0], color: '#f0f4f4' })
    .add('matte', box(0.11, 0.024, 0.018, 0.006), { at: [-0.04, 0.008, 0], color: '#2b1d16' })

/** The cook at the prep counter chops while orders are waiting. */
export function Cook() {
  const rig = useRig()
  const knife = useRef<Group>(null)
  const hand = useRef(new Vector3())
  const clock = useRef(0)

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime
    const waiting = useOrderStore.getState().kitchen.columns.todo.length > 0
    clock.current += calm(delta)
    // Chops in short runs, with a pause to look up.
    const pause = clock.current % 7 > 5.2 || !waiting
    const chop = pause ? 0 : Math.abs(Math.sin(clock.current * 9))
    const along = pause ? 0 : ((clock.current % 7) / 5.2) * 0.14

    idle(rig, time + 2)
    rig.body.rotation.set(0.17, 0.05, 0)
    rig.head.rotation.x += ((pause ? 0.02 : 0.36) - rig.head.rotation.x) * 0.08
    rig.head.rotation.y += ((pause ? 0.35 : 0.06) - rig.head.rotation.y) * 0.05

    if (knife.current?.parent) {
      knife.current.position.set(BOARD.x + 0.13 - along, BOARD.y + 0.01 + chop * 0.045, BOARD.z + 0.02)
      knife.current.rotation.set(0, 1.25, chop * 0.16)
      knife.current.updateWorldMatrix(true, false)
      reach(rig, rig.right, knife.current.localToWorld(hand.current.set(-0.05, 0.02, 0)))
      hand.current.set(BOARD.x - 0.08 - along * 0.5, BOARD.y + 0.05, BOARD.z + 0.02)
      reach(rig, rig.left, knife.current.parent.localToWorld(hand.current))
    }
  })

  return (
    <>
      <group position={[COOK_X, 0, STAFF_Z + 0.06]}>
        <Person rig={rig} look={COOK} />
      </group>
      <group ref={knife}>
        <Model build={addKnife} />
      </group>
    </>
  )
}
