import { useRef } from 'react'
import { useScrollJourney } from '../journey/useScrollJourney'
import { ContactForm } from '../resume/components/ContactForm'
import { Introduction } from '../resume/components/Introduction'
import { ResumeSections } from '../resume/components/ResumeSections'
import { introduction } from '../resume/content'
import { SceneHost } from '../scene/SceneHost'
import { LightingToggle, useLightingPreference } from './LightingToggle'

export function App() {
  const contentRef = useRef<HTMLElement>(null)
  const journey = useScrollJourney(contentRef)
  const { lighting, toggleLighting } = useLightingPreference()

  return (
    <>
      <SceneHost journey={journey} lighting={lighting} />
      <LightingToggle lighting={lighting} onToggle={toggleLighting} />
      <main ref={contentRef}>
        <Introduction introduction={introduction} />
        <div className="reading-column resume-body">
          <ResumeSections />
          <ContactForm />
        </div>
      </main>
    </>
  )
}
