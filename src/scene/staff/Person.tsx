import { useMemo, type ReactNode } from 'react'
import { Group, Vector3 } from 'three'
import { Model } from '../Model'
import type { Parts } from '../parts'
import { ball, box, pill, ring, spun, tube } from '../shapes'

/**
 * A person is a few solid pieces joined like a puppet. Each joint is a Group,
 * and turning the Group swings everything that hangs from it.
 */
export type Arm = { shoulder: Group; elbow: Group; hand: Group }
export type Rig = { root: Group; body: Group; head: Group; eyes: Group; left: Arm; right: Arm; legL: Group; legR: Group }

export type Look = {
  skin: string
  body: (parts: Parts) => void // everything worn from the hips up
  head: (parts: Parts) => void // hair, hat, beard
  sleeve: (parts: Parts) => void // the upper arm
  cuff: (parts: Parts) => void // the lower arm
  leg: (parts: Parts) => void
}

// Real proportions, in metres, for someone 1.75 tall.
const HIPS = 0.92
const SHOULDER_UP = 0.48
const SHOULDER_OUT = 0.185
const UPPER_ARM = 0.27
const FOREARM = 0.25
export const ARM = { upper: UPPER_ARM, fore: FOREARM, hips: HIPS }

const makeArm = (): Arm => ({ shoulder: new Group(), elbow: new Group(), hand: new Group() })

/** The joints of one person. They exist before the first drawing, so animations can use them at once. */
export const useRig = (): Rig =>
  useMemo(
    () => ({ root: new Group(), body: new Group(), head: new Group(), eyes: new Group(), left: makeArm(), right: makeArm(), legL: new Group(), legR: new Group() }),
    [],
  )

function Joint({ group, at, children }: { group: Group; at: [number, number, number]; children?: ReactNode }) {
  return (
    <primitive object={group} position={at}>
      {children}
    </primitive>
  )
}

export function Person({ rig, look }: { rig: Rig; look: Look }) {
  const face = useMemo(() => (parts: Parts) => addFace(parts, look.skin), [look])
  const hand = useMemo(() => (parts: Parts) => addHand(parts, look.skin), [look])

  const arm = (joints: Arm, side: number) => (
    <Joint group={joints.shoulder} at={[side * SHOULDER_OUT, SHOULDER_UP, 0]}>
      <Model build={look.sleeve} />
      <Joint group={joints.elbow} at={[0, -UPPER_ARM, 0]}>
        <Model build={look.cuff} />
        <Joint group={joints.hand} at={[0, -FOREARM, 0]}>
          <Model build={hand} />
        </Joint>
      </Joint>
    </Joint>
  )

  return (
    <primitive object={rig.root}>
      <Joint group={rig.body} at={[0, HIPS, 0]}>
        <Model build={look.body} />
        <Joint group={rig.head} at={[0, 0.6, 0.005]}>
          <Model build={face} />
          <Model build={look.head} />
          <Joint group={rig.eyes} at={[0, 0.125, 0.091]}>
            <Model build={addEyes} castShadow={false} />
          </Joint>
        </Joint>
        {arm(rig.left, -1)}
        {arm(rig.right, 1)}
      </Joint>
      <Joint group={rig.legL} at={[-0.088, HIPS, 0]}>
        <Model build={look.leg} />
      </Joint>
      <Joint group={rig.legR} at={[0.088, HIPS, 0]}>
        <Model build={look.leg} />
      </Joint>
    </primitive>
  )
}

function addFace(parts: Parts, skin: string) {
  parts
    .add('skin', tube(0.05, 0.056, 0.12, 16), { at: [0, 0.0, -0.008], color: skin })
    // Skull, jaw and chin overlap into one soft head.
    .add('skin', ball(0.1, 28), { at: [0, 0.14, -0.004], size: [0.9, 1.1, 1.02], color: skin })
    .add('skin', ball(0.078, 24), { at: [0, 0.078, 0.02], size: [0.9, 0.85, 0.95], color: skin })
    .add('skin', ball(0.03, 14), { at: [0, 0.034, 0.066], size: [1.05, 0.7, 0.75], color: skin })
    // Nose
    .add('skin', pill(0.0105, 0.032, 10), { at: [0, 0.11, 0.1], turn: [-0.28, 0, 0], color: skin })
    .add('skin', ball(0.0155, 12), { at: [0, 0.092, 0.108], size: [1.15, 0.8, 0.9], color: skin })
    // Mouth
    // A small smile: the lower part of a ring
    .add('skin', ring(0.03, 0.0042, Math.PI * 0.5), { at: [0, 0.086, 0.088], turn: [0.25, 0, Math.PI * 1.25], color: '#9a4f40' })
  for (const side of [-1, 1]) {
    parts.add('skin', ball(0.024, 12), { at: [side * 0.09, 0.112, -0.006], size: [0.45, 1.15, 0.8], color: skin })
  }
}

