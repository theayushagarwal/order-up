import { CatmullRomCurve3, Color, Group, MeshBasicMaterial, Mesh, TubeGeometry, Vector3 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Pile } from './pile'
import { ball, box, COLORS as C, pill, ring, sheet, spun, STOPS, tube } from './shapes'

// The things in the kitchen that move. Each one is a Group that the scene turns or shifts.

/** Puts a pile inside a Group whose middle is the point it should turn around. */
function movable(pile: Pile, x = 0, y = 0, z = 0, castShadow = true): Group {
  const group = pile.build({ castShadow })
  group.position.set(x, y, z)
  return group
}

/* The two swing doors, hinged at the sides of the entrance. */
export function makeDoors(): [Group, Group] {
  const leaf = (side: number) => {
    const middle = side * -0.46
    const pile = new Pile()
      .add('matte', box(0.9, 1.75, 0.06, 0.03), C.red, [middle, 0, 0])
      .add('matte', box(0.7, 0.62, 0.075, 0.03), '#a81e30', [middle, -0.45, 0])
      .add('metal', ring(0.2, 0.028), C.brass, [middle, 0.4, 0.035])
      .add('glow', tube(0.19, 0.19, 0.066, 24), '#ffe3ab', [middle, 0.4, 0], [Math.PI / 2])
      .add('metal', box(0.12, 0.34, 0.08, 0.02), C.brass, [middle + side * -0.34, 0, 0.005])
    return movable(pile, STOPS.door + side * 0.94, 1.12, -1.56)
  }
  return [leaf(-1), leaf(1)]
}

/* Neon letters. Each letter is one or two bent tubes, drawn on a 2 by 3 grid. */
type Path = [number, number][]
const LETTERS: Record<string, Path[]> = {
  O: [[[1, 0], [0.2, 0.5], [0, 1.5], [0.2, 2.5], [1, 3], [1.8, 2.5], [2, 1.5], [1.8, 0.5], [1, 0]]],
  R: [[[0, 0], [0, 1.5], [0, 2.9], [1, 3], [1.75, 2.75], [1.75, 1.85], [1, 1.55], [0.15, 1.5]], [[0.9, 1.5], [1.4, 0.75], [1.9, 0]]],
  D: [[[0, 0.1], [0, 1.5], [0, 2.9], [0.9, 2.9], [1.8, 2.3], [2, 1.5], [1.8, 0.7], [0.9, 0.1], [0.1, 0.05]]],
  E: [[[1.7, 3], [0.9, 3], [0.1, 2.9], [0, 1.5], [0.1, 0.1], [0.9, 0], [1.7, 0]], [[0.1, 1.55], [0.75, 1.55], [1.4, 1.55]]],
  U: [[[0, 3], [0, 1.6], [0.2, 0.4], [1, 0], [1.8, 0.4], [2, 1.6], [2, 3]]],
  P: [[[0, 0], [0, 1.5], [0, 2.9], [1, 3], [1.75, 2.75], [1.75, 1.75], [1, 1.35], [0.15, 1.3]]],
}

export function makeSign() {
  const unit = 0.112
  const tubes = [...'ORDER UP'].flatMap((letter, i) =>
    (LETTERS[letter] ?? []).map((path) => {
      const left = -1.04 + i * 0.29 - (i > 5 ? 0.1 : 0)
      const points = path.map(([x, y]) => new Vector3(left + x * unit * 0.92, (y - 1.5) * unit, 0))
      return new TubeGeometry(new CatmullRomCurve3(points, false, 'centripetal'), 22, 0.024, 6)
    }),
  )
  const light = new MeshBasicMaterial({ color: '#ffe9a8' })
  const sign = new Mesh(mergeGeometries(tubes), light)
  sign.position.set(STOPS.door, 3, -1.57)
  const on = new Color('#ffeeb0')
  const off = new Color('#5a5f9c')
  return { sign, shine: (power: number) => light.color.copy(off).lerp(on, power) }
}

/* Paper tickets that hang from the rail, one for each waiting order. */
export const MAX_TICKETS = 7
export const ticketSlot = (i: number) => new Vector3(STOPS.rail - 0.99 + i * 0.33, 2.19, 0.4)

