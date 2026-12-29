import type { Stage } from '../kitchen/types'

// The page is a row of stops. Each stop starts with an open space that shows
// the kitchen behind it, followed by the counter with that stage's tickets.

let can3D: boolean | undefined

/** Can this browser draw the kitchen? Asked once, because the test itself costs memory. */
export function has3D(): boolean {
  can3D ??= typeof WebGL2RenderingContext !== 'undefined' && !!document.createElement('canvas').getContext('webgl2')
  return can3D
}

export const stopId = (stage: Stage) => `stop-${stage}`

export function glideTo(id: string) {
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' })
}

/**
 * Turns the scroll position into a place in the kitchen, from 0 (the door) to
 * 3 (the pass). The camera travels while the next stop slides into the screen.
 */
export function placeFrom(tops: number[], screen: number): number {
  return tops.reduce((place, top) => place + Math.min(Math.max((screen - top) / (screen * 0.85), 0), 1), 0)
}
