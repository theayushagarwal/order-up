import { Vector3 } from 'three'
import { expect, it } from 'vitest'
import { demoKitchen } from '../kitchen/demoKitchen'
import { kitchenReducer } from '../kitchen/kitchenReducer'
import { EMPTY_DRAFT } from '../kitchen/checkOrder'
import { whatHappened } from './KitchenCanvas'
import { makeChef, reach } from './person'
import { Script } from './script'
import { placeFrom } from './stops'
import { makeWorld } from './world'

const start = demoKitchen('2027-01-02')

it('sees what happened to the orders', () => {
  const draft = { ...EMPTY_DRAFT, title: 'Print badges', chefName: 'Zoya', deadline: '2027-01-04' }
  expect(whatHappened(start, kitchenReducer(start, { type: 'add', draft, id: 'x' }))).toBe('new')
  expect(whatHappened(start, kitchenReducer(start, { type: 'move', id: 'demo-118', to: 'progress' }))).toBe('start')
  expect(whatHappened(start, kitchenReducer(start, { type: 'move', id: 'demo-114', to: 'served' }))).toBe('serve')
  // Deleting, and bringing back, is nothing to act out.
  const gone = kitchenReducer(start, { type: 'delete', id: 'demo-114' })
  expect(whatHappened(start, gone)).toBeNull()
  const deleted = { order: start.orders['demo-114'], stage: 'progress' as const, position: 0 }
  expect(whatHappened(gone, kitchenReducer(gone, { type: 'restore', deleted }))).toBeNull()
})

it('turns the scroll position into a place in the kitchen', () => {
  expect(placeFrom([900, 2000, 3000], 800)).toBe(0) // still at the door
  expect(placeFrom([0, 1100, 2100], 800)).toBe(1) // the ticket rail
  expect(placeFrom([-2100, -1000, 0], 800)).toBe(3) // the pass
  const half = placeFrom([-900, 460, 1500], 800)
  expect(half).toBeGreaterThan(1)
  expect(half).toBeLessThan(2)
})

it('puts a hand where it should be', () => {
  const chef = makeChef()
  const point = new Vector3(0.45, 1.15, 0.25)
  reach(chef, chef.armR, point)
  chef.root.updateMatrixWorld(true)
  expect(chef.armR.hand.getWorldPosition(new Vector3()).distanceTo(point)).toBeLessThan(0.01)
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

it('runs through a busy evening without getting stuck', () => {
  const world = makeWorld()
  world.resize(390, 844, 0, 1)
  for (let i = 1; i <= 8; i++) {
    world.setState({ todo: i, progress: i % 3, served: i, late: i % 2 === 0 })
    world.travelTo(i % 4)
    for (const event of ['new', 'start', 'serve'] as const) world.play(event)
    for (let frame = 0; frame < 120; frame++) world.update(1 / 30)
  }
  expect(world.camera.position.toArray().every(Number.isFinite)).toBe(true)
})
