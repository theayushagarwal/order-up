import { Group, Vector3 } from 'three'
import { Pile } from './pile'
import { ball, box, COLORS as C, pill, ring, spun, tube } from './shapes'

/**
 * A person is a few solid pieces joined like a puppet. Each joint is a Group,
 * and turning the Group swings everything that hangs from it.
 */
export type Person = {
  root: Group
  body: Group // from the hips up
  head: Group
  eyes: Group
  armL: Arm
  armR: Arm
  legL: Group
  legR: Group
}
export type Arm = { shoulder: Group; elbow: Group; hand: Group }

type Look = {
  skin: string
  top: string
  sleeve: string
  trousers: string
  build: number // 1 is slim, 1.25 is round
  dress: (body: Pile, head: Pile) => void
}

const SHOULDER = 0.52 // above the hips
const UPPER = 0.25
const FORE = 0.23

export function makePerson(look: Look): Person {
  const root = new Group()
  const body = new Group()
  const head = new Group()
  const eyes = new Group()
  root.add(body)
  body.position.y = 0.78
  body.add(head)
  head.position.y = 0.72

  const b = look.build
  const bodyPile = new Pile()
  bodyPile.add('matte', spun([[0, -0.06], [0.17, -0.05], [0.215, 0.06], [0.225, 0.2], [0.21, 0.36], [0.18, 0.5], [0.1, 0.585], [0, 0.6]]), look.top, [], [], [b, 1, 0.8 * b])
  bodyPile.add('matte', tube(0.065, 0.075, 0.14, 14), look.skin, [0, 0.61, 0])

  const headPile = new Pile()
  headPile.add('matte', ball(0.215, 28), look.skin, [0, 0.1, 0], [], [1, 1.02, 0.95])
  headPile.add('matte', ball(0.042, 12), look.skin, [0, 0.085, 0.215]) // nose
  for (const side of [-1, 1]) {
    headPile.add('matte', ball(0.05, 10), look.skin, [side * 0.212, 0.09, 0], [], [0.6, 1, 0.8]) // ears
    headPile.add('matte', ball(0.045, 10), '#d9745a', [side * 0.125, 0.045, 0.165], [0, side * 0.6, 0], [1, 0.7, 0.35]) // cheeks
  }
  look.dress(bodyPile, headPile)
  body.add(bodyPile.build())
  head.add(headPile.build())

  const eyePile = new Pile()
  for (const side of [-1, 1]) {
    eyePile.add('glossy', ball(0.026, 12), '#1d1416', [side * 0.078, 0, 0], [], [1, 1.25, 0.6])
    eyePile.add('glow', ball(0.008, 6), '#ffffff', [side * 0.078 + 0.009, 0.014, 0.014])
  }
  eyes.add(eyePile.build({ castShadow: false }))
  eyes.position.set(0, 0.125, 0.195)
  head.add(eyes)

  const arm = (side: number): Arm => {
    const shoulder = new Group()
    const elbow = new Group()
    const hand = new Group()
    shoulder.position.set(side * 0.2 * b, SHOULDER, 0)
    elbow.position.y = -UPPER
    hand.position.y = -FORE
    body.add(shoulder)
    shoulder.add(elbow, new Pile().add('matte', pill(0.062, UPPER - 0.04), look.sleeve, [0, -UPPER / 2, 0]).build())
    elbow.add(
      hand,
      new Pile()
        .add('matte', pill(0.055, FORE - 0.09), look.sleeve, [0, -FORE / 2 + 0.03, 0])
        .add('matte', ball(0.062, 14), look.skin, [0, -FORE, 0])
        .add('matte', pill(0.02, 0.03), look.skin, [side * -0.045, -FORE + 0.02, 0.03], [0.4, 0, side * 0.7])
        .build(),
    )
    return { shoulder, elbow, hand }
  }

  const leg = (side: number) => {
    const hip = new Group()
    hip.position.set(side * 0.1 * b, 0.76, 0)
    hip.add(
      new Pile()
        .add('matte', pill(0.082, 0.52), look.trousers, [0, -0.34, 0])
        .add('glossy', box(0.13, 0.1, 0.25, 0.05), C.dark, [0, -0.71, 0.045])
        .build(),
    )
    root.add(hip)
    return hip
  }

  return { root, body, head, eyes, armL: arm(-1), armR: arm(1), legL: leg(-1), legR: leg(1) }
}

