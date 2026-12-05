import { Component, lazy, Suspense, useState, useSyncExternalStore, type ReactNode } from 'react'
import { SceneStill } from './SceneStill'
import type { SceneInputs } from './sceneInputs'

const SceneCanvas = lazy(() => import('./SceneCanvas'))
const motionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToMotionPreference(onChange: () => void) {
  const media = window.matchMedia(motionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function prefersReducedMotion() {
  return window.matchMedia(motionQuery).matches
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function SceneHost({ journey, lighting }: Pick<SceneInputs, 'journey' | 'lighting'>) {
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion)
  const [sceneReady, setSceneReady] = useState(false)

  return (
    <>
      <SceneStill lighting={lighting} sceneReady={sceneReady} />
      <SceneBoundary>
        <Suspense fallback={null}>
          <SceneCanvas
            journey={journey}
            lighting={lighting}
            reducedMotion={reducedMotion}
            ready={sceneReady}
            onReadyChange={setSceneReady}
          />
        </Suspense>
      </SceneBoundary>
    </>
  )
}
