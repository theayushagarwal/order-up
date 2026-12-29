import { Group, Vector3 } from 'three'
import type { makeSteam } from './effects'
import { blink, makeWaiter, poseArm, reach, walk } from './person'
import { makeBell, makeCloche, makePlate, makeTicket, makeTray, MAX_PLATES, MAX_TICKETS, plateSlot, ticketSlot } from './props'
import { ease, Script, smooth } from './script'
import { STOPS } from './shapes'

const FRONT = 1.3 // the waiter walks in front of the counters
const HOMES = [
  [STOPS.door + 0.1, 0.35],
  [STOPS.rail - 1.12, FRONT],
  [STOPS.stove + 1.4, FRONT],
  [STOPS.pass - 1.25, FRONT],
]

/** The waiter, the tickets on the rail and the plates on the pass. */
export function makeWaiterAct(steam: ReturnType<typeof makeSteam>) {
  const group = new Group()
  const waiter = makeWaiter()
  waiter.root.position.set(STOPS.door, 0, -2.4) // behind the doors
  const tray = makeTray()
  const cloche = makeCloche()
  cloche.scale.setScalar(1.2)
  const inHand = makeTicket()
  inHand.visible = false
  const bell = makeBell()
  const bellHome = bell.position.clone()
  const tickets = Array.from({ length: MAX_TICKETS }, (_, i) => {
    const ticket = makeTicket()
    ticket.position.copy(ticketSlot(i))
    return Object.assign(ticket, { swing: 0, speed: 0 })
  })
  const plates = Array.from({ length: MAX_PLATES }, (_, i) => {
    const plate = makePlate(i)
    plate.position.copy(plateSlot(i))
    return plate
  })
  group.add(waiter.root, tray, cloche, inHand, bell, ...tickets, ...plates)

  const script = new Script()
  const goal = new Vector3(HOMES[0][0], 0, HOMES[0][1])
  const hand = new Vector3()
  const trayAt = new Vector3()
  const start = new Vector3()
  const under = new Vector3()
  let stride = 0
  let pace = 0
  let jump = 0
  let turnTo: number | null = null // where to look while standing
  let raise: Vector3 | null = null // where the free hand goes
  let wave = 1.6 // seconds of waving left
  let ringing = 0
  let shown = { todo: 0, served: 0 }
  let wanted = { todo: 0, served: 0 }
  let clocheAway = 0 // 1 when the cloche is up in the air
  let clocheOn: Vector3 | null = null // a plate on the pass that is still covered

  const arrived = () => Math.hypot(goal.x - waiter.root.position.x, goal.z - waiter.root.position.z) < 0.06
  const goTo = (x: number, z: number) => goal.set(x, 0, z)

  /** If the waiter is far away, come in from just outside the picture. */
  const comeFromTheLeft = (x: number) => {
    if (Math.abs(waiter.root.position.x - x) > 3.4) waiter.root.position.set(x - 3, 0, FRONT)
  }

  const hangTicket = () => {
    const slotOf = () => Math.min(wanted.todo, MAX_TICKETS) - 1
    script.add(
      {
        lasts: 0.01,
        end: () => {
          inHand.visible = true
          const x = ticketSlot(Math.max(slotOf(), 0)).x
          comeFromTheLeft(x)
          goTo(x - 0.1, FRONT)
        },
      },
      { until: arrived, play: () => (raise = hand.set(waiter.root.position.x + 0.34, 1.75, waiter.root.position.z + 0.1)) },
      { lasts: 0.22, play: (k) => ((turnTo = Math.PI * 0.8), (jump = -0.07 * Math.sin(k * Math.PI))), end: () => start.copy(inHand.position) },
      {
        lasts: 0.42,
        play: (k) => {
          const slot = ticketSlot(Math.max(slotOf(), 0))
          jump = Math.sin(k * Math.PI) * 0.4
          raise = hand.set(slot.x, 2.4, 0.5)
          inHand.position.lerpVectors(start, slot, smooth(k))
          inHand.position.y += Math.sin(k * Math.PI) * 0.35
          inHand.rotation.x = (1 - k) * -Math.PI * 2
        },
        end: () => {
          jump = 0
          inHand.visible = false
          inHand.rotation.x = 0
          shown.todo = wanted.todo
          tickets.forEach((t, i) => (t.speed += i === slotOf() ? 9 : 2.5))
        },
      },
      { lasts: 0.9, play: () => ((turnTo = 0), (raise = null), (wave = 0.4)), end: () => (turnTo = null) },
    )
  }

  const bringPlate = () => {
    const slotOf = () => Math.max(Math.min(wanted.served, MAX_PLATES) - 1, 0)
    const plate = () => plates[slotOf()]
    script.add(
      {
        lasts: 0.01,
        end: () => {
          const x = plateSlot(slotOf()).x
          comeFromTheLeft(x)
          goTo(x + 0.35, FRONT)
        },
      },
      { until: arrived, play: () => ((plate().visible = true), plate().position.copy(tray.position)) },
      {
        lasts: 0.55,
        play: (k) => {
          turnTo = Math.PI * 0.82
          const to = plateSlot(slotOf())
          plate().position.lerpVectors(trayAt, to, smooth(k))
          plate().position.y += Math.sin(k * Math.PI) * 0.22
          raise = hand.copy(plate().position)
          clocheOn = plate().position
        },
        end: () => {
          shown.served = wanted.served
          ringing = 1
          for (let i = 0; i < 9; i++) steam.puff(plate().position, 0.4)
        },
      },
      { lasts: 0.75, play: (k) => ((clocheAway = Math.sin(k * Math.PI)), (clocheOn = k < 0.5 ? plate().position : null), (turnTo = k < 0.4 ? Math.PI * 0.82 : 0)) },
      { lasts: 0.9, play: () => ((raise = null), (clocheAway = 0), (clocheOn = null), (wave = 0.4)), end: () => (turnTo = null) },
    )
  }

  const update = (dt: number, time: number, stop: number) => {
    script.update(dt)
    if (!script.busy) {
      goTo(HOMES[stop][0], HOMES[stop][1])
      shown = { ...wanted }
      raise = null
    }

    // Walk to the goal, a bit faster when it is far.
    const at = waiter.root.position
    const dx = goal.x - at.x
    const dz = goal.z - at.z
    const far = Math.hypot(dx, dz)
    pace = ease(pace, far > 0.05 ? Math.min(1.6 + far * 1.1, 6) : 0, 9, dt)
    const step = Math.min(far, pace * dt)
    if (far > 0.001) {
      at.x += (dx / far) * step
      at.z += (dz / far) * step
    }
    at.y = jump
    const size = Math.min(step / Math.max(dt, 0.001) / 2.2, 1)
    stride += step * 2.1
    walk(waiter, stride, size)
    const facing = far > 0.08 ? Math.atan2(dx, dz) : (turnTo ?? Math.sin(time * 0.6) * 0.12)
    waiter.root.rotation.y = ease(waiter.root.rotation.y, facing, 11, dt)
    waiter.body.position.y += Math.sin(time * 2.1) * 0.006
    waiter.head.rotation.set(Math.sin(time * 0.9) * 0.05, Math.sin(time * 0.75) * 0.22 * (1 - size), Math.sin(time * 1.3) * 0.05)
    blink(waiter, time)
    group.updateMatrixWorld()

    // The tray rides on one hand, the other one waves, carries or rests.
    trayAt.set(-0.36, 1.2 + Math.sin(stride * Math.PI * 2) * 0.012 * size, 0.24)
    waiter.root.localToWorld(trayAt)
    tray.position.copy(trayAt)
    tray.rotation.z = Math.sin(time * 1.7) * 0.03
    reach(waiter, waiter.armL, under.copy(trayAt).setY(trayAt.y - 0.05))
    cloche.position.copy(clocheOn ?? trayAt)
    cloche.position.y += 0.015 + clocheAway * 0.5
    cloche.rotation.z = clocheAway * 0.5

    wave = Math.max(0, wave - dt)
    if (raise) reach(waiter, waiter.armR, raise)
    else if (wave > 0 || (stop === 0 && time % 6 < 1.8 && size < 0.1)) poseArm(waiter.armR, 0.3, 2.45 + Math.sin(time * 11) * 0.22, 0.5)
    else poseArm(waiter.armR, Math.sin(stride * Math.PI) * 0.7 * size, 0.14, 0.25 + size * 0.7)
    if (inHand.visible && raise && jump <= 0) {
      waiter.armR.hand.getWorldPosition(inHand.position)
      inHand.position.y += 0.3
      inHand.position.z += 0.05
    }

    // Tickets hang like small pendulums. The waiter's walk stirs the air.
    tickets.forEach((ticket, i) => {
      ticket.visible = i < shown.todo
      const breeze = Math.sin(time * 1.4 + i * 0.9) * 0.25 + (Math.abs(at.x - ticket.position.x) < 0.4 ? pace * 0.5 : 0)
      ticket.speed += (-ticket.swing * 70 - ticket.speed * 3 + breeze * 6) * dt
      ticket.swing += ticket.speed * dt
      ticket.rotation.x = ticket.swing
    })
    plates.forEach((plate, i) => {
      if (i < shown.served) {
        plate.visible = true
        plate.position.copy(plateSlot(i))
      } else if (!script.busy) plate.visible = false
    })
    ringing = Math.max(0, ringing - dt * 1.1)
    bell.position.y = bellHome.y + Math.abs(Math.sin(time * 22)) * 0.05 * ringing
    bell.rotation.z = Math.sin(time * 34) * 0.22 * ringing
  }

  return {
    group,
    update,
    hangTicket,
    bringPlate,
    at: waiter.root.position,
    greet: () => (wave = 1.8),
    ring: () => (ringing = 1),
    shake: () => tickets.forEach((ticket, i) => (ticket.speed += 5 + (i % 3) * 2)),
    setCounts: (todo: number, served: number) => (wanted = { todo, served }),
  }
}
