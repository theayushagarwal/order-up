import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector3, type Group } from 'three'
import { useOrderStore } from '../../store/useOrderStore'
import { addCloche, addTicket, addTray, DISHES } from '../dishes'
import { AISLE_Z, STATION_X } from '../layout'
import { Model } from '../Model'
import { calm, Script, smooth } from '../motion'
import { signals } from '../signals'
import { BELL, MAX_PLATES, plateAt } from '../PassCounter'
import { MAX_TICKETS, RAIL, ticketX } from '../PrepStation'
import { useKitchenEvent } from '../useKitchenEvent'
import { WAITER } from './looks'
import { idle, Person, poseArm, reach, useRig, walk } from './Person'

// In the gap between the stove and the pass.
const HOME = new Vector3((STATION_X.progress + STATION_X.served) / 2, 0, 0.1)
const CLOSE = 0.7 // how near to a counter the waiter steps
const BACK = Math.PI * 0.9 // turned towards the counter

/** The waiter hangs new orders on the rail, and puts finished ones on the pass. */
export function Waiter() {
  const rig = useRig()
  const tray = useRef<Group>(null)
  const cloche = useRef<Group>(null)
  const ticket = useRef<Group>(null)
  const dish = useRef<Group>(null)
  const act = useRef(newAct())

  useKitchenEvent('new', () => hangTicket(act.current))
  useKitchenEvent('serve', () => serveDish(act.current))

  useFrame(({ clock }, delta) => {
    const dt = calm(delta)
    const time = clock.elapsedTime
    const me = act.current
    me.script.update(dt)
    if (!me.script.busy) rest(me)

    // Walk to the goal, faster when it is far away.
    const at = rig.root.position
    if (me.first) at.copy(HOME)
    me.first = false
    const next = nextPoint(at, me.goal, me.spare)
    const dx = next.x - at.x
    const dz = next.z - at.z
    const far = Math.hypot(dx, dz)
    me.pace = MathUtils.damp(me.pace, far > 0.03 ? Math.min(0.7 + far * 1.5, 4.2) : 0, 8, dt)
    const step = Math.min(far, me.pace * dt)
    if (far > 0.0001) at.set(at.x + (dx / far) * step, 0, at.z + (dz / far) * step)
    me.far = Math.hypot(me.goal.x - at.x, me.goal.z - at.z)
    const size = Math.min(step / dt / 2, 1)
    me.stride += step * 1.7
    walk(rig, me.stride, size)
    idle(rig, time + 1)
    const facing = far > 0.06 ? Math.atan2(dx, dz) : (me.face ?? 0.12 + Math.sin(time * 0.4) * 0.12)
    rig.root.rotation.y = turnTowards(rig.root.rotation.y, facing, dt)
    rig.head.rotation.set(0.05 + Math.sin(time * 0.7) * 0.03, me.face === null ? Math.sin(time * 0.5) * 0.25 : 0, 0)
    rig.root.updateWorldMatrix(true, true)

    // The tray rides on the left hand.
    me.trayAt.set(-0.3, 1.16 + Math.sin(me.stride * Math.PI * 2) * 0.008 * size, 0.24)
    rig.root.localToWorld(me.trayAt)
    tray.current?.position.copy(me.trayAt)
    reach(rig, rig.left, me.spare.copy(me.trayAt).setY(me.trayAt.y - 0.03))

    if (me.hand) reach(rig, rig.right, me.hand)
    else poseArm(rig.right, Math.sin(me.stride * Math.PI) * 0.45 * size, 0.1, 0.2 + size * 0.5)

    place(cloche, me.covered ?? me.trayAt, me.clocheUp * 0.3, true)
    place(dish, me.dishAt, 0, me.dishAt !== null)
    place(ticket, me.hand, 0.02, me.hasTicket)
  })

  const served = useOrderStore((state) => state.kitchen.columns.served.length)
  const newest = DISHES[Math.max(Math.min(served, MAX_PLATES) - 1, 0)]

  return (
    <>
      <Person rig={rig} look={WAITER} />
      <group ref={tray}>
        <Model build={addTray} />
      </group>
      <group ref={cloche}>
        <Model build={addCloche} />
      </group>
      <group ref={ticket} visible={false}>
        <Model build={addTicket} />
      </group>
      <group ref={dish} visible={false}>
        <Model build={newest} />
      </group>
    </>
  )
}

