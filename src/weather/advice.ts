import type { Forecast } from './openMeteo'

// From these numbers on, the ticket warns. They are our choice: change them here.
export const RAIN_LIMIT = 60 // percent
export const HEAT_LIMIT = 36 // degrees Celsius

export function advice({ rainChance, high }: Forecast): { text: string; warns: boolean } {
  if (rainChance !== null && rainChance >= RAIN_LIMIT) {
    return { text: `Rain likely, ${rainChance}%. Plan a hall.`, warns: true }
  }
  if (high !== null && high >= HEAT_LIMIT) {
    return { text: `Very hot, ${Math.round(high)}°C. Go early or late.`, warns: true }
  }
  if (rainChance === null && high === null) return { text: 'No forecast for this day yet.', warns: false }
  const parts = [
    rainChance !== null && `${rainChance}% chance of rain`,
    high !== null && `up to ${Math.round(high)}°C`,
  ]
  return { text: `${parts.filter(Boolean).join(', ')}.`, warns: false }
}
