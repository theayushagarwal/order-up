import { act, cleanup, render, screen, within } from '@testing-library/react'
import { App } from './App'
import { toDateText } from './store/dates'
import { demoKitchen } from './store/demoKitchen'
import { NO_FILTERS } from './store/types'
import { useOrderStore } from './store/useOrderStore'
import { useViewStore } from './store/useViewStore'

/** Sets both stores back to a first visit. */
export function resetStores() {
  localStorage.clear()
  useOrderStore.setState({ kitchen: demoKitchen(toDateText(new Date())), filters: NO_FILTERS, saved: true, lastEvent: null })
  useViewStore.setState({ focus: 'overview', picked: 0, travel: 0, lift: 0, glance: null, quality: 'high', slowedDown: false, form: null, toasts: [] })
}

// jsdom has no screen and no dialogs, so this pretends: a laptop or a phone.
export function openApp({ phone }: { phone: boolean }) {
  cleanup()
  window.matchMedia = ((query: string) => ({
    matches: query.includes('max-width') ? phone : false,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia
  Element.prototype.scrollTo = () => {}
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
  return render(<App />)
}

const column = (name: string) => screen.getByRole('region', { name: new RegExp(`^${name}, `), hidden: true })
export const titles = (name: string) =>
  within(column(name))
    .queryAllByRole('heading', { level: 3, hidden: true })
    .map((heading) => heading.textContent)

export const wait = (ms: number) => act(() => new Promise((done) => setTimeout(done, ms)))
