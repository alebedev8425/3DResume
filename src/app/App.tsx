import { Introduction } from '../resume/components/Introduction'
import { introduction } from '../resume/content'

export function App() {
  return (
    <main>
      <Introduction introduction={introduction} />
    </main>
  )
}
