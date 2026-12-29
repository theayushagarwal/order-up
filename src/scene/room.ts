import { Group } from 'three'
import { Pile } from './pile'
import { ball, box, COLORS as C, pill, ring, sheet, spun, STOPS, tube } from './shapes'

const LEFT = -13.3
const RIGHT = 14
const BACK = -1.75

/**
 * Everything that never moves. Each part of the kitchen is its own pile, so the
 * parts outside the picture are skipped instead of drawn.
 */
export function makeRoom(): Group {
  const room = new Group()
  const build = (fill: (pile: Pile) => void, castShadow = true) => {
    const pile = new Pile()
    fill(pile)
    room.add(pile.build({ castShadow }))
  }
  build(floorAndWalls, false)
  build((pile) => entrance(pile, STOPS.door))
  build((pile) => fridge(pile, -4.25))
  build((pile) => prepIsland(pile, STOPS.rail))
  build((pile) => stove(pile, STOPS.stove))
  build((pile) => crates(pile, 4.25))
  build((pile) => pass(pile, STOPS.pass))
  return room
}

function floorAndWalls(room: Pile) {
  const tile = 0.7
  for (let ix = 0; LEFT + ix * tile < RIGHT; ix++) {
    for (let iz = 0; iz < 19; iz++) {
      const color = (ix + iz) % 2 ? '#f3e2cb' : '#dd7f5f'
      room.add('glossy', sheet(tile - 0.012, tile - 0.012), color, [LEFT + ix * tile, 0, BACK + (iz + 0.5) * tile], [-Math.PI / 2])
    }
  }
  room.add('matte', sheet(RIGHT - LEFT + 2, 14), '#c9836a', [0, -0.006, BACK + 6.9], [-Math.PI / 2])

  // Glazed tiles up to the shoulder, each a slightly different white.
  room.add('matte', sheet(RIGHT - LEFT + 2, 1.62), '#d9c5b4', [0, 0.8, BACK - 0.01])
  const shades = ['#fffaf2', '#fff3e6', '#fdf6ee', '#f8ecdf']
  for (let row = 0; row < 8; row++) {
    for (let i = 0; i < 72; i++) {
      const x = LEFT + i * 0.38 + (row % 2) * 0.19
      room.add('glossy', sheet(0.365, 0.185), shades[(i * 7 + row * 5) % 4], [x, 0.1 + row * 0.2, BACK])
    }
  }
  room.add('glossy', box(RIGHT - LEFT + 2, 0.09, 0.05), C.ink, [0, 1.64, BACK])
  room.add('matte', sheet(RIGHT - LEFT + 2, 6), C.wall, [0, 4.66, BACK])
  room.add('matte', box(RIGHT - LEFT + 2, 0.12, 0.08), C.cream, [0, 3.5, BACK])
}

function island(room: Pile, x: number, width: number, top: string, topKind: 'matte' | 'glossy' | 'metal') {
  room.add('matte', box(width, 0.8, 0.82, 0.03), C.ink, [x, 0.48, 0.3])
  room.add('matte', box(width - 0.1, 0.1, 0.7), C.inkDark, [x, 0.05, 0.28])
  const doors = Math.round(width / 0.58)
  const step = (width - 0.12) / doors
  for (let i = 0; i < doors; i++) {
    const dx = x - width / 2 + 0.06 + step * (i + 0.5)
    room.add('matte', box(step - 0.05, 0.62, 0.04, 0.03), '#3a479d', [dx, 0.5, 0.72])
    room.add('metal', pill(0.014, 0.16), C.brass, [dx, 0.72, 0.765], [0, 0, Math.PI / 2])
  }
  room.add(topKind, box(width + 0.12, 0.07, 0.95, 0.03), top, [x, 0.915, 0.3])
}

function lamp(room: Pile, x: number, z = 0.3, y = 2.75) {
  room.add('matte', tube(0.008, 0.008, 2.2, 6), C.dark, [x, y + 1.25, z])
  room.add('metal', spun([[0.24, 0], [0.23, 0.03], [0.13, 0.17], [0.05, 0.25], [0.03, 0.3]]), C.brass, [x, y, z])
  room.add('glow', ball(0.075, 12), '#fff1c4', [x, y + 0.03, z])
}

