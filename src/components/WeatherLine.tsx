import { useEffect, useState } from 'react'
import { addDays, dueLabel } from '../store/dates'
import type { Place } from '../store/types'
import { advice } from '../weather/advice'
import { DAYS_AHEAD, getForecast, type Forecast } from '../weather/openMeteo'

const LINE = 'mt-1.5 text-[0.95rem]'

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
    return <p className={LINE}>{place.name}: forecast opens {dueLabel(opens, today)}.</p>
  }
  if (state.step === 'loading') {
    return <p className={LINE}>Checking the weather in {place.name}</p>
  }
  if (state.step === 'failed') {
    return (
      <p className={LINE}>
        Couldn't load the forecast.{' '}
        <button className="font-semibold underline" onClick={() => setTries(tries + 1)}>
          Try again
        </button>
      </p>
    )
  }
  const { text, warns } = advice(state.forecast)
  return (
    <p className={LINE}>
      <span className={warns ? 'font-semibold text-stamp' : ''}>
        {place.name}: {text}
      </span>{' '}
      <a className="text-sm underline" href="https://open-meteo.com/" target="_blank" rel="noreferrer">
        Open-Meteo.com
      </a>
    </p>
  )
}
