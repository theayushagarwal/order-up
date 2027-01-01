import type { Parts } from './parts'
import { ball, box, ring, spun, tube } from './shapes'

// The finished dishes on the pass. All of them are vegetarian.

export const addPlate = (parts: Parts) =>
  parts.add('ceramic', spun([[0, 0], [0.075, 0], [0.085, 0.006], [0.135, 0.018], [0.137, 0.022], [0.084, 0.011], [0, 0.009]], 36), { color: '#f2efe8' })

const dosa = (parts: Parts) => {
  addPlate(parts)
  parts
    .add('matte', tube(0.03, 0.036, 0.25, 20), { at: [0, 0.045, -0.018], turn: [0, 0.35, Math.PI / 2], color: '#c9863b' })
    .add('matte', tube(0.0315, 0.0375, 0.09, 20), { at: [0.03, 0.045, -0.028], turn: [0, 0.35, Math.PI / 2], color: '#a8652a' })
    .add('ceramic', spun([[0, 0], [0.026, 0.004], [0.031, 0.022], [0.027, 0.022], [0, 0.014]], 20), { at: [-0.045, 0.012, 0.062], color: '#f2efe8' })
    .add('ceramic', ball(0.024, 12), { at: [-0.045, 0.026, 0.062], size: [1, 0.3, 1], color: '#eef0dc' })
    .add('ceramic', spun([[0, 0], [0.026, 0.004], [0.031, 0.022], [0.027, 0.022], [0, 0.014]], 20), { at: [0.03, 0.012, 0.068], color: '#f2efe8' })
    .add('ceramic', ball(0.024, 12), { at: [0.03, 0.026, 0.068], size: [1, 0.3, 1], color: '#b9482c' })
}

const pasta = (parts: Parts) => {
  addPlate(parts)
  for (let i = 0; i < 9; i++) {
    parts.add('ceramic', ring(0.058 - (i % 3) * 0.013, 0.0055), {
      at: [Math.sin(i * 2.4) * 0.012, 0.018 + i * 0.0055, Math.cos(i * 2.4) * 0.012],
      turn: [Math.PI / 2 + Math.sin(i * 2) * 0.35, Math.cos(i * 3) * 0.35, i],
      color: i % 2 ? '#e6c06a' : '#dcae55',
    })
  }
  parts.add('ceramic', ball(0.038, 16), { at: [0, 0.062, 0], size: [1, 0.5, 1], color: '#b2371f' })
  for (const turn of [0.3, 2.3, 4.2]) parts.add('matte', ball(0.016, 10), { at: [Math.cos(turn) * 0.012, 0.083, Math.sin(turn) * 0.012], turn: [0.4, turn, 0.3], size: [1.3, 0.2, 0.7], color: '#3f7d3c' })
}

const thali = (parts: Parts) => {
  parts.add('steel', spun([[0, 0], [0.14, 0], [0.146, 0.018], [0.142, 0.018], [0.136, 0.005], [0, 0.004]], 36), { color: '#e6ebea' })
  parts.add('matte', ball(0.046, 18), { at: [0.0, 0.016, 0.055], size: [1, 0.5, 0.8], color: '#f3ead2' })
  const bowls: [number, string][] = [[2.5, '#d98a2b'], [3.5, '#8c2f1d'], [4.5, '#4f8040'], [5.5, '#efe7d3']]
  for (const [turn, color] of bowls) {
    const at: [number, number, number] = [Math.cos(turn) * 0.088, 0.005, Math.sin(turn) * 0.088]
    parts
      .add('steel', spun([[0, 0], [0.028, 0], [0.034, 0.028], [0.031, 0.028], [0, 0.01]], 22), { at, color: '#dfe5e4' })
      .add('ceramic', ball(0.029, 14), { at: [at[0], 0.027, at[2]], size: [1, 0.18, 1], color })
  }
}

const samosas = (parts: Parts) => {
  addPlate(parts)
  for (const [x, z, turn] of [[-0.04, 0.012, 0.4], [0.045, 0.018, 1.5], [0.004, -0.045, 2.6]]) {
    parts.add('matte', tube(0.004, 0.05, 0.072, 3), { at: [x, 0.045, z], turn: [0, turn, 0], size: [1, 1, 0.85], color: '#c07f35' })
  }
  parts.add('ceramic', ball(0.022, 12), { at: [0.0, 0.016, 0.07], size: [1.2, 0.35, 1], color: '#4d7a35' })
}

const cake = (parts: Parts) => {
  addPlate(parts)
  for (const [y, h, color] of [[0.026, 0.026, '#5d3320'], [0.043, 0.008, '#f1dfc0'], [0.06, 0.026, '#5d3320'], [0.078, 0.01, '#3a1d12']] as const) {
    parts.add('matte', tube(0.082, 0.082, h, 3), { at: [0, y, 0.005], turn: [0, 0.5, 0], size: [1, 1, 0.75], color })
  }
  parts.add('ceramic', ball(0.014, 12), { at: [0, 0.094, 0.005], color: '#a31f2b' })
}

export const DISHES = [dosa, thali, pasta, cake, samosas]

export const addCloche = (parts: Parts) =>
  parts
    .add('steel', spun([[0.142, 0], [0.145, 0.006], [0.134, 0.05], [0.1, 0.098], [0.05, 0.122], [0, 0.126]], 40), { color: '#f2f5f5' })
    .add('brass', ball(0.013, 14), { at: [0, 0.137, 0], color: '#e0b878' })

export const addTray = (parts: Parts) =>
  parts.add('steel', spun([[0, 0], [0.17, 0], [0.182, 0.012], [0.186, 0.012], [0.172, -0.006], [0, -0.006]], 40), { color: '#dfe5e4' })

export const addBell = (parts: Parts) =>
  parts
    .add('iron', tube(0.052, 0.056, 0.014, 28), { at: [0, 0.007, 0], color: '#17130f' })
    .add('brass', spun([[0.049, 0.016], [0.046, 0.036], [0.03, 0.055], [0.008, 0.06], [0, 0.06]], 32), { color: '#eec27e' })
    .add('steel', tube(0.006, 0.006, 0.014, 12), { at: [0, 0.066, 0] })

/** A paper ticket on the rail. */
export const addTicket = (parts: Parts) => {
  parts.add('matte', box(0.105, 0.19, 0.002), { at: [0, -0.095, 0], color: '#fbf8ef' })
  parts.add('matte', box(0.105, 0.03, 0.003), { at: [0, -0.02, 0], color: '#b3202c' })
  for (let i = 0; i < 5; i++) parts.add('matte', box(i % 2 ? 0.05 : 0.08, 0.005, 0.003), { at: [i % 2 ? -0.015 : 0, -0.058 - i * 0.024, 0], color: '#232c73' })
}
