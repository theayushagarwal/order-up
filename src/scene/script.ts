/** One part of a little act. It lasts some seconds, or goes on until something is true. */
export type Step = {
  lasts?: number
  until?: () => boolean
  play?: (done: number) => void // done goes from 0 to 1
  end?: () => void
}

/** Plays steps one after the other. When it is empty the actor does its usual thing. */
export class Script {
  private steps: Step[] = []
  private clock = 0

  get busy() {
    return this.steps.length > 0
  }

  add(...steps: Step[]) {
    this.steps.push(...steps)
  }

  update(dt: number) {
    const step = this.steps[0]
    if (!step) return
    this.clock += dt
    const done = step.lasts ? Math.min(this.clock / step.lasts, 1) : 0
    step.play?.(done)
    if (step.until ? step.until() : done === 1) {
      this.steps.shift()
      this.clock = 0
      step.end?.()
    }
  }
}

/** Moves a number towards another one at the same pace on every screen, fast or slow. */
export const ease = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt)
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const smooth = (k: number) => k * k * (3 - 2 * k)
