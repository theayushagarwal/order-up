import {
  BoxGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  LatheGeometry,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Short names for the shapes, with sensible detail for things this small.
export const box = (w: number, h: number, d: number, round = 0.02) =>
  // Tiny edges are too small to see as round, so they stay plain and cheap.
  round < 0.03 ? new BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, Math.min(round, w / 2, h / 2, d / 2))
export const tube = (top: number, bottom: number, h: number, sides = 20) =>
  new CylinderGeometry(top, bottom, h, sides)
export const ball = (r: number, detail = 20) => new SphereGeometry(r, detail, Math.round(detail * 0.7))
export const pill = (r: number, length: number) => new CapsuleGeometry(r, length, 3, 10)
export const ring = (r: number, thick: number, arc = Math.PI * 2) => new TorusGeometry(r, thick, 6, 24, arc)
export const sheet = (w: number, h: number) => new PlaneGeometry(w, h)
/** Spins an outline around the middle, like a potter: [radius, height] from bottom to top. */
export const spun = (outline: [number, number][], sides = 24) =>
  new LatheGeometry(outline.map(([r, y]) => new Vector2(r, y)), sides)

export const COLORS = {
  ink: '#2a3582',
  inkDark: '#1b2359',
  cream: '#fff3e0',
  white: '#fffaf2',
  wall: '#23696b',
  peach: '#f6b896',
  peachDeep: '#e8936c',
  yellow: '#f7c948',
  pink: '#f59f8c',
  red: '#c8283a',
  copper: '#e08a55',
  brass: '#e8b75a',
  steel: '#cfd6da',
  dark: '#2b2430',
  wood: '#b9774a',
  woodDark: '#8a5232',
  leaf: '#4f9a5b',
  leafDark: '#2f7347',
  skin: '#a86b47',
  skinLight: '#c68a5f',
  hair: '#2a1c1a',
}

/** Where each stop of the kitchen is, from left to right. */
export const STOPS = { door: -6.4, rail: -2.1, stove: 2.1, pass: 6.4 }
