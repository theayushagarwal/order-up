import {
  BoxGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  LatheGeometry,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Short names for the basic shapes, with just enough detail for their size.

/** A box. With `round` its edges catch the light, which makes it look solid. */
export const box = (w: number, h: number, d: number, round = 0): BufferGeometry =>
  round === 0 ? new BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, Math.min(round, w / 2, h / 2, d / 2))
export const tube = (top: number, bottom: number, h: number, sides = 20) => new CylinderGeometry(top, bottom, h, sides)
export const ball = (r: number, detail = 18) => new SphereGeometry(r, detail, Math.round(detail * 0.7))
export const pill = (r: number, length: number, sides = 12) => new CapsuleGeometry(r, length, 4, sides)
export const ring = (r: number, thick: number, arc = Math.PI * 2) => new TorusGeometry(r, thick, 8, 28, arc)
export const sheet = (w: number, h: number) => new PlaneGeometry(w, h)

/** Spins an outline around the middle, like a potter: [radius, height] from bottom to top. */
export const spun = (outline: [number, number][], sides = 28) =>
  new LatheGeometry(outline.map(([r, y]) => new Vector2(r, y)), sides)

/** A box whose top is smaller than its bottom, for the hood. Each side stays flat. */
export function canopy(bottom: [number, number], top: [number, number], height: number): BufferGeometry {
  const shape = new BoxGeometry(1, height, 1).toNonIndexed()
  const at = shape.attributes.position
  for (let i = 0; i < at.count; i++) {
    const [w, d] = at.getY(i) > 0 ? top : bottom
    at.setX(i, at.getX(i) * w)
    at.setZ(i, at.getZ(i) * d)
  }
  shape.computeVertexNormals()
  return shape
}
