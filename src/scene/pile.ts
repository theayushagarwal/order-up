import {
  BufferGeometry,
  Color,
  Euler,
  Float32BufferAttribute,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Everything in the kitchen is made of simple shapes. Drawing hundreds of small
// shapes one by one is slow, so a Pile glues them into one shape per material.
// The colour is stored in the corners, so one material can have many colours.

export const materials = {
  matte: new MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }),
  glossy: new MeshStandardMaterial({ vertexColors: true, roughness: 0.28 }),
  metal: new MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.9 }),
  glow: new MeshBasicMaterial({ vertexColors: true }),
}
type Kind = keyof typeof materials
type Turn = [x?: number, y?: number, z?: number]

export class Pile {
  private parts: Record<Kind, BufferGeometry[]> = { matte: [], glossy: [], metal: [], glow: [] }

  add(kind: Kind, shape: BufferGeometry, color: string, at: Turn = [], turn: Turn = [], size: number | Turn = 1) {
    const part = shape.index ? shape.toNonIndexed() : shape.clone()
    for (const name of Object.keys(part.attributes)) {
      if (name !== 'position' && name !== 'normal') part.deleteAttribute(name)
    }
    const scale = typeof size === 'number' ? new Vector3(size, size, size) : new Vector3(size[0] ?? 1, size[1] ?? 1, size[2] ?? 1)
    const [x = 0, y = 0, z = 0] = at
    const [rx = 0, ry = 0, rz = 0] = turn
    part.applyMatrix4(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), scale))

    const { r, g, b } = new Color(color)
    const count = part.attributes.position.count
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3)
    part.setAttribute('color', new Float32BufferAttribute(colors, 3))
    this.parts[kind].push(part)
    return this
  }

  build({ castShadow = true } = {}): Group {
    const group = new Group()
    for (const kind of Object.keys(this.parts) as Kind[]) {
      if (this.parts[kind].length === 0) continue
      const mesh = new Mesh(mergeGeometries(this.parts[kind]), materials[kind])
      mesh.castShadow = castShadow && kind !== 'glow'
      mesh.receiveShadow = kind !== 'glow'
      group.add(mesh)
    }
    return group
  }
}
