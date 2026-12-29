import type { Place } from '../kitchen/types'

// Talks to Open-Meteo (https://open-meteo.com). It needs no key for
// non-commercial use. It asks for a visible link beside its data.

export type Forecast = { rainChance: number | null; high: number | null }

/** The forecast covers today and the next 15 days. */
export const DAYS_AHEAD = 15

async function getJson(url: URL) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`)
  return response.json()
}

export async function findPlaces(name: string): Promise<(Place & { area: string })[]> {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
  url.search = new URLSearchParams({ name, count: '5' }).toString()
  const data = await getJson(url)
  type Found = { name: string; latitude: number; longitude: number; admin1?: string; country?: string }
  return (data.results ?? []).map((found: Found) => ({
    name: found.name,
    lat: found.latitude,
    lon: found.longitude,
    area: [found.admin1, found.country].filter(Boolean).join(', '),
  }))
}

async function fetchForecast(place: Place, day: string): Promise<Forecast> {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({
    latitude: String(place.lat),
    longitude: String(place.lon),
    daily: 'precipitation_probability_max,temperature_2m_max',
    timezone: 'auto',
    start_date: day,
    end_date: day,
  }).toString()
  const { daily } = await getJson(url)
  return {
    rainChance: daily.precipitation_probability_max[0] ?? null,
    high: daily.temperature_2m_max[0] ?? null,
  }
}

// Ask only once for the same place and day. A failed answer is forgotten, so
// "Try again" really asks again.
const asked = new Map<string, Promise<Forecast>>()

export function getForecast(place: Place, day: string): Promise<Forecast> {
  const key = `${place.lat},${place.lon},${day}`
  let answer = asked.get(key)
  if (!answer) {
    answer = fetchForecast(place, day)
    answer.catch(() => asked.delete(key))
    asked.set(key, answer)
  }
  return answer
}
