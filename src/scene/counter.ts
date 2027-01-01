import { COUNTER_FRONT, COUNTER_TOP, STATION_WIDTH } from './layout'
import type { Parts } from './parts'
import { box, tube } from './shapes'

/** The island under every station: a steel worktop on a body with doors. */
export function addCounter(parts: Parts, front: 'steel' | 'wood') {
  const color = front === 'steel' ? '#c3cac9' : '#8b5a37'
  const bodyTop = COUNTER_TOP - 0.05
  parts
    .add('steel', box(STATION_WIDTH, 0.05, COUNTER_FRONT * 2, 0.014), { at: [0, COUNTER_TOP - 0.025, 0], color: '#dfe4e3' })
    .add('iron', box(STATION_WIDTH - 0.08, bodyTop - 0.1, 0.7), { at: [0, 0.1 + (bodyTop - 0.1) / 2, -0.01], color: '#1d2221' })
    .add('iron', box(STATION_WIDTH - 0.2, 0.1, 0.6), { at: [0, 0.05, -0.02], color: '#111413' })

  const doors = 4
  const step = (STATION_WIDTH - 0.1) / doors
  for (let i = 0; i < doors; i++) {
    const x = -STATION_WIDTH / 2 + 0.05 + step * (i + 0.5)
    parts
      .add(front, box(step - 0.018, 0.54, 0.03, 0.008), { at: [x, 0.39, 0.355], color })
      .add(front, box(step - 0.018, 0.17, 0.03, 0.008), { at: [x, 0.765, 0.355], color })
    for (const y of [0.8, 0.6]) addHandle(parts, x, y, 0.385, step * 0.5)
  }
}

export function addHandle(parts: Parts, x: number, y: number, z: number, width: number) {
  parts.add('brass', tube(0.008, 0.008, width, 10), { at: [x, y, z + 0.022], turn: [0, 0, Math.PI / 2], color: '#d9b273' })
  for (const side of [-1, 1]) {
    parts.add('brass', tube(0.006, 0.006, 0.03, 8), { at: [x + side * width * 0.42, y, z + 0.008], turn: [Math.PI / 2, 0, 0], color: '#d9b273' })
  }
}
