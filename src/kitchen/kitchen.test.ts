import { beforeEach, describe, expect, it } from 'vitest'
import { checkOrder } from './checkOrder'
import { addDays, dueLabel } from './dates'
import { demoKitchen } from './demoKitchen'
import { kitchenReducer, nextStage, stageOf } from './kitchenReducer'
import { loadKitchen, saveKitchen } from './storage'

const today = '2027-01-04'
const draft = { title: 'Print badges', chefName: 'Dev', deadline: '2027-01-08', priority: 'normal' as const }

describe('dates', () => {
  it('crosses a month and a year', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28')
  })
  it('uses friendly names near today', () => {
    expect(dueLabel('2027-01-04', today)).toBe('Today')
    expect(dueLabel('2027-01-05', today)).toBe('Tomorrow')
    expect(dueLabel('2027-01-03', today)).toBe('Yesterday')
    expect(dueLabel('2027-01-09', today)).toBe('Sat 9 Jan')
  })
})

describe('checkOrder', () => {
  it('accepts a good order, also one due today', () => {
    expect(checkOrder(draft, today)).toEqual({})
    expect(checkOrder({ ...draft, deadline: today }, today)).toEqual({})
  })
  it('names every field that is wrong', () => {
    const errors = checkOrder({ ...draft, title: '  ', chefName: '', deadline: '2027-01-03' }, today)
    expect(Object.keys(errors)).toEqual(['title', 'chefName', 'deadline'])
  })
  it('refuses a title that would not fit', () => {
    expect(checkOrder({ ...draft, title: 'x'.repeat(81) }, today).title).toBeDefined()
  })
})

describe('kitchenReducer', () => {
  const start = demoKitchen(today)

  it('adds an order on top of To Do with the next serial number', () => {
    const after = kitchenReducer(start, { type: 'add', draft, id: 'new' })
    expect(after.columns.todo[0]).toBe('new')
    expect(after.orders.new.no).toBe(122)
    expect(after.nextNo).toBe(123)
  })
  it('reuses a chef whatever the capitals, and adds a new one', () => {
    const same = kitchenReducer(start, { type: 'add', draft: { ...draft, chefName: ' dev ' }, id: 'a' })
    expect(same.orders.a.chefId).toBe('dev')
    expect(same.chefs).toHaveLength(4)
    const fresh = kitchenReducer(start, { type: 'add', draft: { ...draft, chefName: 'Zoya' }, id: 'b' })
    expect(fresh.chefs.at(-1)).toEqual({ id: 'chef-b', name: 'Zoya' })
  })
  it('moves an order to exactly one column', () => {
    const after = kitchenReducer(start, { type: 'move', id: 'demo-119', to: 'progress' })
    expect(stageOf(after, 'demo-119')).toBe('progress')
    expect(Object.values(after.columns).flat().filter((id) => id === 'demo-119')).toHaveLength(1)
  })
  it('leaves the kitchen alone for a move that changes nothing', () => {
    expect(kitchenReducer(start, { type: 'move', id: 'demo-119', to: 'todo' })).toBe(start)
    expect(kitchenReducer(start, { type: 'move', id: 'missing', to: 'todo' })).toBe(start)
  })
  it('clears the examples and keeps your own orders', () => {
    const mine = kitchenReducer(start, { type: 'add', draft, id: 'mine' })
    const after = kitchenReducer(mine, { type: 'clear-examples' })
    expect(Object.keys(after.orders)).toEqual(['mine'])
    expect(after.columns).toEqual({ todo: ['mine'], progress: [], served: [] })
    expect(after.chefs.map((c) => c.name)).toEqual(['Dev'])
  })
  it('stops at Served', () => {
    expect(nextStage('todo')).toBe('progress')
    expect(nextStage('served')).toBeUndefined()
  })
})

describe('storage', () => {
  beforeEach(() => localStorage.clear())

  it('gives back what it saved', () => {
    const kitchen = demoKitchen(today)
    expect(saveKitchen(kitchen)).toBe(true)
    expect(loadKitchen()).toEqual(kitchen)
  })
  it('ignores broken or half-missing data', () => {
    expect(loadKitchen()).toBeNull()
    localStorage.setItem('order-up', '{oops')
    expect(loadKitchen()).toBeNull()
    const kitchen = demoKitchen(today)
    delete kitchen.orders['demo-119']
    saveKitchen(kitchen)
    expect(loadKitchen()).toBeNull()
  })
})