export const makeChef = () =>
  makePerson({
    skin: C.skin,
    top: C.white,
    sleeve: C.white,
    trousers: '#4a4f63',
    build: 1.28,
    dress: (body, head) => {
      // Two rows of buttons, a red scarf and an apron.
      for (const side of [-1, 1]) for (let i = 0; i < 4; i++) body.add('glossy', ball(0.016, 8), C.ink, [side * 0.075, 0.2 + i * 0.09, 0.225 - Math.max(0, i - 1) * 0.022])
      body.add('matte', ring(0.105, 0.035), C.red, [0, 0.565, 0.01], [Math.PI / 2 + 0.12, 0, 0], [1.1, 1, 1])
      body.add('matte', ball(0.04, 10), C.red, [0.02, 0.535, 0.135])
      body.add('matte', spun([[0.23, -0.2], [0.235, 0.02], [0.232, 0.13]]), C.peach, [], [], [1.29, 1, 1.06])
      body.add('matte', ring(0.229, 0.014), C.peachDeep, [0, 0.13, 0], [Math.PI / 2], [1.29, 1.06, 1])
      // The tall hat.
      head.add('matte', tube(0.2, 0.195, 0.13, 26), C.white, [0, 0.29, -0.01])
      for (let i = 0; i < 7; i++) head.add('matte', ball(0.115, 14), C.white, [Math.sin(i * 0.9) * 0.13, 0.44, Math.cos(i * 0.9) * 0.13 - 0.01])
      head.add('matte', ball(0.17, 16), C.white, [0, 0.5, -0.01], [], [1.05, 0.75, 1.05])
      // Hair at the back, thick eyebrows and a proud moustache.
      head.add('matte', ball(0.205, 18), C.hair, [0, 0.12, -0.045], [], [1.04, 0.9, 0.95])
      for (const side of [-1, 1]) {
        head.add('matte', pill(0.014, 0.055), C.hair, [side * 0.082, 0.19, 0.196], [0, 0, Math.PI / 2 - side * 0.2])
        head.add('matte', pill(0.03, 0.075), C.hair, [side * 0.055, 0.035, 0.222], [0, side * 0.35, Math.PI / 2 + side * 0.35])
        head.add('matte', ball(0.02, 8), C.hair, [side * 0.118, 0.052, 0.19])
      }
      head.add('matte', pill(0.012, 0.035), '#7c2b2b', [0, -0.018, 0.2], [0, 0, Math.PI / 2])
    },
  })

export const makeWaiter = () =>
  makePerson({
    skin: C.skinLight,
    top: C.ink,
    sleeve: C.white,
    trousers: C.dark,
    build: 1,
    dress: (body, head) => {
      // White shirt front, bow tie, waistcoat buttons and a long apron.
      body.add('matte', ball(0.1, 16), C.white, [0, 0.43, 0.085], [], [0.72, 1.5, 0.95])
      for (const side of [-1, 1]) body.add('glossy', tube(0.012, 0.045, 0.07, 10), C.red, [side * 0.04, 0.575, 0.135], [0, 0, side * (Math.PI / 2)])
      body.add('glossy', ball(0.02, 10), C.red, [0, 0.575, 0.145])
      for (let i = 0; i < 3; i++) body.add('metal', ball(0.013, 8), C.brass, [0, 0.13 + i * 0.075, 0.182])
      body.add('matte', spun([[0.25, -0.34], [0.222, -0.02], [0.22, 0.07]]), C.cream, [], [], [1.03, 1, 0.9])
      // Neat hair with a wave at the front.
      head.add('matte', ball(0.222, 24), C.hair, [0, 0.145, -0.035], [], [1.02, 0.95, 0.95])
      for (let i = 0; i < 5; i++) head.add('matte', ball(0.075, 12), C.hair, [-0.13 + i * 0.062, 0.285 + Math.sin(i * 0.8) * 0.025, 0.1 - Math.abs(i - 2) * 0.012], [], [1.1, 0.8, 1])
      for (const side of [-1, 1]) head.add('matte', pill(0.011, 0.045), C.hair, [side * 0.08, 0.193, 0.198], [0, 0, Math.PI / 2 - side * 0.12])
      // A smile.
      head.add('matte', ring(0.055, 0.0085, Math.PI * 0.8), '#8e3a35', [0, 0.055, 0.2], [0.2, 0, Math.PI * 1.1])
    },
  })

/** Turns an arm: `forward` and `out` lift it from the shoulder, `bend` folds the elbow. */
export function poseArm(arm: Arm, forward: number, out: number, bend: number) {
  arm.shoulder.rotation.set(-forward, 0, out)
  arm.elbow.rotation.set(-bend, 0, 0)
}

const want = new Vector3()
const have = new Vector3()

/**
 * Puts a hand on a point in the kitchen. The upper arm, the forearm and the
 * line from shoulder to hand make a triangle with three known sides, so the
 * law of cosines gives the elbow. Then the whole arm turns towards the point.
 */
export function reach(person: Person, arm: Arm, point: Vector3) {
  person.body.updateWorldMatrix(true, false)
  want.copy(point)
  person.body.worldToLocal(want).sub(arm.shoulder.position)
  const far = Math.min(want.length(), UPPER + FORE - 0.002)
  const inside = Math.acos((UPPER ** 2 + FORE ** 2 - far ** 2) / (2 * UPPER * FORE))
  const bend = Math.PI - inside
  arm.elbow.rotation.set(-bend, 0, 0)
  have.set(0, -UPPER - FORE * Math.cos(bend), FORE * Math.sin(bend)).normalize()
  arm.shoulder.quaternion.setFromUnitVectors(have, want.normalize())
}

/** One step of a walk. `stride` counts steps, `size` goes from 0 (standing) to 1 (running). */
export function walk(person: Person, stride: number, size: number) {
  const swing = Math.sin(stride * Math.PI)
  person.legL.rotation.x = swing * 0.6 * size
  person.legR.rotation.x = -swing * 0.6 * size
  person.body.position.y = 0.78 + Math.abs(Math.cos(stride * Math.PI)) * 0.05 * size
  person.body.rotation.z = swing * 0.05 * size
  person.body.rotation.x = 0.14 * size
}

/** Eyes close for a moment every few seconds. */
export function blink(person: Person, time: number) {
  person.eyes.scale.y = time % 3.7 < 0.12 ? 0.1 : 1
}