export function makeTicket(): Group {
  const pile = new Pile()
    .add('matte', box(0.27, 0.42, 0.006, 0.003), '#fffdf8', [0, -0.21, 0])
    .add('matte', sheet(0.27, 0.07), C.red, [0, -0.045, 0.004])
  for (let i = 0; i < 4; i++) pile.add('matte', sheet(i % 2 ? 0.14 : 0.2, 0.014), C.ink, [i % 2 ? -0.03 : 0, -0.14 - i * 0.06, 0.004])
  return movable(pile)
}

/* What stands on the stove. */
export const POT = new Vector3(STOPS.stove - 0.58, 1.02, 0.3)
export const PAN = new Vector3(STOPS.stove + 0.5, 1.03, 0.22)

export function makePot() {
  const pot = movable(
    new Pile()
      .add('metal', spun([[0, 0], [0.21, 0], [0.23, 0.03], [0.23, 0.26], [0.245, 0.27], [0.215, 0.27], [0.21, 0.05]]), C.steel)
      .add('glossy', tube(0.212, 0.212, 0.01, 24), '#e2622f', [0, 0.215, 0])
      .add('metal', pill(0.018, 0.08), C.steel, [-0.26, 0.2, 0], [Math.PI / 2])
      .add('metal', pill(0.018, 0.08), C.steel, [0.26, 0.2, 0], [Math.PI / 2]),
    POT.x, POT.y, POT.z,
  )
  const ladle = movable(new Pile().add('matte', pill(0.014, 0.4), C.wood, [0, 0.2, 0]).add('matte', ball(0.045, 10), C.wood, [0, 0, 0], [], [1, 0.5, 1]))
  return { pot, ladle }
}

/** The pan's middle is the point it tilts around. Its handle points back to the chef. */
export function makePan(): Group {
  return movable(
    new Pile()
      .add('metal', spun([[0, 0], [0.2, 0], [0.25, 0.075], [0.262, 0.078], [0.24, 0.06], [0.19, 0.014], [0, 0.012]], 28), '#3a3540')
      .add('matte', pill(0.02, 0.26), C.woodDark, [-0.1, 0.075, -0.37], [Math.PI / 2 - 0.12, 0.26, 0]),
    PAN.x, PAN.y, PAN.z,
  )
}
export const PAN_HANDLE = new Vector3(-0.14, 0.1, -0.5) // from the pan's middle

export function makeVegetables(): Group[] {
  const colors = ['#e2372f', '#f7c948', '#5fae55', '#f08a35', '#e2372f', '#5fae55', '#f7c948', '#f08a35']
  return colors.map((color, i) => movable(new Pile().add('glossy', i % 2 ? box(0.07, 0.04, 0.05, 0.015) : ball(0.036, 8), color), 0, 0, 0, false))
}

/* The plates on the pass. All dishes are vegetarian. */
export const MAX_PLATES = 5
export const plateSlot = (i: number) => new Vector3(STOPS.pass - 0.9 + i * 0.4, 0.955, i % 2 ? 0.1 : 0.5)

