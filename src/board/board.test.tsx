import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from '../App'
import { pretendScreen, titles } from './testHelpers'

// jsdom can't open dialogs, and no test should call the real weather service.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}
HTMLDialogElement.prototype.close = function () {
  this.open = false
  this.dispatchEvent(new Event('close'))
}

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('fetch', () => new Promise(() => {}))
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it('tears the copy off first, then moves the order', () => {
  vi.useFakeTimers()
  pretendScreen({ phone: false })
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Start: Write the problem set' }))
  expect(titles('To Do')).toContain('Write the problem set')
  act(() => vi.advanceTimersByTime(800))
  expect(titles('To Do')).not.toContain('Write the problem set')
  expect(titles('In Progress')[0]).toBe('Write the problem set')
})

it('keeps the move after a refresh', () => {
  vi.useFakeTimers()
  pretendScreen({ phone: false })
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Serve: Registration form' }))
  act(() => vi.advanceTimersByTime(800))
  cleanup()
  render(<App />)
  expect(titles('Served')).toContain('Registration form')
})

it('shows one column at a time on a phone', () => {
  pretendScreen({ phone: true })
  render(<App />)
  expect(screen.getAllByRole('region')).toHaveLength(1)
  fireEvent.click(screen.getByRole('button', { name: 'Served 2' }))
  expect(titles('Served')).toEqual(['Confirm the sponsor', 'Order the banners'])
})

it('stops a wrong order and adds a right one', () => {
  pretendScreen({ phone: false })
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'New order' }))
  const add = screen.getByRole('button', { name: 'Add order' })
  fireEvent.click(add)
  expect(screen.getByText('Write what needs to be done.')).toBeTruthy()
  expect(document.activeElement).toBe(screen.getByLabelText('What needs to be done?'))

  fireEvent.change(screen.getByLabelText('What needs to be done?'), { target: { value: 'Print badges' } })
  fireEvent.change(screen.getByLabelText('Chef'), { target: { value: 'Zoya' } })
  fireEvent.change(screen.getByLabelText('Deadline'), { target: { value: '2099-01-01' } })
  fireEvent.click(add)
  expect(titles('To Do')[0]).toBe('Print badges')
})

it('edits an order, deletes it, and brings it back', () => {
  pretendScreen({ phone: false })
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Edit: Write the problem set' }))
  const title = screen.getByLabelText('What needs to be done?') as HTMLInputElement
  expect(title.value).toBe('Write the problem set')
  fireEvent.change(title, { target: { value: 'Write six problems' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save order' }))
  expect(titles('To Do')[1]).toBe('Write six problems')

  fireEvent.click(screen.getByRole('button', { name: 'Edit: Write six problems' }))
  fireEvent.click(screen.getByRole('button', { name: 'Delete order' }))
  expect(titles('To Do')).toHaveLength(2)
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
  expect(titles('To Do')[1]).toBe('Write six problems')
})

it('stamps a late order, but not one that was served', () => {
  pretendScreen({ phone: false })
  render(<App />)
  // Three examples are past their day: one in progress, two served.
  expect(screen.getAllByText('Overdue')).toHaveLength(1)
})
