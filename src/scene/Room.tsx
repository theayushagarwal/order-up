import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, CatmullRomCurve3, Color, MeshBasicMaterial, Object3D, TubeGeometry, Vector3, type Group, type InstancedMesh } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { STATION_WIDTH, STATION_X, WALL_Z } from './layout'
import { useMaterials } from './materials'
import { Model } from './Model'
import type { Parts } from './parts'
import { ball, box, pill, ring, sheet, spun, tube } from './shapes'
import { makeRandom } from './textures'
import { useDisposable } from './useDisposable'

const HALF_WIDTH = 8
const TILE = { w: 0.2, h: 0.1, top: 2.0 }

/** Everything around the stations: floor, glazed wall, shelves, door and sign. */
export function Room() {
  return (
    <>
      <Model build={addFloorAndWall} castShadow={false} />
      <WallTiles />
      <PlateStacks />
      <Model build={addShelves} castShadow={false} />
      <Model build={addDoor} castShadow={false} />
      <Sign />
      <Clock />
      <CounterShade />
    </>
  )
}

function addFloorAndWall(parts: Parts) {
  parts
    .add('floor', sheet(HALF_WIDTH * 2, 12), { at: [0, 0, WALL_Z + 6], turn: [-Math.PI / 2, 0, 0] })
    .add('plaster', sheet(HALF_WIDTH * 2, 3), { at: [0, TILE.top + 1.5, WALL_Z - 0.005], color: '#c9ad84' })
    .add('matte', sheet(HALF_WIDTH * 2, TILE.top + 0.1), { at: [0, TILE.top / 2, WALL_Z - 0.002], color: '#3a4a42' }) // the grout
    .add('brass', box(HALF_WIDTH * 2, 0.02, 0.02, 0.004), { at: [0, TILE.top + 0.012, WALL_Z + 0.008], color: '#d9b273' })
}

/**
 * Glazed tiles, each a little different in colour and angle, as if made by
 * hand. About 1500 tiles are drawn in a single call.
 */
