import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useOrderStore } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'
import { openApp, resetStores, titles } from '../testHelpers'

beforeEach(() => {
  resetStores()
  vi.stubGlobal('fetch', () => new Promise(() => {})) // no test calls the real weather service
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

describe('the board', () => {
  it('moves an order on with its button, says so, and keeps it after a refresh', () => {
    openApp({ phone: false })
    press('Start: Write the problem set')
    expect(titles('To Do')).not.toContain('Write the problem set')
    expect(titles('In Progress')[0]).toBe('Write the problem set')
    expect(screen.getByText('"Write the problem set" is on the stove.')).toBeTruthy()
    expect(JSON.parse(localStorage.getItem('order-up') ?? '').kitchen.columns.progress[0]).toBe('demo-119')
  })

  it('stamps a late order, but not one that was served', () => {
    openApp({ phone: false })
    // Three examples are past their day: one in progress, two served.
    expect(screen.getAllByText('Overdue')).toHaveLength(1)
  })

  it('filters by words, chef and priority, and shows all again', () => {
    openApp({ phone: false })
    type('Search orders', 'SERVER')
    expect([titles('To Do'), titles('In Progress'), titles('Served')]).toEqual([[], ['Test the judge server'], []])
    type('Search orders', '')
    type('Chef', 'farhan')
    type('Priority', 'low')
    expect([titles('To Do'), titles('In Progress'), titles('Served')]).toEqual([['Ask seniors to judge'], [], ['Order the banners']])
    press('Show all')
    expect(titles('To Do')).toHaveLength(3)
  })

  it('clears the examples and then explains the empty board', () => {
    openApp({ phone: false })
    press('Clear them')
    expect(titles('To Do')).toEqual([])
    expect(screen.getByText('No orders waiting. Add one with New order.')).toBeTruthy()
    expect(screen.queryByText(/These orders are examples/)).toBeNull()
  })

  it('warns when the browser refuses to save', () => {
    openApp({ phone: false })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    press('Start: Write the problem set')
    expect(screen.getByText(/isn't letting Order Up save/)).toBeTruthy()
  })
})

describe('the form', () => {
  it('stops a wrong order, points at the field, and adds a right one', () => {
    openApp({ phone: false })
    press('New order')
    press('Add order')
    expect(screen.getByText('Write what needs to be done.')).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByLabelText('What needs to be done?'))
    type('What needs to be done?', 'Print badges')
    type('Deadline', '2099-01-01')
    fireEvent.change(document.getElementById('chefName')!, { target: { value: 'Zoya' } })
    press('Add order')
    expect(titles('To Do')[0]).toBe('Print badges')
    expect(useViewStore.getState().form).toBeNull()
  })

  it('edits an order, deletes it, and brings it back to the same place', () => {
    openApp({ phone: false })
    press('Edit: Write the problem set')
    type('What needs to be done?', 'Write six problems')
    press('Save order')
    expect(titles('To Do')[1]).toBe('Write six problems')
    press('Edit: Write six problems')
    press('Delete order')
    expect(titles('To Do')).toHaveLength(2)
    press('Undo')
    expect(titles('To Do')[1]).toBe('Write six problems')
  })

  it('shows strange text as plain text', () => {
    openApp({ phone: false })
    const draft = { title: '<img src=x onerror=alert(1)> 🍲 ' + 'ж'.repeat(40), chefName: 'Zoë "Z" O’Neil', deadline: '2099-01-01', priority: 'rush' as const, outdoors: false }
    act(() => useOrderStore.getState().createOrder(draft))
    expect(titles('To Do')[0]).toBe(draft.title)
    expect(document.querySelector('article img')).toBeNull()
  })
})

describe('tabs, camera and kitchen', () => {
  it('has four tabs on a phone, and the arrow keys move between them', () => {
    openApp({ phone: true })
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((tab) => tab.textContent)).toEqual(['Overview', 'To Do3', 'In Progress3', 'Served2'])
    fireEvent.keyDown(tabs[0], { key: 'ArrowRight' })
    expect(useViewStore.getState().focus).toBe('todo')
    expect(document.activeElement).toBe(tabs[1])
    fireEvent.keyDown(tabs[1], { key: 'ArrowLeft' })
    fireEvent.keyDown(tabs[0], { key: 'ArrowLeft' })
    expect(useViewStore.getState().focus).toBe('served')
  })

  it('only lets people reach the panel that shows', () => {
    openApp({ phone: true })
    const open = () => [...document.querySelectorAll('[role=tabpanel]')].filter((panel) => !panel.hasAttribute('inert')).map((panel) => panel.id)
    expect(open()).toEqual(['panel-overview'])
    fireEvent.click(screen.getByRole('tab', { name: /Served/ }))
    expect(open()).toEqual(['panel-served'])
  })

  it('sends the camera where a laptop column heading points, and back', () => {
    openApp({ phone: false })
    const heading = () => screen.getByRole('button', { name: /^Served ?2/ })
    fireEvent.click(heading())
    expect(useViewStore.getState()).toMatchObject({ focus: 'served', travel: 3 })
    expect(heading().getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(heading())
    expect(useViewStore.getState()).toMatchObject({ focus: 'overview', travel: 0 })
  })

  it('lights up the column and moves the keyboard there when a station is tapped', () => {
    openApp({ phone: false })
    act(() => useViewStore.getState().pickStation('progress'))
    expect(document.activeElement?.textContent).toMatch(/^In Progress/)
    expect(document.querySelector('[data-stage=progress] .animate-light-up')).toBeTruthy()
  })

  it('looks at the stove after Start, then goes back, and a phone offers the way there', () => {
    vi.useFakeTimers()
    openApp({ phone: true })
    fireEvent.click(screen.getByRole('tab', { name: /To Do/ }))
    press('Start: Write the problem set')
    expect(useViewStore.getState()).toMatchObject({ glance: 'progress', focus: 'todo' })
    press('Show In Progress')
    expect(useViewStore.getState().focus).toBe('progress')
    act(() => vi.advanceTimersByTime(9000))
    expect(useViewStore.getState()).toMatchObject({ glance: null, toasts: [] })
  })
})

describe('without 3D', () => {
  it('explains it, and its stations still open their columns', () => {
    openApp({ phone: false }) // jsdom has no WebGL
    expect(screen.getByText(/can't show 3D/)).toBeTruthy()
    press('Served, 2')
    expect(useViewStore.getState().focus).toBe('served')
  })
})

describe('3D quality', () => {
  it('remembers the choice, and steps down without changing it', () => {
    openApp({ phone: false })
    fireEvent.click(screen.getByLabelText('Balanced'))
    expect(localStorage.getItem('order-up-quality')).toBe('balanced')
    act(() => useViewStore.getState().stepDown())
    expect(useViewStore.getState()).toMatchObject({ quality: 'low', slowedDown: true })
    expect(localStorage.getItem('order-up-quality')).toBe('balanced')
    act(() => useViewStore.getState().stepDown()) // nothing is lower than low
    expect(useViewStore.getState().quality).toBe('low')
  })
})
