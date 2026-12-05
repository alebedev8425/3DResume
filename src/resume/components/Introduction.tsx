import type { ReactNode } from 'react'
import type { IntroductionContent, ProfileLink } from '../content'

interface IntroductionProps {
  introduction: IntroductionContent
}

const icons: Record<ProfileLink['kind'], ReactNode> = {
  linkedin: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 11v6m0-10v.01M12 17v-6m0 2.5a2.5 2.5 0 0 1 5 0V17" />
    </>
  ),
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.6 9.6 0 0 1 12 6.83c.85 0 1.71.11 2.51.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"
    />
  ),
  resume: (
    <>
      <path d="M6 3h8l4 4v14H6zM14 3v5h4m-9 4h6m-6 4h6" />
    </>
  ),
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
}

export function Introduction({ introduction }: IntroductionProps) {
  return (
    <header className="intro reading-column" id="introduction">
      <h1>{introduction.name}</h1>
      <p className="intro-headline">{introduction.headline}</p>
      <p className="intro-summary">{introduction.summary}</p>
      <nav aria-label="Profile links">
        <ul className="profile-links">
          {introduction.links.map((link) => {
            const opensNewTab = link.kind === 'linkedin' || link.kind === 'github'

            return (
              <li key={link.kind}>
                <a
                  href={link.href}
                  download={link.kind === 'resume' || undefined}
                  target={opensNewTab ? '_blank' : undefined}
                  rel={opensNewTab ? 'noopener noreferrer' : undefined}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {icons[link.kind]}
                  </svg>
                  {link.label}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}
