import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { openApp, resetStores, titles, wait } from '../testHelpers'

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

const at = (pointerType: 'mouse' | 'touch', x: number, y: number) => ({
  clientX: x, clientY: y, isPrimary: true, button: 0, pointerId: 1, pointerType, bubbles: true,
})
const trays = () => document.querySelector('[data-trays]')
const ticketOf = (title: string) => screen.getByRole('heading', { name: title, hidden: true, level: 3 }).closest('li')!

beforeEach(resetStores)
afterEach(() => vi.restoreAllMocks())

it('moves an order that is dragged with a mouse', async () => {
  // Three columns, 300 wide each. Everything else moves with the mouse.
  let mouseX = 50
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const column = ['todo', 'progress', 'served'].indexOf(this.getAttribute('data-stage') ?? '')
    return column < 0 ? new DOMRect(mouseX - 50, 0, 300, 150) : new DOMRect(column * 300, 0, 300, 800)
  })
  openApp({ phone: false })
  const ticket = ticketOf('Ask seniors to judge')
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
    if (this.hasAttribute('data-stage')) return new DOMRect(0, 0, 360, 760)
    const tray = ['todo', 'progress', 'served'].indexOf(this.getAttribute('data-tray') ?? '')
    return tray < 0 ? new DOMRect(finger.x - 170, finger.y - 40, 340, 150) : new DOMRect(tray * 120, 650, 120, 110)
  })
  return finger
}

it('moves an order that is held and dragged to a tray with a finger', async () => {
  const finger = pretendPhoneLayout()
  openApp({ phone: true })
  fireEvent.click(screen.getByRole('tab', { name: /To Do/ }))
  const ticket = ticketOf('Ask seniors to judge')
  await wait(50)
  fireEvent.pointerDown(ticket, at('touch', 180, 200))
  expect(trays()).toBeNull()
  await wait(320)
  expect(trays()).not.toBeNull()
  for (const y of [300, 500, 690, 700]) {
    Object.assign(finger, { x: 300, y })
    fireEvent.pointerMove(document, at('touch', 300, y))
    await wait(40)
  }
  fireEvent.pointerUp(document, at('touch', 300, 700))
  await waitFor(() => expect(titles('Served')[0]).toBe('Ask seniors to judge'))
  expect(trays()).toBeNull()
})

it('scrolls instead of dragging when a finger moves right away', async () => {
  pretendPhoneLayout()
  openApp({ phone: true })
  fireEvent.click(screen.getByRole('tab', { name: /To Do/ }))
  await wait(50)
  fireEvent.pointerDown(ticketOf('Ask seniors to judge'), at('touch', 180, 200))
  await wait(60)
  fireEvent.pointerMove(document, at('touch', 180, 240))
  await wait(320)
  expect(trays()).toBeNull()
})