function addEyes(parts: Parts) {
  for (const side of [-1, 1]) {
    parts
      .add('skin', ball(0.0135, 12), { at: [side * 0.033, 0, -0.005], size: [1.15, 0.72, 0.6], color: '#efe9e0' })
      .add('skin', ball(0.0078, 10), { at: [side * 0.033, 0, 0.0005], size: [1, 1, 0.55], color: '#20140f' })
  }
}

function addHand(parts: Parts, skin: string) {
  parts
    .add('skin', box(0.062, 0.085, 0.032, 0.014), { at: [0, -0.035, 0], color: skin })
    .add('skin', box(0.056, 0.06, 0.026, 0.012), { at: [0, -0.085, 0.012], turn: [-0.5, 0, 0], color: skin })
    .add('skin', pill(0.011, 0.038, 8), { at: [0.03, -0.035, 0.02], turn: [-0.5, 0, 0.45], color: skin })
}

const want = new Vector3()
const have = new Vector3()

/**
 * Puts a hand on a point in the kitchen. The upper arm, the forearm and the
 * line from shoulder to hand make a triangle with three known sides, so the
 * law of cosines gives the elbow. Then the whole arm turns towards the point.
 */
export function reach(rig: Rig, arm: Arm, point: Vector3) {
  rig.body.updateWorldMatrix(true, false)
  want.copy(point)
  rig.body.worldToLocal(want).sub(arm.shoulder.position)
  const fore = FOREARM + 0.04 // to the palm
  const far = Math.min(Math.max(want.length(), 0.08), UPPER_ARM + fore - 0.002)
  const inside = Math.acos((UPPER_ARM ** 2 + fore ** 2 - far ** 2) / (2 * UPPER_ARM * fore))
  const bend = Math.PI - inside
  arm.elbow.rotation.set(-bend, 0, 0)
  have.set(0, -UPPER_ARM - fore * Math.cos(bend), fore * Math.sin(bend)).normalize()
  arm.shoulder.quaternion.setFromUnitVectors(have, want.normalize())
}

/** Turns an arm by hand: `forward` and `out` lift it from the shoulder, `bend` folds the elbow. */
export function poseArm(arm: Arm, forward: number, out: number, bend: number) {
  arm.shoulder.rotation.set(-forward, 0, out)
  arm.elbow.rotation.set(-bend, 0, 0)
}

/** One moment of a walk. `stride` counts steps, `size` goes from 0 (standing) to 1 (fast). */
export function walk(rig: Rig, stride: number, size: number) {
  const swing = Math.sin(stride * Math.PI)
  rig.legL.rotation.x = swing * 0.5 * size
  rig.legR.rotation.x = -swing * 0.5 * size
  rig.body.position.y = HIPS - (1 - Math.abs(Math.cos(stride * Math.PI))) * 0.03 * size
  rig.body.rotation.set(0.06 * size, swing * -0.06 * size, 0)
}

/** Breathing, and eyes that close for a moment every few seconds. */
export function idle(rig: Rig, time: number) {
  rig.eyes.scale.y = time % 4.1 < 0.12 ? 0.12 : 1
  const breath = Math.sin(time * 1.7)
  rig.body.scale.set(1 + breath * 0.004, 1, 1 + breath * 0.01)
}

/** The shirt or jacket everyone starts from, cut from one outline. */
export function addTorso(parts: Parts, color: string, build = 1) {
  parts.add(
    'cloth',
    spun([[0, -0.1], [0.155, -0.1], [0.158, -0.02], [0.148, 0.1], [0.16, 0.24], [0.184, 0.36], [0.19, 0.44], [0.145, 0.508], [0.07, 0.545], [0, 0.55]], 32),
    { size: [build, 1, 0.68 * build], color },
  )
}

export function addSleeve(parts: Parts, color: string) {
  parts
    .add('cloth', ball(0.055, 18), { at: [0, -0.008, 0], size: [1, 1.05, 1], color })
    .add('cloth', tube(0.054, 0.045, UPPER_ARM, 18), { at: [0, -UPPER_ARM / 2, 0], color })
    .add('cloth', ball(0.045, 14), { at: [0, -UPPER_ARM, 0], color })
}

export function addCuff(parts: Parts, color: string) {
  parts
    .add('cloth', tube(0.045, 0.036, FOREARM - 0.02, 18), { at: [0, -(FOREARM - 0.02) / 2, 0], color })
    .add('cloth', tube(0.04, 0.04, 0.045, 18), { at: [0, -FOREARM + 0.035, 0], color })
}

export function addLeg(parts: Parts, trousers: string, shoes: string) {
  parts
    .add('cloth', tube(0.088, 0.064, 0.46, 18), { at: [0, -0.2, 0], color: trousers })
    .add('cloth', tube(0.064, 0.056, 0.42, 18), { at: [0, -0.63, 0], color: trousers })
    .add('cloth', box(0.092, 0.065, 0.25, 0.03), { at: [0, -0.885, 0.045], color: shoes })
}
