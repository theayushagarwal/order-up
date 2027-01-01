import { Group, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { makeFrameCheck } from './frameCheck'
import { Script } from './motion'
import { Parts } from './parts'
import { box } from './shapes'
import { shotAt } from './shots'
import { reach, type Rig } from './staff/Person'

const PHONE = 390 / 380
const LAPTOP = 1366 / 353

describe('the camera', () => {
  it('stands at a station on its tab, and in between during a swipe', () => {
    const stove = shotAt(2, PHONE)
    const pass = shotAt(3, PHONE)
    const half = shotAt(2.5, PHONE)
    expect(half.look.x).toBeCloseTo((stove.look.x + pass.look.x) / 2)
    expect(half.eye.z).toBeCloseTo((stove.eye.z + pass.eye.z) / 2)
  })
  it('stays in the kitchen when a swipe bounces past the ends', () => {
    expect(shotAt(-0.3, PHONE)).toEqual(shotAt(0, PHONE))
    expect(shotAt(3.4, LAPTOP)).toEqual(shotAt(3, LAPTOP))
  })
  it('steps back on a narrow screen so the station still fits', () => {
    expect(shotAt(1, 0.7).eye.z).toBeGreaterThan(shotAt(1, PHONE).eye.z)
  })
})

describe('the slow frame check', () => {
  const run = (check: (seconds: number) => boolean, seconds: number, perFrame: number) => {
    let slow = 0
    for (let time = 0; time < seconds; time += perFrame) if (check(perFrame)) slow++
    return slow
  }
  it('leaves fast screens and phones that save battery alone', () => {
    expect(run(makeFrameCheck(), 30, 1 / 120)).toBe(0)
    expect(run(makeFrameCheck(), 30, 1 / 30)).toBe(0)
  })
  it('notices when it stays slow, but not a single hiccup or a hidden tab', () => {
    expect(run(makeFrameCheck(), 7, 1 / 15)).toBe(1)
    const check = makeFrameCheck()
    run(check, 5, 1 / 60)
    expect(check(0.3)).toBe(false)
    expect(check(40)).toBe(false)
    expect(run(check, 10, 1 / 60)).toBe(0)
  })
})

it('puts a hand where it should be', () => {
  const arm = { shoulder: new Group(), elbow: new Group(), hand: new Group() }
  const body = new Group()
  body.add(arm.shoulder.add(arm.elbow.add(arm.hand)))
  arm.shoulder.position.set(0.185, 0.48, 0)
  arm.elbow.position.y = -0.27
  arm.hand.position.y = -0.29 // the palm
  const point = new Vector3(0.3, 0.2, 0.3)
  reach({ body } as Rig, arm, point)
  body.updateMatrixWorld(true)
  expect(arm.hand.getWorldPosition(new Vector3()).distanceTo(point)).toBeLessThan(0.01)
})

it('plays the steps of an act one after the other', () => {
  const seen: string[] = []
  const script = new Script()
  let there = false
  script.add({ until: () => there, end: () => seen.push('arrived') }, { lasts: 0.5, end: () => seen.push('done') })
  script.update(1)
  expect(seen).toEqual([])
  there = true
  script.update(0.1)
  script.update(0.6)
  expect(seen).toEqual(['arrived', 'done'])
  expect(script.busy).toBe(false)
})

it('glues parts into one shape per material', () => {
  const pieces = new Parts().add('steel', box(1, 1, 1)).add('steel', box(2, 1, 1), { at: [3, 0, 0] }).add('wood', box(1, 1, 1)).finish()
  expect(pieces.map((piece) => piece.material)).toEqual(['steel', 'wood'])
  expect(pieces[0].geometry.attributes.position.count).toBe(72)
  expect(pieces[0].geometry.attributes.uv.count).toBe(72)
})
