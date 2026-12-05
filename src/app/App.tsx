import { ContactForm } from '../resume/components/ContactForm'
import { Introduction } from '../resume/components/Introduction'
import { ResumeSections } from '../resume/components/ResumeSections'
import { introduction } from '../resume/content'

export function App() {
  return (
    <main>
      <Introduction introduction={introduction} />
      <div className="reading-column resume-body">
        <ResumeSections />
        <ContactForm />
      </div>
    </main>
  )
}
