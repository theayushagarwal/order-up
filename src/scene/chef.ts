import { Group, Vector3 } from 'three'
import { makeFire, makeSteam } from './effects'
import { blink, makeChef, reach } from './person'
import { makePan, makePot, makeVegetables, PAN, PAN_HANDLE, POT } from './props'
import { ease } from './script'
import { STOPS } from './shapes'

const TOSS_EVERY = 2.6 // seconds

/** The chef and the stove. Cooks while at least one order is in progress. */
export function makeChefAct(steam: ReturnType<typeof makeSteam>) {
  const group = new Group()
  const chef = makeChef()
  chef.root.position.set(STOPS.stove, 0, -0.5)
  chef.root.scale.setScalar(1.06)
  const { pot, ladle } = makePot()
  const pan = makePan()
  const vegetables = makeVegetables()
  const fire = makeFire()
  group.add(chef.root, pot, ladle, pan, fire.mesh, ...vegetables)

  let heat = 0
  let burst = 0
  let clock = 0 // runs faster when the kitchen is under stress
  let nextPuff = 0
  const handle = new Vector3()
  const stir = new Vector3()

  const update = (dt: number, time: number, orders: number, late: boolean) => {
    const cooking = orders > 0
    clock += dt * (late ? 1.7 : 1)
    heat = ease(heat, cooking ? 1 : 0, 4, dt)
    burst = Math.max(0, burst - dt * 0.55)

    // The pan: a quick flick, then a rest. The vegetables fly while it flicks.
    const beat = (clock % TOSS_EVERY) / TOSS_EVERY
    const flick = cooking && beat < 0.36 ? Math.sin((beat / 0.36) * Math.PI) : 0
    pan.position.set(PAN.x, PAN.y + flick * 0.13 + burst * 0.05, PAN.z + flick * -0.05)
    pan.rotation.x = -flick * 0.42
    vegetables.forEach((piece, i) => {
      const up = cooking && beat < 0.5 ? Math.sin((beat / 0.5) * Math.PI) * (0.38 + (i % 3) * 0.13) : 0
      const turn = i * 2.4
      const r = 0.05 + (i % 3) * 0.045
      piece.position.set(pan.position.x + Math.cos(turn) * r, pan.position.y + 0.045 + up, pan.position.z + Math.sin(turn) * r)
      piece.rotation.set(up * 9 + i, i, up * 6)
    })

    // The pot: stirred with the ladle, and it shakes when an order is late.
    const round = clock * 2.6
    const stirring = cooking ? 1 : 0.15
    pot.rotation.z = late ? Math.sin(time * 38) * 0.018 : 0
    ladle.position.set(POT.x + Math.cos(round) * 0.09 * stirring, POT.y + 0.2, POT.z + Math.sin(round) * 0.07 * stirring)
    ladle.rotation.set(-0.42, 0, -0.42 + Math.cos(round) * 0.1 * stirring)

    // The chef: breathes, looks from pan to pot, leans back from a big flame.
    const breath = Math.sin(time * 1.8)
    chef.body.position.y = 0.78 + breath * 0.006 + flick * 0.02
    chef.body.rotation.x = 0.16 - burst * 0.3
    chef.body.rotation.y = Math.sin(clock * 0.7) * 0.08
    chef.head.rotation.x = 0.1 - flick * 0.32 - burst * 0.25
    chef.head.rotation.y = cooking ? Math.sin(clock * 0.7) * 0.35 : Math.sin(time * 0.5) * 0.55
    chef.head.rotation.z = Math.sin(clock * 1.4) * 0.04
    blink(chef, time + 1)
    handle.copy(PAN_HANDLE).applyEuler(pan.rotation).add(pan.position)
    reach(chef, chef.armR, handle)
    stir.set(0, 0.4, 0).applyEuler(ladle.rotation).add(ladle.position)
    reach(chef, chef.armL, stir)

    fire.update(time, heat * (late ? 1.25 : 1), burst * (2 - burst), pan.position)
    nextPuff -= dt
    if (heat > 0.5 && nextPuff < 0) {
      steam.puff(POT, 0.34)
      nextPuff = late ? 0.12 : 0.3
    }
  }

  return { group, update, flare: () => (burst = 1), flame: () => heat * 0.5 + burst }
}
