import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from '../App'
import { pretendScreen, titles } from './testHelpers'

// Browser parts that jsdom lacks and the drag library uses.
class PretendObserver {
  report: (entries: object[]) => void
  constructor(report: (entries: object[]) => void) {
    this.report = report
  }
  observe(target: Element) {
    const boundingClientRect = target.getBoundingClientRect()
    const entry = { target, boundingClientRect, intersectionRect: boundingClientRect, intersectionRatio: 1, isIntersecting: true }
    queueMicrotask(() => this.report([entry]))
  }
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('fetch', () => new Promise(() => {}))
vi.stubGlobal('IntersectionObserver', PretendObserver)
vi.stubGlobal('ResizeObserver', PretendObserver)

Object.assign(Document.prototype, { getAnimations: () => [], elementFromPoint: () => null })
Object.assign(Element.prototype, { getAnimations: () => [] })

const wait = (ms: number) => act(() => new Promise((done) => setTimeout(done, ms)))
const at = (pointerType: 'mouse' | 'touch', x: number, y: number) => ({
  clientX: x, clientY: y, isPrimary: true, button: 0, pointerId: 1, pointerType, bubbles: true,
})

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('moves an order that is dragged with a mouse', async () => {
  pretendScreen({ phone: false })
  // Three columns, 300 wide each. Everything else moves with the mouse.
  let mouseX = 50
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const label = this.getAttribute('aria-label') ?? ''
    if (!this.classList.contains('column')) return new DOMRect(mouseX - 50, 0, 300, 150)
    const x = label.startsWith('In Progress') ? 300 : label.startsWith('Served') ? 600 : 0
    return new DOMRect(x, 0, 300, 800)
  })
  render(<App />)
  const ticket = screen.getByText('Ask seniors to judge').closest('li')!
  await wait(50)
  fireEvent.pointerDown(ticket, at('mouse', 50, 50))
  await wait(250)
  for (const x of [80, 200, 400, 450]) {
    mouseX = x
    fireEvent.pointerMove(document, at('mouse', x, 60))
    await wait(40)
  }
  fireEvent.pointerUp(document, at('mouse', 450, 60))
  await waitFor(() => expect(titles('In Progress')[0]).toBe('Ask seniors to judge'))
})

// A phone: one column fills the screen, and three trays appear at the bottom.
function pretendPhoneLayout() {
  const finger = { x: 180, y: 200 }
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    if (this.classList.contains('column')) return new DOMRect(0, 0, 360, 760)
    if (this.classList.contains('tray')) {
      return new DOMRect([...this.parentElement!.children].indexOf(this) * 120, 650, 120, 110)
    }
    return new DOMRect(finger.x - 170, finger.y - 40, 340, 150)
  })
  return finger
}

it('moves an order that is held and dragged to a tray with a finger', async () => {
  pretendScreen({ phone: true })
  const finger = pretendPhoneLayout()
  render(<App />)
  const ticket = screen.getByText('Ask seniors to judge').closest('li')!
  await wait(50)
  fireEvent.pointerDown(ticket, at('touch', 180, 200))
  expect(document.querySelector('.trays')).toBeNull()
  await wait(320)
  expect(document.querySelector('.trays')).not.toBeNull()
  for (const y of [300, 500, 690, 700]) {
    Object.assign(finger, { x: 300, y })
    fireEvent.pointerMove(document, at('touch', 300, y))
    await wait(40)
  }
  fireEvent.pointerUp(document, at('touch', 300, 700))
  // The phone opens the column where the order landed.
  await waitFor(() => expect(titles('Served')[0]).toBe('Ask seniors to judge'))
})

it('scrolls instead of dragging when a finger moves right away', async () => {
  pretendScreen({ phone: true })
  pretendPhoneLayout()
  render(<App />)
  const ticket = screen.getByText('Ask seniors to judge').closest('li')!
  await wait(50)
  fireEvent.pointerDown(ticket, at('touch', 180, 200))
  await wait(60)
  fireEvent.pointerMove(document, at('touch', 180, 240))
  await wait(320)
  expect(document.querySelector('.trays')).toBeNull()
})
