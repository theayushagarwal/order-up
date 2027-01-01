/**
 * What the waiter and the pass tell each other while a dish is served. These
 * change on every frame, so they live outside React and never redraw the page.
 */
export const passSignals = {
  pulse: { current: 0 }, // 1 when the bell rings, then it fades: bell and lamps
  carrying: { current: false }, // the newest dish is still on the waiter's tray
}
