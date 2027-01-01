import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { advice } from './advice'
import { findPlaces } from './openMeteo'
import { WeatherLine } from '../components/WeatherLine'

const answer = (body: object) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) })
const daily = (rain: number, high: number) =>
  answer({ daily: { precipitation_probability_max: [rain], temperature_2m_max: [high] } })

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('warns from 60% rain or 36 degrees', () => {
  expect(advice({ rainChance: 60, high: 30 })).toEqual({ text: 'Rain likely, 60%. Plan a hall.', warns: true })
  expect(advice({ rainChance: 59, high: 36 })).toEqual({ text: 'Very hot, 36°C. Go early or late.', warns: true })
  expect(advice({ rainChance: 5, high: 29.4 })).toEqual({ text: '5% chance of rain, up to 29°C.', warns: false })
  expect(advice({ rainChance: null, high: null }).warns).toBe(false)
})

it('shows the forecast with the link that Open-Meteo asks for', async () => {
  const fetch = vi.fn(() => daily(78, 30))
  vi.stubGlobal('fetch', fetch)
  render(<WeatherLine place={{ name: 'Vellore', lat: 1, lon: 1 }} day="2027-01-09" today="2027-01-04" />)
  expect(screen.getByText(/Checking the weather/)).toBeTruthy()
  expect(await screen.findByText('Vellore: Rain likely, 78%. Plan a hall.')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Open-Meteo.com' })).toBeTruthy()
  expect(String(fetch.mock.calls[0])).toContain('start_date=2027-01-09')
})

it('offers to try again after a failure, and then works', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new Error('offline')).mockReturnValue(daily(5, 29)))
  render(<WeatherLine place={{ name: 'Vellore', lat: 2, lon: 2 }} day="2027-01-09" today="2027-01-04" />)
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  expect(await screen.findByText(/5% chance of rain/)).toBeTruthy()
})

it('says when the forecast opens, without asking for it', () => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  render(<WeatherLine place={{ name: 'Vellore', lat: 3, lon: 3 }} day="2027-02-01" today="2027-01-04" />)
  expect(screen.getByText('Vellore: forecast opens Sun 17 Jan.')).toBeTruthy()
  expect(fetch).not.toHaveBeenCalled()
})

it('finds towns, also when none match', async () => {
  vi.stubGlobal('fetch', vi.fn(() => answer({ results: [{ name: 'Vellore', latitude: 12.9, longitude: 79.1, admin1: 'Tamil Nadu', country: 'India' }] })))
  expect(await findPlaces('Vellore')).toEqual([{ name: 'Vellore', lat: 12.9, lon: 79.1, area: 'Tamil Nadu, India' }])
  vi.stubGlobal('fetch', vi.fn(() => answer({})))
  expect(await findPlaces('Zzzz')).toEqual([])
})
