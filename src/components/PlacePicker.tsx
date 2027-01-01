import { useState } from 'react'
import type { Place } from '../store/types'
import { findPlaces } from '../weather/openMeteo'
import { Field, INPUT } from './Field'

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
    <Field label="Town" name="place" error={error}>
      <div className="flex items-end gap-3">
        <input
          id="place"
          name="place"
          className={INPUT}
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
        <button type="button" className="min-h-11 border-2 border-ink px-3 font-bold" onClick={look}>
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
        <ul>
          {search.places.map((found) => (
            <li key={`${found.lat},${found.lon}`}>
              <button
                type="button"
                className="min-h-11 text-left font-semibold underline"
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
    </Field>
  )
}
