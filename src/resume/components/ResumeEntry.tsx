import type { ResumeEntryContent } from '../content'

export function ResumeEntry({ entry }: { entry: ResumeEntryContent }) {
  const headingId = `${entry.id}-title`

  return (
    <article className="resume-entry" aria-labelledby={headingId}>
      <div className="entry-heading">
        <h3 id={headingId}>{entry.title}</h3>
        <p className="entry-dates">{entry.dates}</p>
      </div>
      {entry.subtitle && <p className="entry-subtitle">{entry.subtitle}</p>}
      {entry.technologies && <p className="entry-technologies">{entry.technologies}</p>}
      <p className="entry-summary">{entry.summary}</p>
      <ul className="entry-points">
        {entry.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
      </ul>
      {entry.sourceUrl && (
        <a
          className="text-link source-link"
          href={entry.sourceUrl}
          aria-label={`GitHub source for ${entry.title}`}
        >
          GitHub source
        </a>
      )}
      {entry.details && entry.details.length > 0 && (
        <details className="entry-details">
          <summary>
            More details<span className="visually-hidden"> about {entry.title}</span>
          </summary>
          <ul className="entry-points">
            {entry.details.map((detail) => <li key={detail}>{detail}</li>)}
          </ul>
        </details>
      )}
    </article>
  )
}
