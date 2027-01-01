import { useCallback, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, type Group, type MeshBasicMaterial } from 'three'
import { useOrderStore } from '../store/useOrderStore'
import { addHandle } from './counter'
import { COUNTER_FRONT, COUNTER_TOP as TOP, STATION_WIDTH, STATION_X } from './layout'
import { Model } from './Model'
import { calm } from './motion'
import type { Parts } from './parts'
import { ball, box, canopy, pill, ring, spun, tube } from './shapes'
import { StationTarget } from './StationTarget'
import { Chef, PAN_HANDLE } from './staff/Chef'
import { Steam } from './Steam'
import { useKitchenEvent } from './useKitchenEvent'

const PAN = { restX: 0.3, restY: TOP + 0.05, restZ: -0.1 }
const POT = { x: -0.32, z: -0.1 }
const SPOON = { restX: POT.x, restY: TOP + 0.13, restZ: POT.z }
const FLAMES = [[POT.x, POT.z], [PAN.restX, PAN.restZ], [0.86, -0.1]]

/** Where orders are cooked. It is quiet until the first order is in progress. */
export function StoveStation() {
  const pan = useRef<Group>(null)
  const spoon = useRef<Group>(null)
  const burst = useRef(0) // jumps to 1 when an order starts, then fades

  useKitchenEvent('start', () => (burst.current = 1))
  useFrame((_, dt) => {
    burst.current = Math.max(0, burst.current - calm(dt) * 0.28)
  })
  const steam = useCallback(() => {
    const cooking = useOrderStore.getState().kitchen.columns.progress.length > 0
    return Math.min((cooking ? 0.3 : 0) + burst.current * 0.9, 1)
  }, [])

  return (
    <group position={[STATION_X.progress, 0, 0]}>
      <Model build={addRange} />
      <Model build={addHood} />
      <group ref={pan} position={[PAN.restX, PAN.restY, PAN.restZ]} userData={PAN}>
        <Model build={addPan} />
      </group>
      <group ref={spoon} position={[SPOON.restX, SPOON.restY, SPOON.restZ]} rotation={[-0.5, 0, -0.34]} userData={SPOON}>
        <Model build={addSpoon} />
      </group>
      <Chef pan={pan} spoon={spoon} />
      <GasFlames />
      <Steam from={[POT.x, TOP + 0.24, POT.z]} spread={0.1} amount={steam} />
      <Steam from={[PAN.restX, TOP + 0.1, PAN.restZ]} spread={0.1} amount={steam} />
      <StationTarget stage="progress" />
    </group>
  )
}