function WallTiles() {
  const mesh = useRef<InstancedMesh>(null)
  const { ceramic } = useMaterials()
  const shape = useDisposable(() => plainColors(box(TILE.w - 0.007, TILE.h - 0.007, 0.012)))
  const columns = Math.ceil((HALF_WIDTH * 2) / TILE.w)
  const rows = Math.round(TILE.top / TILE.h)

  useLayoutEffect(() => {
    if (!mesh.current) return
    const random = makeRandom(31)
    const tile = new Object3D()
    const color = new Color()
    for (let i = 0; i < columns * rows; i++) {
      const row = Math.floor(i / columns)
      tile.position.set(-HALF_WIDTH + ((i % columns) + (row % 2) * 0.5) * TILE.w, (row + 0.5) * TILE.h, WALL_Z + 0.004)
      tile.rotation.set((random() - 0.5) * 0.035, (random() - 0.5) * 0.035, 0)
      tile.updateMatrix()
      mesh.current.setMatrixAt(i, tile.matrix)
      mesh.current.setColorAt(i, color.setHSL(0.435 + random() * 0.025, 0.4 + random() * 0.14, 0.13 + random() * 0.075))
    }
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [columns, rows])

  return <instancedMesh ref={mesh} args={[shape, ceramic, columns * rows]} receiveShadow dispose={null} />
}

/** The shared materials expect a colour in every corner, so this one is white. */
function plainColors(shape: ReturnType<typeof box>) {
  const white = new Float32Array(shape.attributes.position.count * 3).fill(1)
  shape.setAttribute('color', shape.attributes.position.clone().copyArray(white))
  return shape
}

const SHELVES = [
  { x: STATION_X.todo, y: 1.5 },
  { x: STATION_X.todo, y: 1.92 },
  { x: STATION_X.served, y: 1.42 },
  { x: STATION_X.served, y: 1.84 },
]

/** Stacks of plates on the right-hand shelves: one shape, drawn many times. */
function PlateStacks() {
  const mesh = useRef<InstancedMesh>(null)
  const { ceramic } = useMaterials()
  const shape = useDisposable(() => plainColors(spun([[0, 0], [0.07, 0], [0.112, 0.014], [0.113, 0.018], [0, 0.006]], 28)))
  const places = useMemo(() => {
    const stacks = [[-0.86, 1.42, 9], [-0.58, 1.42, 6], [-0.3, 1.42, 11], [0.3, 1.84, 7], [0.58, 1.84, 10]]
    return stacks.flatMap(([x, y, count]) => Array.from({ length: count }, (_, i) => [STATION_X.served + x, y + 0.02 + i * 0.0105, WALL_Z + 0.16]))
  }, [])

  useLayoutEffect(() => {
    if (!mesh.current) return
    const plate = new Object3D()
    places.forEach(([x, y, z], i) => {
      plate.position.set(x, y, z)
      plate.updateMatrix()
      mesh.current?.setMatrixAt(i, plate.matrix)
      mesh.current?.setColorAt(i, new Color(i % 5 === 4 ? '#c8d6cd' : '#efebe2'))
    })
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [places])

  return <instancedMesh ref={mesh} args={[shape, ceramic, places.length]} receiveShadow dispose={null} />
}

function addShelves(parts: Parts) {
  for (const { x, y } of SHELVES) {
    parts.add('wood', box(2.3, 0.035, 0.28, 0.006), { at: [x, y, WALL_Z + 0.155], color: '#8d5a35' })
    for (const side of [-0.85, 0.85]) {
      parts
        .add('brass', box(0.018, 0.13, 0.012), { at: [x + side, y - 0.08, WALL_Z + 0.022], color: '#d0a767' })
        .add('brass', box(0.018, 0.012, 0.22), { at: [x + side, y - 0.022, WALL_Z + 0.12], color: '#d0a767' })
    }
  }
  addJars(parts)
  addCrockery(parts)
  addPanRack(parts)
}

function addJars(parts: Parts) {
  const spices = ['#a2401f', '#d3a02c', '#6a4324', '#7d8a3d', '#c96d2c', '#e3d2a4', '#8a2a1f', '#c9a25a']
  spices.forEach((color, i) => {
    const x = STATION_X.todo - 0.95 + i * 0.155
    const tall = 0.11 + ((i * 5) % 3) * 0.03
    parts
      .add('ceramic', tube(0.046, 0.046, tall, 22), { at: [x, 1.52 + tall / 2, WALL_Z + 0.15], color })
      .add('steel', tube(0.048, 0.048, 0.022, 22), { at: [x, 1.53 + tall, WALL_Z + 0.15], color: '#cfd6d5' })
  })
  for (let i = 0; i < 3; i++) {
    parts.add('ceramic', spun([[0, 0], [0.05, 0], [0.078, 0.05], [0.072, 0.13], [0.04, 0.17], [0.046, 0.19], [0, 0.185]], 28), {
      at: [STATION_X.todo + 0.45 + i * 0.2, 1.52, WALL_Z + 0.15], color: ['#d9d2c2', '#2f5f52', '#b5683a'][i],
    })
  }
  // Oil bottles and a basket above
  for (let i = 0; i < 5; i++) {
    parts
      .add('ceramic', spun([[0, 0], [0.036, 0], [0.038, 0.15], [0.014, 0.21], [0.013, 0.26], [0, 0.26]], 22), { at: [STATION_X.todo - 0.9 + i * 0.12, 1.94, WALL_Z + 0.15], color: i % 2 ? '#3c5620' : '#6c2f1c' })
      .add('matte', tube(0.011, 0.012, 0.025, 10), { at: [STATION_X.todo - 0.9 + i * 0.12, 2.21, WALL_Z + 0.15], color: '#b08a58' })
  }
  parts.add('wood', spun([[0.1, 0], [0.13, 0.1], [0.136, 0.1], [0.108, -0.002]], 24), { at: [STATION_X.todo + 0.1, 1.945, WALL_Z + 0.16], size: [1.3, 1, 0.9], color: '#b98a55' })
  for (let i = 0; i < 7; i++) parts.add('matte', ball(0.045, 14), { at: [STATION_X.todo + 0.1 + Math.sin(i * 2.4) * 0.09, 2.04 + (i % 2) * 0.02, WALL_Z + 0.16 + Math.cos(i * 2.4) * 0.05], color: i % 2 ? '#c9a06a' : '#b58a55' })
}

function addCrockery(parts: Parts) {
  for (let i = 0; i < 5; i++) {
    // Cups in a row, and bowls stacked beside them
    parts.add('ceramic', spun([[0, 0], [0.03, 0], [0.042, 0.03], [0.045, 0.075], [0.042, 0.075], [0.036, 0.01], [0, 0.008]], 24), { at: [STATION_X.served + 0.12 + i * 0.13, 1.438, WALL_Z + 0.16], color: i % 2 ? '#2f5f52' : '#efebe2' })
    parts.add('ceramic', spun([[0, 0], [0.04, 0], [0.082, 0.04], [0.085, 0.05], [0.078, 0.045], [0, 0.008]], 28), { at: [STATION_X.served - 0.75, 1.858 + i * 0.016, WALL_Z + 0.16], color: '#b5683a' })
  }
  parts.add('copper', spun([[0, 0], [0.07, 0], [0.085, 0.06], [0.06, 0.13], [0.035, 0.15], [0.03, 0.17], [0, 0.17]], 30), { at: [STATION_X.served - 0.35, 1.858, WALL_Z + 0.16], color: '#cf8452' })
  parts.add('copper', pill(0.008, 0.07), { at: [STATION_X.served - 0.24, 1.95, WALL_Z + 0.16], turn: [0, 0, -0.9], color: '#cf8452' })
}

/** Copper pans and tools on a rail behind the chef. */
function addPanRack(parts: Parts) {
  const y = 1.86
  parts.add('brass', tube(0.01, 0.01, 2.3, 14), { at: [0, y, WALL_Z + 0.07], turn: [0, 0, Math.PI / 2], color: '#dcb577' })
  const pans: [number, number][] = [[-1.0, 0.13], [-0.66, 0.1], [0.62, 0.1], [0.98, 0.135]]
  for (const [x, r] of pans) {
    parts
      .add('copper', spun([[0, 0], [r * 0.9, 0], [r, 0.05], [r * 1.02, 0.052], [r * 0.9, 0.008], [0, 0.006]], 36), { at: [x, y - 0.24 - r, WALL_Z + 0.03], turn: [Math.PI / 2, 0, 0], color: '#d6804a' })
      .add('iron', box(0.018, 0.22, 0.008, 0.003), { at: [x, y - 0.13, WALL_Z + 0.06], color: '#221d19' })
      .add('brass', ring(0.014, 0.003), { at: [x, y - 0.012, WALL_Z + 0.066], color: '#dcb577' })
  }
  for (let i = 0; i < 4; i++) {
    const x = -0.36 + i * 0.1
    parts.add('steel', tube(0.005, 0.005, 0.26, 8), { at: [x, y - 0.15, WALL_Z + 0.06] })
    parts.add('steel', ball(0.034, 14), { at: [x, y - 0.3, WALL_Z + 0.065], size: [1, i % 2 ? 1.3 : 0.9, i % 2 ? 0.16 : 0.6], color: '#dfe5e4' })
  }
}

/** The swing door to the dining room, with a round window. */
function addDoor(parts: Parts) {
  const x = -5.55
  parts
    .add('wood', box(1.2, 2.3, 0.08), { at: [x, 1.15, WALL_Z + 0.03], color: '#5b3822' })
    .add('steel', box(1.02, 2.16, 0.05, 0.01), { at: [x, 1.09, WALL_Z + 0.075], color: '#b9c1c0' })
    .add('brass', ring(0.17, 0.02), { at: [x, 1.58, WALL_Z + 0.102], color: '#dcb577' })
    .add('glow', tube(0.165, 0.165, 0.01, 36), { at: [x, 1.58, WALL_Z + 0.098], turn: [Math.PI / 2, 0, 0], color: '#ffce8f' })
    .add('brass', box(0.1, 0.3, 0.01, 0.003), { at: [x + 0.4, 1.1, WALL_Z + 0.104], color: '#dcb577' })
    .add('steel', box(1.0, 0.24, 0.008), { at: [x, 0.16, WALL_Z + 0.103], color: '#dfe5e4' })
}

/** A wall clock with the real time, because every order has a deadline. */
function Clock() {
  const hours = useRef<Group>(null)
  const minutes = useRef<Group>(null)
  useFrame(() => {
    const now = new Date()
    const minute = now.getMinutes() + now.getSeconds() / 60
    if (minutes.current) minutes.current.rotation.z = (-minute / 60) * Math.PI * 2
    if (hours.current) hours.current.rotation.z = (-((now.getHours() % 12) + minute / 60) / 12) * Math.PI * 2
  })
  return (
    <group position={[(STATION_X.progress + STATION_X.served) / 2, 1.62, WALL_Z + 0.03]}>
      <Model build={addClockFace} castShadow={false} />
      <group ref={hours}>
        <Model build={addHourHand} castShadow={false} />
      </group>
      <group ref={minutes}>
        <Model build={addMinuteHand} castShadow={false} />
      </group>
    </group>
  )
}

const addHourHand = (parts: Parts) => parts.add('matte', box(0.014, 0.1, 0.004), { at: [0, 0.04, 0.026], color: '#1c1712' })
const addMinuteHand = (parts: Parts) => parts.add('matte', box(0.009, 0.145, 0.004), { at: [0, 0.06, 0.032], color: '#1c1712' })

function addClockFace(parts: Parts) {
  parts
    .add('brass', ring(0.18, 0.016), { at: [0, 0, 0.012], color: '#dcb577' })
    .add('ceramic', tube(0.178, 0.178, 0.02, 48), { turn: [Math.PI / 2, 0, 0], color: '#f3eee2' })
    .add('brass', ball(0.01, 12), { at: [0, 0, 0.034], color: '#dcb577' })
  for (let i = 0; i < 12; i++) {
    const turn = (i / 12) * Math.PI * 2
    parts.add('matte', box(0.008, i % 3 ? 0.014 : 0.03, 0.003), { at: [Math.sin(turn) * 0.15, Math.cos(turn) * 0.15, 0.012], turn: [0, 0, -turn], color: '#1c1712' })
  }
}

/** Soft dark spots on the floor, so the counters stand on it and don't float. */
function CounterShade() {
  const { spot } = useMaterials()
  const shade = useDisposable(() => new MeshBasicMaterial({ map: spot, color: '#000000', transparent: true, opacity: 0.85, depthWrite: false }))
  return Object.values(STATION_X).map((x) => (
    <mesh key={x} material={shade} position={[x, 0.004, 0.02]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[STATION_WIDTH + 1.1, 2]} />
    </mesh>
  ))
}

/* The neon sign, two words on the tiles between the prep counter and the stove.
   Each letter is one or two bent tubes, drawn on a 2 by 3 grid. */
type Path = [number, number][]
const LETTERS: Record<string, Path[]> = {
  O: [[[1, 0], [0.2, 0.5], [0, 1.5], [0.2, 2.5], [1, 3], [1.8, 2.5], [2, 1.5], [1.8, 0.5], [1, 0]]],
  R: [[[0, 0], [0, 1.5], [0, 2.9], [1, 3], [1.75, 2.75], [1.75, 1.85], [1, 1.55], [0.15, 1.5]], [[0.9, 1.5], [1.4, 0.75], [1.9, 0]]],
  D: [[[0, 0.1], [0, 1.5], [0, 2.9], [0.9, 2.9], [1.8, 2.3], [2, 1.5], [1.8, 0.7], [0.9, 0.1], [0.1, 0.05]]],
  E: [[[1.7, 3], [0.9, 3], [0.1, 2.9], [0, 1.5], [0.1, 0.1], [0.9, 0], [1.7, 0]], [[0.1, 1.55], [0.75, 1.55], [1.4, 1.55]]],
  U: [[[0, 3], [0, 1.6], [0.2, 0.4], [1, 0], [1.8, 0.4], [2, 1.6], [2, 3]]],
  P: [[[0, 0], [0, 1.5], [0, 2.9], [1, 3], [1.75, 2.75], [1.75, 1.75], [1, 1.35], [0.15, 1.3]]],
}

const UNIT = 0.056

function Sign() {
  const { spot } = useMaterials()
  const neon = useDisposable(() => new MeshBasicMaterial({ color: '#ffb27a', toneMapped: false }))
  const halo = useDisposable(() => new MeshBasicMaterial({ map: spot, color: '#ff6a35', transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false }))
  const shape = useDisposable(() => {
    const words = [...wordTubes('ORDER', 0), ...wordTubes('UP', -0.235)]
    const all = mergeGeometries(words)
    words.forEach((part) => part.dispose())
    return all
  })
  return (
    <group position={[(STATION_X.todo + STATION_X.progress) / 2, 1.56, WALL_Z + 0.05]}>
      <mesh geometry={shape} material={neon} />
      <mesh material={halo} position={[0, -0.03, -0.02]} renderOrder={1}>
        <planeGeometry args={[1.5, 1.05]} />
      </mesh>
    </group>
  )
}

/** The tubes of one word, with its middle at x = 0. */
function wordTubes(word: string, y: number) {
  const left = -(word.length * 2.75 - 0.75) / 2
  return [...word].flatMap((letter, i) =>
    (LETTERS[letter] ?? []).map((path) => {
      const points = path.map(([px, py]) => new Vector3((left + i * 2.75 + px) * UNIT, y + py * UNIT, 0))
      return new TubeGeometry(new CatmullRomCurve3(points, false, 'centripetal'), 20, 0.0095, 8)
    }),
  )
}
