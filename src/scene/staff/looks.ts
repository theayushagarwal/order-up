import type { Parts } from '../parts'
import { ball, box, pill, ring, spun, tube } from '../shapes'
import { addCuff, addLeg, addSleeve, addTorso, type Look } from './Person'

const WHITE = '#f1ede4'
const HAIR = '#1c1413'
const BOTTLE = '#1f4a3e'

/** An apron: the front half of a wide tube, so it wraps around the hips. */
function addApron(parts: Parts, color: string, build = 1, bib = false) {
  parts
    .add('cloth', spun([[0.19, -0.5], [0.176, -0.2], [0.162, 0.02], [0.158, 0.1]], 32), { size: [build, 1, 0.74 * build], color })
    .add('cloth', ring(0.158, 0.008), { at: [0, 0.095, 0], turn: [Math.PI / 2, 0, 0], size: [build, 0.73 * build, 1], color })
    .add('cloth', box(0.05, 0.03, 0.02, 0.008), { at: [0.03 * build, 0.09, 0.118 * build], color })
  if (bib) parts.add('cloth', box(0.2, 0.28, 0.012, 0.005), { at: [0, 0.23, 0.119 * build], turn: [0.06, 0, 0], color })
}

const addBrows = (parts: Parts, color: string) => {
  for (const side of [-1, 1]) parts.add('matte', pill(0.0042, 0.026, 8), { at: [side * 0.034, 0.149, 0.0935], turn: [0, side * 0.3, Math.PI / 2 - side * 0.14], color })
}

/** The head chef: double-breasted white jacket, red scarf, tall hat, moustache. */
export const CHEF: Look = {
  skin: '#9a6142',
  body: (parts) => {
    const build = 1.13
    addTorso(parts, WHITE, build)
    addApron(parts, '#e6e0d4', build)
    // The jacket's front flap and its two rows of buttons.
    parts.add('cloth', box(0.15, 0.36, 0.012, 0.005), { at: [0.02, 0.29, 0.131], turn: [0.02, 0, 0], color: '#f6f3ec' })
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) parts.add('ceramic', ball(0.0085, 10), { at: [0.02 + side * 0.055, 0.15 + i * 0.085, 0.139], size: [1, 1, 0.6], color: '#2a2c33' })
    }
    parts
      .add('cloth', ring(0.062, 0.02), { at: [0, 0.545, 0.004], turn: [Math.PI / 2 - 0.15, 0, 0], color: '#a8242c' })
      .add('cloth', ball(0.022, 12), { at: [0.012, 0.525, 0.078], color: '#a8242c' })
      .add('cloth', box(0.03, 0.07, 0.012, 0.005), { at: [0.022, 0.485, 0.096], turn: [0.35, 0, 0.25], color: '#a8242c' })
  },
  head: (parts) => {
    // Hat: a straight band and a full, pleated top.
    parts.add('cloth', tube(0.102, 0.097, 0.085, 32), { at: [0, 0.232, -0.008], color: WHITE })
    parts.add('cloth', spun([[0.1, 0], [0.118, 0.03], [0.14, 0.085], [0.138, 0.125], [0.1, 0.15], [0, 0.155]], 32), { at: [0, 0.265, -0.008], color: WHITE })
    for (let i = 0; i < 14; i++) {
      const turn = (i / 14) * Math.PI * 2
      parts.add('cloth', pill(0.011, 0.085, 8), { at: [Math.sin(turn) * 0.126, 0.335, Math.cos(turn) * 0.126 - 0.008], turn: [Math.cos(turn) * 0.18, 0, -Math.sin(turn) * 0.18], color: '#faf7f0' })
    }
    parts.add('matte', ball(0.098, 24), { at: [0, 0.135, -0.022], size: [0.96, 0.98, 0.96], color: HAIR })
    addBrows(parts, HAIR)
    for (const side of [-1, 1]) parts.add('matte', pill(0.0085, 0.034, 10), { at: [side * 0.021, 0.073, 0.099], turn: [0, side * 0.35, Math.PI / 2 + side * 0.3], color: HAIR })
  },
  sleeve: (parts) => addSleeve(parts, WHITE),
  cuff: (parts) => addCuff(parts, WHITE),
  leg: (parts) => addLeg(parts, '#2b2e33', '#151515'),
}

