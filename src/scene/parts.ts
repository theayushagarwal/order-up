import { BufferGeometry, Color, Euler, Float32BufferAttribute, Matrix4, Quaternion, Vector3 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { MaterialName } from './materials'

// Drawing hundreds of small shapes one by one is slow. `Parts` glues them into
// one shape per material, so a whole station costs only a few draw calls.

type Three = [x: number, y: number, z: number]
type Placement = { at?: Three; turn?: Three; size?: number | Three; color?: string }
export type Piece = { material: MaterialName; geometry: BufferGeometry }

/** How many metres one repeat of the texture covers. */
const METRES: Partial<Record<MaterialName, number>> = { floor: 1.2, wood: 0.9, steel: 0.8, copper: 0.8, plaster: 2.4 }

export class Parts {
  private shapes = new Map<MaterialName, BufferGeometry[]>()

  add(material: MaterialName, shape: BufferGeometry, { at = [0, 0, 0], turn = [0, 0, 0], size = 1, color = '#ffffff' }: Placement = {}) {
    const part = shape.index ? shape.toNonIndexed() : shape.clone()
    shape.dispose()
    const scale = typeof size === 'number' ? new Vector3(size, size, size) : new Vector3(...size)
    part.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), scale))
    addColor(part, color)
    addTexturePlace(part, METRES[material] ?? 1)
    this.shapes.set(material, [...(this.shapes.get(material) ?? []), part])
    return this
  }

  finish(): Piece[] {
    return [...this.shapes].map(([material, shapes]) => {
      const geometry = mergeGeometries(shapes)
      shapes.forEach((shape) => shape.dispose())
      return { material, geometry }
    })
  }
}

/** The colour sits in the corners of the shape, so one material can have many colours. */
function addColor(part: BufferGeometry, color: string) {
  const { r, g, b } = new Color(color)
  const count = part.attributes.position.count
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3)
  part.setAttribute('color', new Float32BufferAttribute(colors, 3))
}

/**
 * Lays the texture on from the side each face looks at, measured in metres. So
 * the grain and the tiles have the same size on every object.
 */
function addTexturePlace(part: BufferGeometry, metres: number) {
  const { position, normal } = part.attributes
  const places = new Float32Array(position.count * 2)
  for (let i = 0; i < position.count; i++) {
    const [nx, ny, nz] = [Math.abs(normal.getX(i)), Math.abs(normal.getY(i)), Math.abs(normal.getZ(i))]
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)]
    const [u, v] = ny >= nx && ny >= nz ? [x, z] : nx >= nz ? [z, y] : [x, y]
    places.set([u / metres, v / metres], i * 2)
  }
  part.setAttribute('uv', new Float32BufferAttribute(places, 2))
}