function plant(room: Pile, x: number, z: number, size = 1) {
  room.add('matte', spun([[0, 0], [0.15, 0], [0.2, 0.3], [0.22, 0.31], [0.21, 0.36], [0, 0.34]]), C.pink, [x, 0, z], [], size)
  for (let i = 0; i < 11; i++) {
    const turn = i * 2.4
    const lean = 0.25 + (i % 4) * 0.2
    const color = i % 2 ? C.leaf : C.leafDark
    const height = (0.62 + (i % 3) * 0.14) * size
    room.add('matte', ball(1, 8), color, [x + Math.sin(turn) * lean * 0.45 * size, height, z + Math.cos(turn) * lean * 0.35 * size], [Math.cos(turn) * lean, 0, -Math.sin(turn) * lean], [0.06 * size, 0.27 * size, 0.022 * size])
  }
}

function entrance(room: Pile, x: number) {
  const z = BACK + 0.03
  room.add('matte', box(2.2, 2.56, 0.14, 0.04), C.ink, [x, 1.26, z])
  room.add('matte', sheet(1.9, 2.36), '#4a2c33', [x, 1.18, z + 0.075])
  // The sign above the door. Its neon words are in props.ts.
  room.add('matte', box(2.5, 0.62, 0.12, 0.08), C.ink, [x, 3, z + 0.05])
  room.add('metal', box(2.58, 0.7, 0.08, 0.1), C.brass, [x, 3, z + 0.02])
  for (let i = 0; i < 15; i++) {
    const side = i < 8 ? 1 : -1
    room.add('glow', ball(0.028, 8), '#fff0b8', [x - 1.12 + (i % 8) * 0.32, 3 + side * 0.27, z + 0.12])
  }
  plant(room, x - 1.55, -1.1, 1.25)
  plant(room, x + 1.5, -1.2, 1)
  // Coat hooks and a doormat.
  room.add('matte', box(1.7, 0.02, 0.8, 0.01), C.red, [x, 0.012, -0.7])
  room.add('matte', box(1.54, 0.022, 0.64, 0.01), '#e0525c', [x, 0.014, -0.7])
}

function fridge(room: Pile, x: number) {
  room.add('glossy', box(0.95, 2.05, 0.75, 0.14), C.yellow, [x, 1.08, BACK + 0.45])
  room.add('matte', box(0.9, 0.012, 0.02, 0.005), '#b98a1f', [x, 1.42, BACK + 0.83])
  room.add('metal', pill(0.018, 0.22), C.steel, [x + 0.34, 1.22, BACK + 0.88])
  room.add('metal', pill(0.018, 0.16), C.steel, [x + 0.34, 1.6, BACK + 0.88])
  room.add('matte', box(0.14, 0.18, 0.01, 0.005), C.white, [x - 0.18, 1.72, BACK + 0.835], [0, 0, 0.08])
  room.add('matte', box(0.14, 0.18, 0.01, 0.005), C.pink, [x, 1.68, BACK + 0.835], [0, 0, -0.1])
  for (const [dx, color] of [[-0.25, C.copper], [0.02, C.leaf], [0.26, C.red]] as const) {
    room.add('glossy', spun([[0, 0], [0.09, 0], [0.11, 0.08], [0.08, 0.18], [0.04, 0.2]]), color, [x + dx, 2.1, BACK + 0.45])
  }
}

function shelf(room: Pile, x: number, y: number, width: number) {
  room.add('matte', box(width, 0.05, 0.3), C.wood, [x, y, BACK + 0.17])
  for (const side of [-1, 1]) room.add('metal', box(0.03, 0.2, 0.2), C.brass, [x + side * (width / 2 - 0.15), y - 0.11, BACK + 0.12])
}

function jars(room: Pile, x: number, y: number, width: number) {
  const spices = [C.red, C.yellow, '#7a4a2b', C.leafDark, C.peachDeep, '#e6d3a8', C.yellow]
  const count = Math.floor(width / 0.24)
  for (let i = 0; i < count; i++) {
    const jx = x - width / 2 + 0.16 + i * 0.24
    const tall = 0.17 + ((i * 5) % 3) * 0.045
    room.add('glossy', tube(0.075, 0.075, tall, 14), spices[i % spices.length], [jx, y + 0.03 + tall / 2, BACK + 0.17])
    room.add('matte', tube(0.08, 0.08, 0.045, 14), C.cream, [jx, y + 0.05 + tall, BACK + 0.17])
  }
}

