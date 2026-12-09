import { PROFILE } from '../data/profile'
import { Reveal } from '../components/Reveal'
import { useProjects } from '../hooks/useProjects'
import { Link } from '../utils/router'
import { ArrowRight } from '../components/Icons'

export function About() {
  const { projects } = useProjects()
  const a = PROFILE.about
  const count = (fn: (tags: string[]) => boolean) => projects.filter((p) => fn(p.tags)).length
  const stats = [
    { n: projects.length, l: 'Projects catalogued' },
    { n: projects.filter((p) => p.category === 'ai-ml').length, l: 'AI & ML builds' },
    { n: projects.filter((p) => p.category === 'iot').length, l: 'Electronics builds' },
    { n: count((t) => t.includes('Python')), l: 'Python projects' },
  ]
  return (
    <section className="section" id="about" data-tour="about" aria-labelledby="about-title">
      <div className="wrap about">
        <Reveal className="about-lead">
          <p className="eyebrow">About</p>
          <h2 id="about-title" className="h2">
            A developer who <em>builds to learn</em>, and learns to build.
          </h2>
          <p className="lede">{a.lead}</p>
          <ul className="chips" aria-label="Interests">
            {PROFILE.interests.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="about-timeline" delay={80}>
          <p className="eyebrow">The path so far</p>
          <ol className="timeline">
            {PROFILE.timeline.map((t) => (
              <li key={t.title} className={t.current ? 'is-current' : ''}>
                <span className="tl-dot" aria-hidden="true" />
                <h3>{t.title}</h3>
                <p className="tl-place">
                  {t.place}
                  {t.current && <span className="tl-now">Now</span>}
                </p>
                <p>{t.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <div className="about-cols">
          <Reveal as="article" delay={0}>
            <h3 className="h4">The journey</h3>
            <p>{a.journey}</p>
            <p>{a.passion}</p>
          </Reveal>
          <Reveal as="article" delay={70}>
            <h3 className="h4">Range</h3>
            <p>{a.interests}</p>
            <p>{a.range}</p>
          </Reveal>
          <Reveal as="article" delay={140}>
            <h3 className="h4">Mindset</h3>
            <p>{a.belief}</p>
            <p>{a.beyond}</p>
          </Reveal>
        </div>

        <Reveal as="dl" className="about-stats">
          {stats.map((s) => (
            <div key={s.l}>
              <dd>{s.n}</dd>
              <dt>{s.l}</dt>
            </div>
          ))}
        </Reveal>

        <Reveal className="about-intern">
          <p>{a.internship}</p>
          <Link to="/projects" className="btn">
            See the work <ArrowRight size={16} />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
