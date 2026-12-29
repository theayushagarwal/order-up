import { useState } from 'react'
import type { Place } from '../kitchen/types'
import { findPlaces } from './openMeteo'

type Props = { place?: Place; error?: string; onPick: (place: Place | undefined) => void }
type Search =
  | { step: 'idle' | 'loading' | 'failed' }
  | { step: 'ready'; places: Awaited<ReturnType<typeof findPlaces>> }

/** Search for a town by name, then pick it, because many towns share a name. */
export function PlacePicker({ place, error, onPick }: Props) {
  const [name, setName] = useState(place?.name ?? '')
  const [search, setSearch] = useState<Search>({ step: 'idle' })

  const look = () => {
    if (name.trim().length < 2) return
    setSearch({ step: 'loading' })
    findPlaces(name.trim()).then(
      (places) => setSearch({ step: 'ready', places }),
      () => setSearch({ step: 'failed' }),
    )
  }

  return (
    <div className="field">
      <label htmlFor="place">Town</label>
      <div className="place-search">
        <input
          id="place"
          name="place"
          autoComplete="off"
          value={name}
          aria-invalid={!!error}
          aria-describedby="place-error"
          onChange={(e) => {
            setName(e.target.value)
            if (place) onPick(undefined)
          }}
          onKeyDown={(e) => {
            // Enter searches here. Without this it would send the whole form.
            if (e.key === 'Enter') {
              e.preventDefault()
              look()
            }
          }}
        />
        <button type="button" className="button" onClick={look}>
          Search
        </button>
      </div>

      <div role="status">
        {place && <p>Picked: {place.name}.</p>}
        {search.step === 'loading' && <p>Searching</p>}
        {search.step === 'failed' && <p>Couldn't search for places. Check the internet, then press Search again.</p>}
        {search.step === 'ready' && search.places.length === 0 && <p>No town with that name. Check the spelling.</p>}
      </div>

      {search.step === 'ready' && !place && (
        <ul className="place-list">
          {search.places.map((found) => (
            <li key={`${found.lat},${found.lon}`}>
              <button
                type="button"
                className="link"
                onClick={() => {
                  setName(found.name)
                  onPick({ name: found.name, lat: found.lat, lon: found.lon })
                }}
              >
                {found.name}
                {found.area && `, ${found.area}`}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p id="place-error" className="field__error">
        {error}
      </p>
    </div>
  )
}