const newAct = () => ({
  script: new Script(),
  first: true,
  goal: HOME.clone(),
  far: 0, // metres left to the goal
  pace: 0,
  stride: 0,
  face: null as number | null, // where to look while standing
  hand: null as Vector3 | null, // where the right hand goes
  hasTicket: false,
  dishAt: null as Vector3 | null,
  covered: null as Vector3 | null, // the dish that is still under the cloche
  clocheUp: 0,
  trayAt: new Vector3(),
  spare: new Vector3(),
})
type Act = ReturnType<typeof newAct>

function rest(me: Act) {
  me.goal.copy(HOME)
  me.face = me.hand = me.dishAt = me.covered = null
  me.hasTicket = false
  me.clocheUp = 0
  signals.carryingDish.current = signals.carryingTicket.current = false
}

const arrived = (me: Act) => () => me.far < 0.03

/** Walks to the rail with the new ticket and hangs it at the end of the row. */
function hangTicket(me: Act) {
  if (me.script.full) return
  const { todo } = useOrderStore.getState().kitchen.columns
  const x = STATION_X.todo + ticketX(Math.min(todo.length, MAX_TICKETS) - 1)
  const slot = new Vector3(x, RAIL.y, RAIL.z + 0.03)
  signals.carryingTicket.current = true
  me.script.add(
    {
      lasts: 0.01,
      end: () => {
        me.goal.set(x - 0.05, 0, CLOSE)
        me.hasTicket = true
      },
    },
    { until: arrived(me), play: () => (me.hand = me.spare.clone().set(me.trayAt.x - 0.1, 1.25, me.trayAt.z + 0.2)) },
    { lasts: 0.55, play: (k) => ((me.face = BACK), (me.hand = new Vector3(x, 1.25, 0.5).lerp(slot, smooth(k)))) },
    { lasts: 0.35, play: () => (me.hasTicket = signals.carryingTicket.current = false) },
    { lasts: 0.5, play: () => (me.hand = null) },
  )
}

/** Puts the covered dish down, rings the bell and lifts the cloche. */
function serveDish(me: Act) {
  if (me.script.full) return
  const { served } = useOrderStore.getState().kitchen.columns
  const [px, py, pz] = plateAt(Math.min(served.length, MAX_PLATES) - 1)
  const spot = new Vector3(STATION_X.served + px, py, pz)
  const bell = new Vector3(STATION_X.served + BELL[0], BELL[1] + 0.1, BELL[2])
  signals.carryingDish.current = true
  me.script.add(
    { lasts: 0.01, end: () => me.goal.set(spot.x + 0.22, 0, CLOSE) },
    { until: arrived(me), play: () => (me.dishAt = me.covered = me.trayAt) },
    {
      lasts: 0.7,
      play: (k) => {
        me.face = BACK
        const at = me.trayAt.clone().lerp(spot, smooth(k))
        at.y += Math.sin(k * Math.PI) * 0.08
        me.dishAt = me.covered = at
        me.hand = at
      },
      end: () => {
        signals.carryingDish.current = false
        me.dishAt = null
        me.covered = spot
      },
    },
    { lasts: 0.6, play: (k) => ((me.clocheUp = smooth(k)), (me.hand = spot.clone().setY(spot.y + 0.14 + k * 0.3))), end: () => ((me.covered = null), (me.clocheUp = 0)) },
    { lasts: 0.01, end: () => me.goal.set(bell.x - 0.12, 0, CLOSE) },
    { until: arrived(me), play: () => (me.hand = null) },
    { lasts: 0.35, play: (k) => ((me.face = BACK), (me.hand = bell.clone().setY(bell.y + 0.16 * (1 - k)))), end: () => (signals.pulse.current = 1) },
    { lasts: 0.4, play: () => (me.hand = bell) },
    { lasts: 0.3, play: () => (me.hand = null) },
  )
}

function place(thing: RefObject<Group | null>, at: Vector3 | null, up: number, visible: boolean) {
  if (!thing.current) return
  thing.current.visible = visible && at !== null
  if (at) thing.current.position.set(at.x, at.y + up, at.z)
}

/** Steps out of the gap first, then walks along the aisle, so nobody walks through a counter. */
function nextPoint(at: Vector3, goal: Vector3, into: Vector3) {
  if (Math.abs(goal.x - at.x) < 0.04) return into.copy(goal)
  return at.z < AISLE_Z - 0.05 ? into.set(at.x, 0, AISLE_Z) : into.set(goal.x, 0, AISLE_Z)
}

/** Turns the short way round. */
function turnTowards(from: number, to: number, dt: number) {
  const gap = Math.atan2(Math.sin(to - from), Math.cos(to - from))
  return from + gap * (1 - Math.exp(-9 * dt))
}
