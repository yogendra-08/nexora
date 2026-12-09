import { CATEGORIES } from '../data/categories'
import { PROFILE } from '../data/profile'
import { useProjects } from '../hooks/useProjects'
import { ArrowRight, ChevronDown } from '../components/Icons'
import { Link } from '../utils/router'

export function Hero() {
  const { projects } = useProjects()
  const h = PROFILE.hero
  const tech = new Set(projects.flatMap((p) => p.tags)).size
  return (
    <section className="hero" data-tour="hero" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-glow" />
        <svg className="hero-orbit" viewBox="0 0 600 600">
          <g fill="none" stroke="rgba(236,230,220,.1)">
            <circle cx="300" cy="300" r="120" />
            <circle cx="300" cy="300" r="190" strokeDasharray="2 6" />
            <circle cx="300" cy="300" r="260" />
            <path d="M300 20v560M20 300h560" strokeOpacity=".5" />
          </g>
          <g className="orbit-a">
            <circle cx="300" cy="40" r="4.5" fill="#e2453c" />
            <circle cx="560" cy="300" r="3" fill="rgba(236,230,220,.55)" />
          </g>
          <g className="orbit-b">
            <circle cx="300" cy="110" r="3" fill="rgba(236,230,220,.6)" />
            <circle cx="110" cy="300" r="4" fill="rgba(236,230,220,.35)" />
          </g>
          <text x="300" y="352" textAnchor="middle" fontFamily="'Instrument Serif', Georgia, serif" fontStyle="italic" fontSize="170" fill="rgba(236,230,220,.06)">
            N
          </text>
        </svg>
        <span className="hero-tag t1">Full-Stack</span>
        <span className="hero-tag t2">AI / ML</span>
        <span className="hero-tag t3">Electronics</span>
      </div>

      <div className="wrap hero-inner">
        <p className="eyebrow hero-in" style={{ ['--d' as string]: '0ms' }}>
          <span className="dot" /> NEXORA · Ideas engineered into reality
        </p>
        <h1 id="hero-title" className="hero-title">
          <span className="hero-in hero-hi" style={{ ['--d' as string]: '80ms' }}>
            {h.greeting}
          </span>
          <span className="hero-in hero-name" style={{ ['--d' as string]: '180ms' }}>
            Yogendra
          </span>
          <span className="hero-in hero-name hero-name--2" style={{ ['--d' as string]: '280ms' }}>
            Bhange<span className="accent">.</span>
          </span>
        </h1>
        <p className="hero-roles hero-in" style={{ ['--d' as string]: '400ms' }}>
          {h.roles.map((r, i) => (
            <span key={r}>
              {i > 0 && <i aria-hidden="true">·</i>}
              {r}
            </span>
          ))}
        </p>
        <p className="hero-intro hero-in" style={{ ['--d' as string]: '480ms' }}>
          {h.intro}
        </p>
        <div className="hero-cta hero-in" style={{ ['--d' as string]: '560ms' }}>
          <Link to="/projects" className="btn btn--solid btn--lg">
            Explore projects <ArrowRight size={18} />
          </Link>
          <Link to="/#about" className="btn btn--lg">
            About me
          </Link>
        </div>

        <dl className="hero-stats hero-in" style={{ ['--d' as string]: '680ms' }}>
          <div>
            <dt>Projects catalogued</dt>
            <dd>{projects.length}</dd>
          </div>
          <div>
            <dt>Categories</dt>
            <dd>{CATEGORIES.length}</dd>
          </div>
          <div>
            <dt>Technologies tagged</dt>
            <dd>{tech}</dd>
          </div>
        </dl>
      </div>

      <a className="scroll-cue" href="#featured" onClick={(e) => { e.preventDefault(); document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' }) }} aria-label="Scroll to featured work">
        <span>Scroll</span>
        <ChevronDown size={16} />
      </a>
    </section>
  )
}