function prepIsland(room: Pile, x: number) {
  island(room, x, 2.4, C.wood, 'matte')
  // Chopping board, knife and vegetables.
  room.add('matte', box(0.72, 0.035, 0.42), '#e9c393', [x - 0.35, 0.97, 0.38], [0, 0.12, 0])
  room.add('metal', box(0.3, 0.012, 0.06, 0.005), C.steel, [x - 0.12, 0.997, 0.5], [0, 0.5, 0])
  room.add('matte', box(0.13, 0.025, 0.035), C.dark, [x + 0.05, 1, 0.41], [0, 0.5, 0])
  for (const [dx, dz, r] of [[-0.55, 0.35, 0.075], [-0.42, 0.26, 0.07], [-0.62, 0.2, 0.065]] as const) {
    room.add('glossy', ball(r, 16), '#e2372f', [x + dx, 0.985 + r * 0.9, dz], [], [1, 0.88, 1])
    room.add('matte', ball(0.022, 6), C.leafDark, [x + dx, 0.985 + r * 1.75, dz], [], [1.4, 0.5, 1.4])
  }
  for (let i = 0; i < 3; i++) {
    room.add('matte', tube(0.036, 0.01, 0.26, 12), '#f08a35', [x - 0.2 + i * 0.06, 1.005, 0.24 + i * 0.05], [0.2 * i, 0, 1.45])
  }
  // A salad bowl.
  room.add('glossy', spun([[0.08, 0], [0.2, 0.08], [0.25, 0.19], [0.235, 0.19], [0.18, 0.09], [0, 0.03]]), C.cream, [x + 0.62, 0.95, 0.35])
  for (let i = 0; i < 9; i++) {
    room.add('matte', ball(0.085, 8), i % 3 ? C.leaf : C.leafDark, [x + 0.62 + Math.sin(i * 2.4) * 0.12, 1.12 + (i % 3) * 0.03, 0.35 + Math.cos(i * 2.4) * 0.12], [i, i, 0], [1, 0.45, 1])
  }
  // The rail the tickets hang from.
  room.add('metal', box(2.5, 0.09, 0.07, 0.02), C.steel, [x, 2.2, 0.35])
  for (const side of [-1, 1]) room.add('metal', tube(0.012, 0.012, 2.6, 8), C.steel, [x + side * 1.1, 3.5, 0.35])

  shelf(room, x, 2.25, 2.3)
  jars(room, x, 2.25, 2.2)
  shelf(room, x, 2.8, 2.3)
  for (const [dx, color] of [[-0.8, C.ink], [-0.35, C.copper], [0.15, C.yellow], [0.7, C.pink]] as const) {
    room.add('glossy', spun([[0, 0], [0.12, 0], [0.17, 0.1], [0.14, 0.24], [0.07, 0.3], [0.09, 0.34]]), color, [x + dx, 2.83, BACK + 0.17])
  }
}

function pan(room: Pile, x: number, y: number, r: number) {
  room.add('metal', tube(r, r * 0.86, 0.07, 26), C.copper, [x, y, BACK + 0.12], [Math.PI / 2])
  room.add('metal', tube(r * 0.88, r * 0.88, 0.02, 26), '#8c4a2a', [x, y, BACK + 0.16], [Math.PI / 2])
  room.add('metal', pill(0.016, 0.3), C.dark, [x, y + r + 0.16, BACK + 0.12])
}

function stove(room: Pile, x: number) {
  island(room, x, 2.4, C.steel, 'metal')
  // Two oven doors with a warm window, over the cupboard fronts.
  for (const side of [-1, 1]) {
    room.add('matte', box(1.06, 0.66, 0.06, 0.03), C.dark, [x + side * 0.57, 0.46, 0.735])
    room.add('glow', box(0.72, 0.28, 0.02, 0.04), '#ff9d3f', [x + side * 0.57, 0.46, 0.765])
    room.add('matte', box(0.72, 0.012, 0.03, 0.005), C.dark, [x + side * 0.57, 0.42, 0.77])
    room.add('metal', pill(0.02, 0.8), C.brass, [x + side * 0.57, 0.72, 0.8], [0, 0, Math.PI / 2])
  }
  for (let i = 0; i < 6; i++) room.add('metal', tube(0.035, 0.04, 0.045, 14), C.brass, [x - 0.95 + i * 0.38, 0.86, 0.785], [Math.PI / 2])
  // Two burners.
  for (const side of [-1, 1]) {
    room.add('matte', tube(0.25, 0.25, 0.02, 24), C.dark, [x + side * 0.58, 0.955, 0.3])
    room.add('matte', ring(0.17, 0.014), '#111118', [x + side * 0.58, 1, 0.3], [Math.PI / 2])
    for (let i = 0; i < 4; i++) room.add('matte', box(0.03, 0.03, 0.2, 0.01), '#111118', [x + side * 0.58 + Math.sin((i * Math.PI) / 2) * 0.15, 0.985, 0.3 + Math.cos((i * Math.PI) / 2) * 0.15], [0, (i * Math.PI) / 2, 0])
  }
  // Salt, pepper and oil.
  room.add('glossy', tube(0.035, 0.05, 0.16, 12), C.white, [x - 0.06, 1.03, 0.55])
  room.add('glossy', tube(0.035, 0.05, 0.16, 12), C.dark, [x + 0.08, 1.03, 0.58])
  // The hood, with its chimney.
  room.add('metal', spun([[1.02, 0], [1.02, 0.1], [0.36, 0.55], [0.3, 0.6], [0.3, 2]], 4), C.copper, [x, 2.72, -0.35], [0, Math.PI / 4, 0], [1.28, 1, 0.85])
  room.add('metal', box(1.92, 0.06, 1.28, 0.02), C.brass, [x, 2.74, -0.35])
  // Copper pans on the wall.
  room.add('metal', box(2.3, 0.04, 0.04), C.brass, [x, 2.42, BACK + 0.08])
  for (const [dx, r] of [[-1.0, 0.2], [-0.52, 0.15], [0.52, 0.15], [1.0, 0.2]] as const) pan(room, x + dx, 2.0, r)
}

