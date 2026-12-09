import { ProjectCard } from '../components/ProjectCard'
import { Reveal } from '../components/Reveal'
import { ArrowRight } from '../components/Icons'
import { useProjects } from '../hooks/useProjects'
import { Link } from '../utils/router'

/** Bento spans repeat every 7 items: [7,5] [5,7] [4,4,4]. */
const SPANS = [7, 5, 5, 7, 4, 4, 4]

export function Featured() {
  const { projects } = useProjects()
  const featured = projects.filter((p) => p.featured)
  if (!featured.length) return null
  return (
    <section className="section" id="featured" aria-labelledby="featured-title">
      <div className="wrap">
        <Reveal className="section-head">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2 id="featured-title" className="h2">
              Featured <em>projects</em>
            </h2>
          </div>
          <p className="section-lede">A handful of the builds I'm proudest of — AI, healthcare, accessibility and developer tooling.</p>
        </Reveal>
        <div className="bento">
          {featured.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 3) * 70} className={`bento-cell span-${SPANS[i % SPANS.length]}`}>
              <ProjectCard project={p} index={i} variant="feature" />
            </Reveal>
          ))}
        </div>
        <Reveal className="section-foot">
          <Link to="/projects" className="btn btn--lg">
            Browse all projects <ArrowRight size={18} />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