/** The cook at the prep counter: green jacket, tied-up hair under a band. */
export const COOK: Look = {
  skin: '#b87f5c',
  body: (parts) => {
    addTorso(parts, '#e9e4d9', 0.97)
    addApron(parts, BOTTLE, 0.97, true)
    for (const side of [-1, 1]) parts.add('cloth', box(0.022, 0.24, 0.008), { at: [side * 0.075, 0.44, 0.085], turn: [0.55, 0, side * -0.12], color: BOTTLE })
  },
  head: (parts) => {
    parts
      .add('matte', ball(0.104, 26), { at: [0, 0.15, -0.016], size: [0.95, 1.06, 1], color: HAIR })
      .add('matte', ball(0.045, 18), { at: [0, 0.235, -0.07], color: HAIR })
      .add('cloth', ring(0.096, 0.014), { at: [0, 0.186, -0.004], turn: [Math.PI / 2 - 0.22, 0, 0], size: [0.95, 1.06, 1.3], color: '#b5532f' })
    addBrows(parts, HAIR)
  },
  sleeve: (parts) => addSleeve(parts, '#e9e4d9'),
  cuff: (parts) => addCuff(parts, '#e9e4d9'),
  leg: (parts) => addLeg(parts, '#33373b', '#1a1a1a'),
}

/** The waiter: white shirt, green waistcoat, bow tie, long dark apron. */
export const WAITER: Look = {
  skin: '#a8704d',
  body: (parts) => {
    addTorso(parts, BOTTLE, 1)
    parts
      .add('cloth', spun([[0.19, -0.52], [0.178, -0.2], [0.161, 0.04]], 32), { size: [1, 1, 0.72], color: '#26282b' })
      // The shirt shows in the waistcoat's opening.
      .add('cloth', canvasFront(), { at: [0, 0.43, 0.082], turn: [-0.24, 0, Math.PI], color: WHITE })
      .add('cloth', ring(0.06, 0.013), { at: [0, 0.546, 0.002], turn: [Math.PI / 2 - 0.12, 0, 0], color: WHITE })
      .add('cloth', ball(0.01, 10), { at: [0, 0.527, 0.077], color: '#15171a' })
    for (const side of [-1, 1]) {
      parts.add('cloth', tube(0.006, 0.019, 0.04, 10), { at: [side * 0.024, 0.527, 0.073], turn: [0, 0, side * (Math.PI / 2)], size: [1, 1, 0.6], color: '#15171a' })
    }
    for (let i = 0; i < 3; i++) parts.add('brass', ball(0.006, 8), { at: [0, 0.14 + i * 0.07, 0.108 + i * 0.003], color: '#e0b878' })
  },
  head: (parts) => {
    parts
      .add('matte', ball(0.103, 26), { at: [0, 0.158, -0.018], size: [0.95, 1.02, 1], color: HAIR })
      .add('matte', ball(0.06, 20), { at: [-0.02, 0.232, 0.034], size: [1.35, 0.55, 0.95], color: HAIR })
      .add('matte', ball(0.045, 16), { at: [0.05, 0.226, 0.03], size: [1, 0.55, 0.9], color: HAIR })
    addBrows(parts, HAIR)
  },
  sleeve: (parts) => addSleeve(parts, WHITE),
  cuff: (parts) => addCuff(parts, WHITE),
  leg: (parts) => addLeg(parts, '#1f2124', '#0f0f0f'),
}

/** A flat triangle with soft edges. */
const canvasFront = () => tube(0.075, 0.004, 0.17, 3).scale(1, 1, 0.3)
