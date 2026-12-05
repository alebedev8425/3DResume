import type { RefObject } from 'react'
import type { JourneySnapshot } from '../journey/useScrollJourney'

export interface SceneInputs {
  readonly journey: RefObject<JourneySnapshot>
  readonly lighting: 'sunset' | 'night'
  readonly reducedMotion: boolean
}
