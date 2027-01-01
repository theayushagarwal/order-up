/**
 * What the waiter and the stations tell each other. These change on every
 * frame, so they live outside React and never redraw the page.
 */
export const signals = {
  pulse: { current: 0 }, // 1 when the bell rings, then it fades: bell and lamps
  carryingDish: { current: false }, // the newest dish is still on the waiter's tray
  carryingTicket: { current: false }, // the newest ticket is still in the waiter's hand
}
