import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from '../App'
import { pretendScreen, titles } from './testHelpers'

beforeEach(() => localStorage.clear())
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
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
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
