import { addDays } from './dates'
import type { Kitchen, Order, Priority } from './types'

const EXAMPLE = 'demo-'
export const isExample = (orderId: string) => orderId.startsWith(EXAMPLE)

// Example orders for a first visit. Deadlines count from today, so the demo never goes stale.
export function demoKitchen(today: string): Kitchen {
  const orders: Record<string, Order> = {}
  const add = (no: number, title: string, chefId: string, days: number, priority: Priority) => {
    const id = `${EXAMPLE}${no}`
    orders[id] = { id, no, title, chefId, deadline: addDays(today, days), priority }
    return id
  }

  const kitchen: Kitchen = {
    chefs: [
      { id: 'meera', name: 'Meera' },
      { id: 'dev', name: 'Dev' },
      { id: 'isha', name: 'Isha' },
      { id: 'farhan', name: 'Farhan' },
    ],
    columns: {
      todo: [
        add(118, 'Book the lawn for the outdoor contest', 'meera', 4, 'rush'),
        add(119, 'Write the problem set', 'dev', 6, 'normal'),
        add(121, 'Ask seniors to judge', 'farhan', 10, 'low'),
      ],
      progress: [
        add(114, 'Poster, final version', 'isha', -1, 'rush'),
        add(116, 'Registration form', 'dev', 2, 'normal'),
        add(117, 'Test the judge server', 'farhan', 1, 'normal'),
      ],
      served: [
        add(109, 'Confirm the sponsor', 'meera', -3, 'normal'),
        add(111, 'Order the banners', 'farhan', -2, 'low'),
      ],
    },
    orders,
    nextNo: 122,
  }  // One outdoor order, so the rain and heat check has something to show.
  orders['demo-118'].place = { name: 'Vellore', lat: 12.9165, lon: 79.1325 }
  return kitchen
}