function crates(room: Pile, x: number) {
  for (const [dx, y, color] of [[-0.05, 0, '#e2372f'], [0.05, 0.42, C.leaf], [-0.02, 0.84, '#f3a83a']] as const) {
    room.add('matte', box(0.95, 0.05, 0.6), C.woodDark, [x + dx, y + 0.04, BACK + 0.45])
    for (const row of [0.12, 0.25]) room.add('matte', box(0.95, 0.1, 0.03), C.wood, [x + dx, y + row, BACK + 0.75])
    for (const side of [-1, 1]) room.add('matte', box(0.04, 0.34, 0.6), C.woodDark, [x + dx + side * 0.47, y + 0.19, BACK + 0.45])
    for (let i = 0; i < 10; i++) room.add('glossy', ball(0.095, 8), color, [x + dx - 0.36 + (i % 5) * 0.18, y + 0.32, BACK + 0.36 + Math.floor(i / 5) * 0.2])
  }
  shelf(room, x, 2.3, 1.2)
  for (let i = 0; i < 6; i++) room.add('glossy', tube(0.16, 0.13, 0.022, 20), i % 2 ? C.white : C.pink, [x - 0.3, 2.35 + i * 0.03, BACK + 0.18])
  for (let i = 0; i < 4; i++) room.add('glossy', spun([[0.05, 0], [0.12, 0.05], [0.14, 0.1], [0.12, 0.1], [0, 0.03]]), C.ink, [x + 0.22, 2.33 + i * 0.045, BACK + 0.18])
}

function pass(room: Pile, x: number) {
  island(room, x, 2.4, C.white, 'glossy')
  // Heat lamps keep the finished dishes warm.
  room.add('metal', box(2.5, 0.06, 0.06), C.brass, [x, 2.45, 0.3])
  for (const side of [-1, 1]) room.add('metal', tube(0.012, 0.012, 2.4, 8), C.brass, [x + side * 1.1, 3.6, 0.3])
  for (let i = 0; i < 3; i++) lamp(room, x - 0.75 + i * 0.75, 0.3, 2.05)
  shelf(room, x, 2.35, 2.3)
  for (let s = 0; s < 4; s++) {
    for (let i = 0; i < 7 - s; i++) room.add('glossy', tube(0.19, 0.15, 0.022, 22), (i + s) % 3 ? C.white : C.yellow, [x - 0.8 + s * 0.54, 2.4 + i * 0.03, BACK + 0.2])
  }
  plant(room, x + 1.75, -1.2, 1.1)
  // The clock's face. Its hands move, so they are made in props.ts.
  room.add('metal', tube(0.36, 0.36, 0.06, 36), C.brass, [x, 3.05, BACK + 0.05], [Math.PI / 2])
  room.add('matte', tube(0.32, 0.32, 0.07, 36), C.white, [x, 3.05, BACK + 0.055], [Math.PI / 2])
  for (let i = 0; i < 12; i++) room.add('matte', box(0.018, i % 3 ? 0.03 : 0.06, 0.01, 0.004), C.ink, [x + Math.sin((i * Math.PI) / 6) * 0.27, 3.05 + Math.cos((i * Math.PI) / 6) * 0.27, BACK + 0.095], [0, 0, (-i * Math.PI) / 6])
}
