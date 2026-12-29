import {
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Float32BufferAttribute,
  InstancedMesh,
  LatheGeometry,
  MeshBasicMaterial,
  Object3D,
  Points,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three'
import { PAN, POT } from './props'

/**
 * Fire is one small teardrop shape drawn many times. Every frame each copy gets
 * its own height from a few sine waves, which is what makes it flicker.
 */
export function makeFire() {
  const RING = 9 // flames under each of the two pots
  const BURST = 12 // flames that jump out of the pan
  const shape = new LatheGeometry([[0, 0], [0.5, 0.16], [0.42, 0.42], [0.18, 0.75], [0, 1]].map(([r, y]) => new Vector2(r, y)), 8)
  const low = new Color('#ffd23d')
  const high = new Color('#ff3d0a')
  const mixed = new Color()
  const heights = shape.attributes.position
  const colors: number[] = []
  for (let i = 0; i < heights.count; i++) {
    mixed.copy(low).lerp(high, heights.getY(i))
    colors.push(mixed.r, mixed.g, mixed.b)
  }
  shape.setAttribute('color', new Float32BufferAttribute(colors, 3))
  const material = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.92 })
  const mesh = new InstancedMesh(shape, material, RING * 2 + BURST)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false

  const flame = new Object3D()
  const put = (i: number, x: number, y: number, z: number, width: number, height: number) => {
    flame.position.set(x, y, z)
    flame.scale.set(width, Math.max(height, 0.0001), width)
    flame.updateMatrix()
    mesh.setMatrixAt(i, flame.matrix)
  }

  /** `heat` is how high the burners are (0 to 1), `burst` how big the flames in the pan are. */
  const update = (time: number, heat: number, burst: number, pan: Vector3) => {
    for (let i = 0; i < RING * 2; i++) {
      const under = i < RING ? POT : PAN
      const turn = ((i % RING) / RING) * Math.PI * 2
      const flicker = 0.75 + 0.25 * Math.sin(time * 17 + i * 2.1) * Math.sin(time * 9 + i)
      put(i, under.x + Math.cos(turn) * 0.19, 0.965, under.z + Math.sin(turn) * 0.19, 0.085 * heat, 0.16 * heat * flicker)
    }
    for (let i = 0; i < BURST; i++) {
      const turn = i * 2.4
      const r = 0.045 * Math.sqrt(i) * 1.25
      const flicker = 0.7 + 0.3 * Math.sin(time * 14 + i * 1.7) * Math.cos(time * 8 + i * 3)
      put(RING * 2 + i, pan.x + Math.cos(turn) * r, pan.y + 0.03, pan.z + Math.sin(turn) * r, 0.3 * Math.min(burst * 1.6, 1), (1.25 - i * 0.075) * burst * flicker)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  return { mesh, update }
}

type Puff = { age: number; lasts: number; x: number; y: number; z: number; drift: number; size: number }

/** Steam: soft round dots that rise, grow and fade. The graphics chip draws each dot. */
export function makeSteam(count = 34) {
  const puffs: Puff[] = Array.from({ length: count }, () => ({ age: 1, lasts: 1, x: 0, y: -9, z: 0, drift: 0, size: 0 }))
  const at = new Float32BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage)
  const look = new Float32BufferAttribute(new Float32Array(count * 2), 2).setUsage(DynamicDrawUsage) // size, strength
  const shape = new BufferGeometry()
  shape.setAttribute('position', at)
  shape.setAttribute('look', look)
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { pixels: { value: 1000 } },
    vertexShader: `
      attribute vec2 look;
      uniform float pixels;
      varying float strength;
      void main() {
        strength = look.y;
        vec4 seen = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * seen;
        gl_PointSize = look.x * pixels / -seen.z;
      }`,
    fragmentShader: `
      varying float strength;
      void main() {
        float edge = 1.0 - smoothstep(0.0, 0.5, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(1.0, 0.98, 0.95, edge * edge * strength);
      }`,
  })
  const points = new Points(shape, material)
  points.frustumCulled = false
  let next = 0

  const puff = (from: Vector3, size = 0.3) => {
    Object.assign(puffs[next], {
      age: 0,
      lasts: 1.5 + Math.random(),
      x: from.x + (Math.random() - 0.5) * 0.2,
      y: from.y,
      z: from.z + (Math.random() - 0.5) * 0.15,
      drift: (Math.random() - 0.5) * 0.25,
      size,
    })
    next = (next + 1) % count
  }

  const update = (dt: number) => {
    puffs.forEach((p, i) => {
      p.age += dt
      const life = Math.min(p.age / p.lasts, 1)
      at.setXYZ(i, p.x + p.drift * life, p.y + life * 1.15, p.z)
      look.setXY(i, p.size * (0.5 + life * 1.6), 0.5 * Math.sin(Math.PI * life) * (1 - life * 0.4))
    })
    at.needsUpdate = true
    look.needsUpdate = true
  }
  return { points, puff, update, setPixels: (pixels: number) => (material.uniforms.pixels.value = pixels) }
}
