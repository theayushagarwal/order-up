import type { ReactNode } from 'react'
import { STAGES, type Stage } from '../kitchen/types'

/**
 * The stack of paper: the copy you read on top, and the copies for the
 * later stages under it. White, then yellow, then pink.
 */
export function Copies({ stage, children }: { stage: Stage; children: ReactNode }) {
  const under = STAGES.slice(STAGES.indexOf(stage) + 1).reverse()
  return (
    <>
      <div className="paper__shadow" />
      {under.map((copy, i) => (
        <div
          key={copy}
          className={`sheet sheet--${copy}`}
          style={{ transform: `translate3d(0, ${(under.length - i) * 4}px, ${(i - under.length) * 3}px)` }}
        />
      ))}
      <div className={`sheet sheet--top sheet--${stage}`}>{children}</div>
      <div className="paper__shine" />
    </>
  )
}