const DISHES: ((plate: Pile) => void)[] = [
  // Dosa, rolled into a cone, with two chutneys
  (plate) => {
    plate.add('matte', tube(0.012, 0.085, 0.3, 18), '#dd9a45', [0.01, 0.09, -0.03], [0, 0.4, Math.PI / 2 - 0.12])
    plate.add('glossy', ball(0.035, 10), '#f4f0df', [-0.07, 0.03, 0.09], [], [1, 0.5, 1])
    plate.add('glossy', ball(0.035, 10), '#5fae55', [0.02, 0.03, 0.1], [], [1, 0.5, 1])
  },
  // Idli
  (plate) => {
    for (const [x, z] of [[-0.06, 0.02], [0.06, 0.03], [0, -0.06]]) plate.add('matte', ball(0.07, 14), '#fffdf5', [x, 0.045, z], [], [1, 0.5, 1])
    plate.add('matte', ball(0.012, 6), C.leafDark, [0, 0.085, 0.01], [], [2, 0.6, 1])
  },
  // Pasta with a tomato on top
  (plate) => {
    for (let i = 0; i < 6; i++) plate.add('glossy', ring(0.085 - i * 0.008, 0.014), '#f3cd6a', [0, 0.03 + i * 0.014, 0], [Math.PI / 2 + Math.sin(i * 2) * 0.25, Math.cos(i * 3) * 0.25, i])
    plate.add('glossy', ball(0.045, 10), '#d9382b', [0, 0.125, 0], [], [1.1, 0.6, 1.1])
    plate.add('matte', ball(0.02, 6), C.leaf, [0.015, 0.155, 0.01], [], [1.5, 0.4, 1])
  },
  // A slice of cake
  (plate) => {
    plate.add('matte', tube(0.13, 0.13, 0.045, 3), '#7a4a2b', [0, 0.035, 0])
    plate.add('matte', tube(0.13, 0.13, 0.02, 3), C.cream, [0, 0.068, 0])
    plate.add('matte', tube(0.13, 0.13, 0.045, 3), '#7a4a2b', [0, 0.1, 0])
    plate.add('glossy', tube(0.133, 0.133, 0.02, 3), C.pink, [0, 0.13, 0])
    plate.add('glossy', ball(0.03, 10), C.red, [0, 0.16, 0.02])
  },
  // Samosas
  (plate) => {
    for (const [x, z, turn] of [[-0.06, 0.03, 0.4], [0.07, 0.02, 1.3], [0, -0.05, 2.2]]) plate.add('matte', tube(0.004, 0.085, 0.12, 3), '#d48a3c', [x, 0.07, z], [0, turn, 0])
    plate.add('glossy', ball(0.03, 8), C.red, [0.01, 0.03, 0.1], [], [1, 0.5, 1])
  },
]

export function makePlate(dish: number): Group {
  const pile = new Pile().add('glossy', spun([[0, 0], [0.1, 0], [0.18, 0.022], [0.182, 0.028], [0.1, 0.012], [0, 0.01]], 26), dish % 2 ? C.yellow : C.white)
  DISHES[dish % DISHES.length](pile)
  const plate = movable(pile)
  plate.scale.setScalar(1.25)
  return plate
}

export const makeCloche = () =>
  movable(new Pile().add('metal', spun([[0.18, 0], [0.175, 0.05], [0.14, 0.12], [0.075, 0.165], [0, 0.18]], 26), C.steel).add('metal', ball(0.022, 10), C.brass, [0, 0.195, 0]))

export const makeTray = () => movable(new Pile().add('metal', spun([[0, 0], [0.24, 0], [0.26, 0.02], [0.268, 0.02], [0.245, -0.012], [0, -0.012]], 28), C.brass))

export function makeBell(): Group {
  return movable(
    new Pile()
      .add('matte', tube(0.085, 0.095, 0.025, 20), C.dark)
      .add('metal', spun([[0.082, 0.02], [0.075, 0.06], [0.04, 0.09], [0, 0.095]], 20), C.brass)
      .add('metal', ball(0.014, 8), C.steel, [0, 0.11, 0]),
    STOPS.pass + 1.02, 0.96, 0.5,
  )
}

/* The clock's hands, showing the real time. */
export function makeClockHands() {
  const hand = (length: number, width: number, z: number) =>
    movable(new Pile().add('matte', box(width, length, 0.012, 0.005), C.ink, [0, length / 2 - 0.03, 0]), STOPS.pass, 3.05, z, false)
  const hours = hand(0.17, 0.03, -1.645)
  const minutes = hand(0.25, 0.02, -1.63)
  const setTime = (now: Date) => {
    minutes.rotation.z = (-now.getMinutes() / 60) * Math.PI * 2
    hours.rotation.z = (-((now.getHours() % 12) + now.getMinutes() / 60) / 12) * Math.PI * 2
  }
  return { hands: [hours, minutes], setTime }
}

/** The warning lamp above the stove. It turns when an order is late. */
export function makeAlarm(): Group {
  return movable(
    new Pile()
      .add('matte', tube(0.12, 0.13, 0.05, 18), C.dark, [0, -0.09, 0])
      .add('glow', ball(0.1, 16), '#ff3b30')
      .add('glow', box(0.03, 0.1, 0.22, 0.01), '#ffd0c8'),
    STOPS.stove + 1.35, 2.62, -1.5, false,
  )
}
