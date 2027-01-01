import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { useOrderStore } from '../store/useOrderStore'
import { addCounter } from './counter'
import { addTicket } from './dishes'
import { COUNTER_TOP as TOP, STATION_X } from './layout'
import { Model } from './Model'
import { calm } from './motion'
import type { Parts } from './parts'
import { PendantLamps } from './PendantLamps'
import { ball, box, spun, tube } from './shapes'
import { signals } from './signals'
import { StationTarget } from './StationTarget'
import { Cook } from './staff/Cook'
import { useKitchenEvent } from './useKitchenEvent'

const LAMPS = [-0.72, 0.62]
export const MAX_TICKETS = 8
export const RAIL = { y: 1.6, z: 0.2 }
export const ticketX = (i: number) => 0.06 + i * 0.13

/** Where new orders arrive: chopping boards, vegetables and the ticket rail. */
export function PrepStation() {
  return (
    <group position={[STATION_X.todo, 0, 0]}>
      <Model build={addPrep} />
      <Cook />
      <Tickets />
      <PendantLamps stage="todo" places={LAMPS} />
      <StationTarget stage="todo" />
    </group>
  )
}

/** One paper ticket for each order in To Do. They hang like small pendulums. */
function Tickets() {
  const count = useOrderStore((state) => Math.min(state.kitchen.columns.todo.length, MAX_TICKETS))
  const group = useRef<Group>(null)
  const swings = useRef(Array.from({ length: MAX_TICKETS }, () => ({ turn: 0, speed: 0 })))

  useKitchenEvent('new', () => swings.current.forEach((swing, i) => (swing.speed += 5 + (i % 3) * 1.5)))

  useFrame(({ clock }, delta) => {
    const dt = calm(delta)
    group.current?.children.forEach((ticket, i) => {
      ticket.visible = !(signals.carryingTicket.current && i === count - 1)
      const swing = swings.current[i]
      const breeze = Math.sin(clock.elapsedTime * 1.3 + i * 0.8) * 0.9
      swing.speed += (-swing.turn * 60 - swing.speed * 2.6 + breeze) * dt
      swing.turn += swing.speed * dt
      ticket.rotation.x = swing.turn
    })
  })

  return (
    <group ref={group}>
      {Array.from({ length: count }, (_, i) => (
        <group key={i} position={[ticketX(i), RAIL.y, RAIL.z + 0.016]}>
          <Model build={addTicket} />
        </group>
      ))}
    </group>
  )
}

function addPrep(parts: Parts) {
  addCounter(parts, 'steel')
  addRail(parts)
  addBoard(parts)
  addVegetables(parts)
  addContainers(parts)
}

function addRail(parts: Parts) {
  const middle = ticketX(3.5)
  parts.add('steel', box(1.14, 0.035, 0.022, 0.006), { at: [middle, RAIL.y, RAIL.z], color: '#dfe5e4' })
  for (const side of [-1, 1]) {
    parts
      .add('steel', tube(0.01, 0.01, RAIL.y - TOP, 12), { at: [middle + side * 0.55, TOP + (RAIL.y - TOP) / 2, RAIL.z], color: '#cfd6d5' })
      .add('steel', tube(0.032, 0.036, 0.012, 20), { at: [middle + side * 0.55, TOP + 0.006, RAIL.z], color: '#cfd6d5' })
  }
}

function addBoard(parts: Parts) {
  // End-grain board with a rubber foot at each corner.
  parts.add('wood', box(0.52, 0.035, 0.34, 0.01), { at: [-0.5, TOP + 0.026, -0.16], color: '#c98f58' })
  for (const [x, z] of [[-0.72, -0.3], [-0.28, -0.3], [-0.72, -0.02], [-0.28, -0.02]]) parts.add('iron', tube(0.014, 0.014, 0.01, 10), { at: [x, TOP + 0.005, z], color: '#15110d' })
  // What is being cut: a carrot and its slices.
  parts.add('matte', tube(0.017, 0.008, 0.16, 14), { at: [-0.58, TOP + 0.061, -0.15], turn: [0, 0.1, Math.PI / 2 + 0.06], color: '#dd7426' })
  for (let i = 0; i < 11; i++) {
    parts.add('matte', tube(0.016, 0.016, 0.005, 14), {
      at: [-0.41 + (i % 4) * 0.032, TOP + 0.047 + Math.floor(i / 4) * 0.004, -0.2 + Math.floor(i / 4) * 0.04],
      turn: [Math.sin(i) * 0.3, 0, Math.cos(i * 2) * 0.3],
      color: '#e8862f',
    })
  }
  // A second board leans on the rail's foot, with herbs on top of a third.
  parts.add('wood', box(0.34, 0.025, 0.24, 0.008), { at: [0.96, TOP + 0.013, 0.16], turn: [0, 0.3, 0], color: '#9a6238' })
}

