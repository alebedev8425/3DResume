import { education, experience, projects, skills } from '../content'
import { ResumeEntry } from './ResumeEntry'

export function ResumeSections() {
  return (
    <>
      <section className="resume-section" id="experience" aria-labelledby="experience-title">
        <h2 id="experience-title">Experience</h2>
        {experience.map((entry) => <ResumeEntry key={entry.id} entry={entry} />)}
      </section>
      <section className="resume-section" id="projects" aria-labelledby="projects-title">
        <h2 id="projects-title">Projects</h2>
        {projects.map((entry) => <ResumeEntry key={entry.id} entry={entry} />)}
      </section>
      <section className="resume-section" id="skills" aria-labelledby="skills-title">
        <h2 id="skills-title">Skills</h2>
        <dl className="skills-list">
          {skills.map((skill) => (
            <div key={skill.group}>
              <dt>{skill.group}</dt>
              <dd>{skill.items}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="resume-section" id="education" aria-labelledby="education-title">
        <h2 id="education-title">Education &amp; Honors</h2>
        <ResumeEntry entry={education} />
      </section>
    </>
  )
}
