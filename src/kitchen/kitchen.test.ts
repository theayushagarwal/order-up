import { beforeEach, describe, expect, it } from 'vitest'
import { checkOrder } from './checkOrder'
import { addDays, dueLabel } from './dates'
import { demoKitchen } from './demoKitchen'
import { kitchenReducer, nextStage, stageOf } from './kitchenReducer'
import { loadKitchen, saveKitchen } from './storage'

const today = '2027-01-04'
const draft = { title: 'Print badges', chefName: 'Dev', deadline: '2027-01-08', priority: 'normal' as const, outdoors: false }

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
  it('lets an overdue order keep its day while it is edited', () => {
    const late = { ...draft, deadline: '2027-01-01' }
    expect(checkOrder(late, today).deadline).toBeDefined()
    expect(checkOrder(late, today, '2027-01-01')).toEqual({})
  })
  it('asks for a place only when the order is outdoors', () => {
    expect(checkOrder({ ...draft, outdoors: true }, today).place).toBeDefined()
    const place = { name: 'Vellore', lat: 12.9, lon: 79.1 }
    expect(checkOrder({ ...draft, outdoors: true, place }, today)).toEqual({})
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
    expect(fresh.chefs.at(-1)).toEqual({ id: 'chef-b-4', name: 'Zoya' })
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
  it('edits an order and keeps its number and column', () => {
    const after = kitchenReducer(start, { type: 'edit', id: 'demo-116', draft })
    expect(after.orders['demo-116']).toMatchObject({ no: 116, title: 'Print badges', chefId: 'dev' })
    expect(after.columns).toEqual(start.columns)
  })
  it('puts a deleted order back where it was', () => {
    const order = start.orders['demo-119']
    const gone = kitchenReducer(start, { type: 'delete', id: 'demo-119' })
    expect(gone.orders['demo-119']).toBeUndefined()
    expect(stageOf(gone, 'demo-119')).toBeUndefined()
    const back = kitchenReducer(gone, { type: 'restore', deleted: { order, stage: 'todo', position: 1 } })
    expect(back.columns).toEqual(start.columns)
    expect(back.orders).toEqual(start.orders)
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
