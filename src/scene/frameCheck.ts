const SLOW = 1 / 27 // seconds per frame. Phones that save battery draw 30 a second, and that is fine
const WINDOW = 1.5 // seconds that are averaged
const WARM_UP = 3 // the first seconds are always slow, because everything loads
const AWAY = 0.5 // a gap this long means the tab was hidden, not that it is slow

/**
 * Gets the time of every frame and answers true once the 3D is really slow: two
 * bad stretches in a row. One hiccup does not count.
 */
export function makeFrameCheck() {
  let total = 0
  let time = 0
  let frames = 0
  let bad = 0

  return (seconds: number): boolean => {
    if (seconds > AWAY) return false
    total += seconds
    if (total < WARM_UP) return false
    time += seconds
    frames++
    if (time < WINDOW) return false
    bad = time / frames > SLOW ? bad + 1 : 0
    time = frames = 0
    if (bad < 2) return false
    bad = 0
    return true
  }
}
