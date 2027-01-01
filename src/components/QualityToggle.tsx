import { QUALITIES, useViewStore, type Quality } from '../store/useViewStore'

const NAMES: Record<Quality, string> = { high: 'High', balanced: 'Balanced', low: 'Low' }

/** Lets people trade 3D detail for speed. The app can also step down by itself. */
export function QualityToggle() {
  const { quality, slowedDown, setQuality } = useViewStore()

  return (
    <fieldset className="flex bg-bottle-deep/80 p-1 text-sm" aria-describedby="quality-note">
      <legend className="sr-only">3D quality</legend>
      {QUALITIES.map((option) => (
        <label
          key={option}
          className="grid min-h-9 place-items-center px-2.5 has-checked:bg-steel has-checked:font-bold has-checked:text-bottle-deep has-focus-visible:outline-3 has-focus-visible:outline-copper"
        >
          <input
            type="radio"
            name="quality"
            className="sr-only"
            checked={quality === option}
            onChange={() => setQuality(option)}
          />
          {NAMES[option]}
        </label>
      ))}
      <span id="quality-note" className="sr-only">
        {slowedDown ? 'Lowered automatically because the 3D was slow.' : 'Lower is faster.'}
      </span>
    </fieldset>
  )
}
