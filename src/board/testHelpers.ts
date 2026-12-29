import { screen, within } from '@testing-library/react'

// jsdom has no screen, so this pretends to be one: a laptop or a phone.
export function pretendScreen({ phone }: { phone: boolean }) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('max-width') ? phone : false,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia
}

const column = (name: string) => screen.getByRole('region', { name: new RegExp(`^${name}`) })
export const titles = (name: string) =>
  within(column(name))
    .queryAllByRole('heading', { level: 3 })
    .map((h) => h.textContent)