/** Small blue gas flames, lit while something cooks. All of them are one draw call each ring. */
function GasFlames() {
  const group = useRef<Group>(null)
  const heat = useRef(0)
  const material = useRef<MeshBasicMaterial>(null)

  useFrame(({ clock }, dt) => {
    const cooking = useOrderStore.getState().kitchen.columns.progress.length > 0
    heat.current = MathUtils.damp(heat.current, cooking ? 1 : 0, 4, calm(dt))
    group.current?.children.forEach((flame, i) => {
      flame.scale.y = heat.current * (0.85 + Math.sin(clock.elapsedTime * 23 + i * 2) * 0.15)
      flame.visible = heat.current > 0.02
    })
    if (material.current) material.current.opacity = 0.75 * heat.current
  })

  return (
    <group ref={group}>
      {FLAMES.map(([x, z]) => (
        <mesh key={x} position={[x, TOP + 0.012, z]}>
          <cylinderGeometry args={[0.088, 0.062, 0.034, 24, 1, true]} />
          <meshBasicMaterial ref={material} color="#5aa7ff" transparent opacity={0} side={2} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

function addRange(parts: Parts) {
  const bodyTop = TOP - 0.04
  parts
    .add('steel', box(STATION_WIDTH, 0.04, COUNTER_FRONT * 2, 0.012), { at: [0, TOP - 0.02, 0], color: '#dfe4e3' })
    .add('steel', box(STATION_WIDTH - 0.06, bodyTop - 0.12, 0.72, 0.01), { at: [0, 0.12 + (bodyTop - 0.12) / 2, 0], color: '#b4bcbb' })
    .add('iron', box(STATION_WIDTH - 0.2, 0.1, 0.6), { at: [0, 0.06, -0.02], color: '#111413' })
    // The sloped strip with the knobs
    .add('steel', box(STATION_WIDTH - 0.06, 0.13, 0.03, 0.008), { at: [0, 0.815, 0.375], turn: [-0.12, 0, 0], color: '#d9dfde' })
  for (let i = 0; i < 8; i++) {
    const x = -1.05 + i * 0.3
    parts
      .add('iron', tube(0.026, 0.03, 0.028, 24), { at: [x, 0.815, 0.402], turn: [Math.PI / 2 - 0.12, 0, 0], color: '#151515' })
      .add('brass', tube(0.0315, 0.0315, 0.006, 24), { at: [x, 0.814, 0.391], turn: [Math.PI / 2 - 0.12, 0, 0], color: '#d9b273' })
      .add('ceramic', box(0.004, 0.018, 0.003), { at: [x, 0.825, 0.4185], color: '#f4efe4' })
  }
  for (const side of [-1, 1]) addOven(parts, side * 0.6)

  // Cast-iron grates over the burners
  for (const x of [-0.86, POT.x, PAN.restX, 0.86]) {
    parts
      .add('iron', box(0.48, 0.008, 0.56, 0.003), { at: [x, TOP + 0.003, -0.04], color: '#1a1a1a' })
      .add('iron', tube(0.05, 0.058, 0.014, 24), { at: [x, TOP + 0.012, -0.1], color: '#26221d' })
      .add('brass', ring(0.045, 0.005), { at: [x, TOP + 0.02, -0.1], turn: [Math.PI / 2, 0, 0], color: '#b98d52' })
    for (let bar = 0; bar < 6; bar++) {
      const turn = (bar / 6) * Math.PI
      parts.add('iron', box(0.3, 0.012, 0.012, 0.004), { at: [x, TOP + 0.036, -0.1], turn: [0, turn, 0], color: '#161616' })
    }
    for (const dz of [-0.28, 0.2]) parts.add('iron', box(0.46, 0.014, 0.014, 0.004), { at: [x, TOP + 0.034, dz], color: '#161616' })
  }

  // The stock pot, its contents, and a lidded saucepan
  parts
    .add('steel', spun([[0, 0], [0.136, 0], [0.144, 0.01], [0.145, 0.185], [0.151, 0.19], [0.14, 0.192], [0.137, 0.02], [0, 0.018]], 40), { at: [POT.x, TOP + 0.043, POT.z], color: '#dfe6e5' })
    .add('ceramic', tube(0.137, 0.137, 0.004, 32), { at: [POT.x, TOP + 0.185, POT.z], color: '#a8431c' })
    .add('copper', spun([[0, 0], [0.096, 0], [0.102, 0.008], [0.103, 0.1], [0.107, 0.103]], 36), { at: [0.86, TOP + 0.043, -0.1], color: '#d68652' })
    .add('steel', spun([[0.108, 0], [0.1, 0.014], [0.04, 0.026], [0, 0.028]], 36), { at: [0.86, TOP + 0.147, -0.1], color: '#e3e9e8' })
    .add('brass', ball(0.014, 14), { at: [0.86, TOP + 0.187, -0.1], color: '#e0b878' })
    .add('iron', pill(0.0095, 0.17), { at: [1.045, TOP + 0.13, -0.05], turn: [0, -0.25, Math.PI / 2 + 0.08], color: '#1c1a18' })
  for (const side of [-1, 1]) parts.add('steel', ring(0.026, 0.006, Math.PI), { at: [POT.x + side * 0.146, TOP + 0.185, POT.z], turn: [0, 0, side * (-Math.PI / 2)], color: '#dfe6e5' })

  // Oil, salt and pepper, and a folded towel over the oven rail
  parts
    .add('ceramic', spun([[0, 0], [0.032, 0], [0.034, 0.12], [0.012, 0.165], [0.011, 0.2], [0, 0.2]], 24), { at: [-0.06, TOP, 0.28], color: '#6f7a1e' })
    .add('matte', tube(0.009, 0.011, 0.02, 12), { at: [-0.06, TOP + 0.21, 0.28], color: '#a87c4a' })
    .add('wood', spun([[0, 0], [0.024, 0], [0.018, 0.05], [0.022, 0.085], [0.012, 0.11], [0, 0.112]], 20), { at: [0.03, TOP, 0.3], color: '#5e3620' })
    .add('wood', spun([[0, 0], [0.024, 0], [0.018, 0.05], [0.022, 0.085], [0.012, 0.11], [0, 0.112]], 20), { at: [0.095, TOP, 0.27], color: '#d8b384' })
    .add('cloth', box(0.2, 0.26, 0.018, 0.008), { at: [-0.32, 0.55, 0.437], color: '#efe8da' })
    .add('cloth', box(0.202, 0.02, 0.02, 0.006), { at: [-0.32, 0.46, 0.437], color: '#a8242c' })
}

function addOven(parts: Parts, x: number) {
  parts
    .add('steel', box(1.1, 0.55, 0.03, 0.012), { at: [x, 0.42, 0.372], color: '#cfd6d5' })
    .add('ceramic', box(0.74, 0.27, 0.012, 0.004), { at: [x, 0.4, 0.388], color: '#171210' })
    .add('glow', box(0.68, 0.018, 0.003), { at: [x, 0.505, 0.3955], color: '#ff9a3c' })
  for (const y of [0.33, 0.42]) parts.add('steel', box(0.68, 0.004, 0.003), { at: [x, y, 0.3955], color: '#8d8378' })
  addHandle(parts, x, 0.645, 0.388, 0.9)
}

function addHood(parts: Parts) {
  const y = 2.12
  parts
    .add('copper', canopy([2.3, 1.0], [0.62, 0.46], 0.5), { at: [0, y + 0.3, -0.12], color: '#d9854f' })
    .add('copper', box(0.62, 1.6, 0.46, 0.01), { at: [0, y + 1.34, -0.12], color: '#d9854f' })
    .add('copper', box(2.34, 0.1, 1.04, 0.012), { at: [0, y, -0.12], color: '#c97541' })
    .add('brass', box(2.36, 0.018, 1.06, 0.005), { at: [0, y - 0.045, -0.12], color: '#e6be82' })
    .add('brass', box(2.36, 0.014, 1.06, 0.005), { at: [0, y + 0.052, -0.12], color: '#e6be82' })
    .add('brass', box(0.66, 0.02, 0.5, 0.005), { at: [0, y + 0.56, -0.12], color: '#e6be82' })
    .add('iron', box(2.2, 0.01, 0.92), { at: [0, y - 0.04, -0.12], color: '#2a2521' })
  for (const x of [-0.6, 0.6]) parts.add('glow', box(0.34, 0.006, 0.1), { at: [x, y - 0.048, 0.02], color: '#ffe0b0' })
  // Rivets along the front
  for (let i = 0; i < 13; i++) parts.add('brass', ball(0.008, 8), { at: [-1.08 + i * 0.18, y + 0.004, 0.402], color: '#e6be82' })
}

function addPan(parts: Parts) {
  parts.add('iron', spun([[0, 0], [0.118, 0], [0.15, 0.042], [0.154, 0.044], [0.147, 0.036], [0.115, 0.008], [0, 0.006]], 40), { color: '#24211f' })
  const [x, y, z] = PAN_HANDLE.toArray()
  parts.add('wood', pill(0.0115, 0.19), { at: [x * 0.78, y * 0.86, z * 0.78], turn: [Math.PI / 2 - 0.12, 0, -0.27], color: '#6b3f24' })
  // Vegetables in the pan
  const colors = ['#c5301f', '#e0a326', '#4f8238', '#d9782a', '#efe3b8']
  for (let i = 0; i < 22; i++) {
    const r = 0.022 * Math.sqrt(i)
    parts.add('ceramic', box(0.03, 0.014, 0.02, 0.005), { at: [Math.cos(i * 2.4) * r, 0.016 + (i % 3) * 0.006, Math.sin(i * 2.4) * r], turn: [i, i * 1.7, i * 0.6], color: colors[i % colors.length] })
  }
}

const addSpoon = (parts: Parts) =>
  parts
    .add('wood', tube(0.0065, 0.008, 0.34, 10), { at: [0, 0.17, 0], color: '#b9834e' })
    .add('wood', ball(0.026, 14), { at: [0, -0.01, 0], size: [1, 1.3, 0.35], color: '#b9834e' })