function addVegetables(parts: Parts) {
  const tomatoes: [number, number, number][] = [[-1.06, 0.16, 0.042], [-0.97, 0.22, 0.038], [-1.0, 0.1, 0.036], [-0.9, 0.14, 0.04]]
  for (const [x, z, r] of tomatoes) {
    parts.add('ceramic', ball(r, 20), { at: [x, TOP + r * 0.86, z], size: [1, 0.86, 1], color: '#b8261b' })
    for (let leaf = 0; leaf < 5; leaf++) {
      parts.add('matte', ball(0.012, 8), { at: [x + Math.cos(leaf * 1.26) * 0.011, TOP + r * 1.7, z + Math.sin(leaf * 1.26) * 0.011], turn: [0, -leaf * 1.26, 0], size: [1.4, 0.2, 0.4], color: '#476b2d' })
    }
  }
  // Peppers
  for (const [x, z, color] of [[-0.62, 0.23, '#d9a21f'], [-0.5, 0.26, '#4b7a2c']] as const) {
    for (let lobe = 0; lobe < 4; lobe++) parts.add('ceramic', ball(0.03, 16), { at: [x + Math.cos(lobe * 1.57) * 0.017, TOP + 0.042, z + Math.sin(lobe * 1.57) * 0.017], size: [1, 1.4, 1], color })
    parts.add('matte', tube(0.005, 0.007, 0.028, 8), { at: [x, TOP + 0.092, z], turn: [0.2, 0, 0.2], color: '#3c5a22' })
  }
  // A bunch of herbs on the small board
  for (let i = 0; i < 16; i++) {
    parts.add('matte', ball(0.02, 8), { at: [0.93 + Math.sin(i * 2.4) * 0.07, TOP + 0.036 + (i % 3) * 0.008, 0.15 + Math.cos(i * 2.4) * 0.045], turn: [i, i * 2, 0], size: [1.3, 0.28, 0.8], color: i % 3 ? '#3f6f33' : '#56883f' })
  }
}

function addContainers(parts: Parts) {
  // Steel tubs with what is already cut, in a row at the cook's side.
  const fillings = ['#e2d7a6', '#a32a1e', '#55803a', '#d99a3a']
  fillings.forEach((color, i) => {
    const x = 0.14 + i * 0.2
    parts
      .add('steel', box(0.18, 0.09, 0.26, 0.012), { at: [x, TOP + 0.045, -0.22], color: '#d5dcdb' })
      .add('iron', box(0.155, 0.004, 0.235), { at: [x, TOP + 0.0905, -0.22], color: '#2a2c2b' })
    for (let bit = 0; bit < 14; bit++) {
      parts.add('matte', box(0.032, 0.02, 0.028, 0.006), {
        at: [x - 0.05 + (bit % 4) * 0.034, TOP + 0.096 + (bit % 3) * 0.006, -0.3 + Math.floor(bit / 4) * 0.055],
        turn: [bit, bit * 2, bit * 3],
        color,
      })
    }
  })
  // Two stacked mixing bowls
  for (const [y, r] of [[0, 0.11], [0.02, 0.105]]) {
    parts.add('steel', spun([[0.05, 0], [0.09, 0.03], [0.112, 0.085], [0.116, 0.087], [0.094, 0.028], [0, 0.005]], 36), { at: [-0.14, TOP + y, 0.2], size: r / 0.11, color: '#e3e8e7' })
  }
}
