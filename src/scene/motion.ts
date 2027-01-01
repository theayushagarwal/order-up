/** One part of a little act. It lasts some seconds, or goes on until something is true. */
export type Step = {
  lasts?: number
  until?: () => boolean
  play?: (done: number) => void // done goes from 0 to 1
  end?: () => void
}

/** Plays steps one after the other. When it is empty the person does their usual thing. */
export class Script {
  private steps: Step[] = []
  private clock = 0

  get busy() {
    return this.steps.length > 0
  }

  /** Too much to act out. Then the orders still move, but nobody runs for them. */
  get full() {
    return this.steps.length > 10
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

export const smooth = (k: number) => k * k * (3 - 2 * k)

/** A very long frame, like after switching tabs, must not make things jump. */
export const calm = (dt: number) => Math.min(Math.max(dt, 0.001), 0.05)
