import { useEffect, useState } from 'react'

/** Makes a material, texture or shape once, and frees its memory on unmount. */
export function useDisposable<T extends { dispose: () => void }>(make: () => T): T {
  const [thing] = useState(make)
  useEffect(() => () => thing.dispose(), [thing])
  return thing
}
