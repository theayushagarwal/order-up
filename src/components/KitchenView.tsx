import { lazy, Suspense, useCallback, useState } from 'react'
import { KitchenFallback } from './KitchenFallback'
import { SceneBoundary } from './SceneBoundary'

const KitchenScene = lazy(() => import('../scene/KitchenScene'))

/** Can this browser draw in 3D at all? */
function hasWebGL(): boolean {
  if (typeof WebGL2RenderingContext === 'undefined') return false
  const gl = document.createElement('canvas').getContext('webgl2')
  gl?.getExtension('WEBGL_lose_context')?.loseContext() // give the test's memory back
  return gl !== null
}

/** Shows the 3D kitchen, or a still one when 3D is missing or breaks. */
export function KitchenView() {
  const [canDraw] = useState(hasWebGL)
  const [ready, setReady] = useState(false)
  const [broken, setBroken] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const onReady = useCallback(() => setReady(true), [])
  const onBreak = useCallback(() => setBroken(true), [])
  const tryAgain = () => {
    setReady(false)
    setBroken(false)
    setAttempt(attempt + 1)
  }

  if (!canDraw) return <KitchenFallback reason="This browser can't show 3D, so the kitchen stands still." />
  if (broken) return <KitchenFallback reason="The 3D kitchen stopped." onRetry={tryAgain} />
  return (
    <div className={`size-full transition-opacity duration-700 ${ready ? '' : 'opacity-0'}`}>
      <SceneBoundary key={attempt} onBreak={onBreak}>
        <Suspense fallback={null}>
          <KitchenScene onReady={onReady} onLost={onBreak} />
        </Suspense>
      </SceneBoundary>
    </div>
  )
}
