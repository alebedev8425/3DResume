import type { IntroductionContent } from '../content'

interface IntroductionProps {
  introduction: IntroductionContent
}

export function Introduction({ introduction }: IntroductionProps) {
  return (
    <header>
      <h1>{introduction.name}</h1>
      <p>{introduction.headline}</p>
      <p>{introduction.summary}</p>
      <nav className="profile-links" area-label="Profile links">
        <a href="https://github.com/alebedev8425" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/alexander-lebedev-aa7a4b28a/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </nav>
    </header>
  )
}

// export function 
