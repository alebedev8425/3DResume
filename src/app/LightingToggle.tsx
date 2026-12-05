import { useState } from 'react'
import type { SceneInputs } from '../scene/sceneInputs'

type Lighting = SceneInputs['lighting']
const storageKey = '3d-resume:lighting'

function readLighting(): Lighting {
  try {
    return window.localStorage.getItem(storageKey) === 'sunset' ? 'sunset' : 'night'
  } catch {
    return 'night'
  }
}

export function useLightingPreference() {
  const [lighting, setLighting] = useState(readLighting)

  function toggleLighting() {
    const next = lighting === 'sunset' ? 'night' : 'sunset'
    setLighting(next)
    try {
      window.localStorage.setItem(storageKey, next)
    } catch {
      // The toggle works for this visit when browser storage is unavailable.
    }
  }

  return { lighting, toggleLighting }
}

export function LightingToggle({ lighting, onToggle }: { lighting: Lighting; onToggle: () => void }) {
  const isNight = lighting === 'night'

  return (
    <button
      className="lighting-toggle"
      type="button"
      aria-label="Night lighting"
      aria-pressed={isNight}
      title={isNight ? 'Switch to sunset' : 'Switch to night'}
      onClick={onToggle}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isNight ? (
          <path d="M7 16a5 5 0 0 1 10 0M4 17h16m-13 4h10M12 4v3M4.9 8.1 7 10.2m12.1-2.1L17 10.2" />
        ) : (
          <path d="M20.5 15.4A8.8 8.8 0 1 1 8.6 3.5a7.1 7.1 0 0 0 11.9 11.9Z" />
        )}
      </svg>
    </button>
  )
}
