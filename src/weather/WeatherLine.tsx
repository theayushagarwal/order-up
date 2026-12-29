import { useEffect, useState } from 'react'
import { addDays, dueLabel } from '../kitchen/dates'
import type { Place } from '../kitchen/types'
import { advice } from './advice'
import { DAYS_AHEAD, getForecast, type Forecast } from './openMeteo'

type State = { step: 'loading' } | { step: 'failed' } | { step: 'ready'; forecast: Forecast }

/** The rain and heat check on an outdoor order. The board works fine without it. */
export function WeatherLine({ place, day, today }: { place: Place; day: string; today: string }) {
  const [state, setState] = useState<State>({ step: 'loading' })
  const [tries, setTries] = useState(0)
  const opens = addDays(day, -DAYS_AHEAD)
  const tooEarly = opens > today

  useEffect(() => {
    if (tooEarly) return
    let stillHere = true // the ticket may be gone before the answer comes
    setState({ step: 'loading' })
    getForecast(place, day).then(
      (forecast) => stillHere && setState({ step: 'ready', forecast }),
      () => stillHere && setState({ step: 'failed' }),
    )
    return () => {
      stillHere = false
    }
  }, [place, day, tooEarly, tries])

  if (tooEarly) {
    return <p className="weather">{place.name}: forecast opens {dueLabel(opens, today)}.</p>
  }
  if (state.step === 'loading') {
    return <p className="weather weather--loading">Checking the weather in {place.name}</p>
  }
  if (state.step === 'failed') {
    return (
      <p className="weather">
        Couldn't load the forecast.{' '}
        <button className="link" onClick={() => setTries(tries + 1)}>
          Try again
        </button>
      </p>
    )
  }
  const { text, warns } = advice(state.forecast)
  return (
    <p className={warns ? 'weather weather--warns' : 'weather'}>
      <span>
        {place.name}: {text}
      </span>{' '}
      <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
        Open-Meteo.com
      </a>
    </p>
  )
}
