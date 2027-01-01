import { MathUtils, Vector3 } from 'three'
import type { Focus } from '../store/types'
import { FOCUSES } from '../store/types'
import { STATION_X } from './layout'

type Shot = { eye: Vector3; look: Vector3 }

const WIDE_FROM = 1.9 // from this width to height ratio on, all stations fit side by side
const WIDE_LENS = 17 // degrees, a long lens: straight lines stay straight
const NARROW_LENS = 31

const isWide = (aspect: number) => aspect >= WIDE_FROM
export const lensFor = (aspect: number) => (isWide(aspect) ? WIDE_LENS : NARROW_LENS)

// A phone sees one station at a time, and the whole line from its end.
const NARROW: Record<Focus, { eye: [number, number, number]; look: [number, number, number] }> = {
  overview: { eye: [5.9, 2.15, 4.6], look: [0.35, 1.12, -0.35] },
  todo: { eye: [STATION_X.todo + 0.75, 1.85, 4.35], look: [STATION_X.todo + 0.06, 1.2, -0.1] },
  progress: { eye: [-0.55, 1.72, 4.35], look: [0, 1.27, -0.1] },
  served: { eye: [STATION_X.served - 0.6, 1.88, 4.35], look: [STATION_X.served + 0.12, 1.16, 0] },
}

function shotFor(focus: Focus, aspect: number): Shot {
  if (!isWide(aspect)) {
    const { eye, look } = NARROW[focus]
    const shot = { eye: new Vector3(...eye), look: new Vector3(...look) }
    // A taller, narrower picture steps back until the station fits again.
    shot.eye.sub(shot.look).multiplyScalar(Math.max(1, 1 / aspect)).add(shot.look)
    return shot
  }
  // On a laptop each station stands right above its own column: the three
  // stations are as far apart as the thirds of the picture.
  const width = 3 * STATION_X.served + 0.5
  const height = Math.max(width / aspect, 2.4)
  const far = height / 2 / Math.tan(MathUtils.degToRad(WIDE_LENS) / 2)
  if (focus === 'overview') return { eye: new Vector3(0, 1.95, far), look: new Vector3(0, 1.3, 0) }
  const x = STATION_X[focus]
  return { eye: new Vector3(x * 0.5, 1.8, far * 0.74), look: new Vector3(x * 0.78, 1.25, 0) }
}

/** The camera's place for a swipe position: 0 is Overview, 1 To Do, 2.5 half way to Served. */
export function shotAt(travel: number, aspect: number): Shot {
  const place = MathUtils.clamp(travel, 0, FOCUSES.length - 1)
  const from = shotFor(FOCUSES[Math.floor(place)], aspect)
  const to = shotFor(FOCUSES[Math.ceil(place)], aspect)
  const part = place - Math.floor(place)
  return { eye: from.eye.lerp(to.eye, part), look: from.look.lerp(to.look, part) }
}
