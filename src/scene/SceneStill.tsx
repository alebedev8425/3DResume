import { useEffect, useState } from 'react'
import nightStill from './environments/assets/opening-night.webp'
import sunsetStill from './environments/assets/opening-sunset.webp'
import type { SceneInputs } from './sceneInputs'

const stills = [
  { mode: 'night', src: nightStill },
  { mode: 'sunset', src: sunsetStill },
] as const

export function SceneStill({ lighting, sceneReady }: Pick<SceneInputs, 'lighting'> & { sceneReady: boolean }) {
  const [loaded, setLoaded] = useState({ night: false, sunset: false })
  const [preloadAlternate, setPreloadAlternate] = useState(false)
  const alternate = lighting === 'night' ? 'sunset' : 'night'
  const shown = loaded[lighting] ? lighting : loaded[alternate] ? alternate : null

  useEffect(() => {
    if (!sceneReady || preloadAlternate) return
    // Leave the initial image and the first live frames ahead of the other mode's download.
    const timer = window.setTimeout(() => setPreloadAlternate(true), 480)
    return () => window.clearTimeout(timer)
  }, [sceneReady, preloadAlternate])

  return (
    <div className="site-backdrop" data-lighting={lighting} aria-hidden="true">
      <div className="scene-still" data-ready={shown !== null}>
        {stills.map(({ mode, src }) => (mode === lighting || loaded[mode] || preloadAlternate) && (
          <img
            key={mode}
            src={src}
            alt=""
            decoding="async"
            fetchPriority={mode === lighting && !sceneReady ? 'high' : 'low'}
            data-mode={mode}
            data-visible={shown === mode}
            onLoad={() => setLoaded((current) => ({ ...current, [mode]: true }))}
          />
        ))}
      </div>
    </div>
  )
}
