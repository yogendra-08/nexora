import { PROFILE, SITE } from '../data/profile'
import { useTour } from '../hooks/useTour'
import { Link } from '../utils/router'
import { ArrowUp, Github, Globe, Linkedin, Mail, Refresh } from './Icons'
import { Logo } from './Navbar'

export function Footer() {
  const { start } = useTour()
  const l = PROFILE.links
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Logo />
          <p className="footer-tag">{SITE.tagline}</p>
          <p className="footer-by">by {PROFILE.name}</p>
        </div>
        <nav aria-label="Footer" className="footer-nav">
          <Link to="/">Home</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/#about">About</Link>
          <Link to="/#contact">Contact</Link>
        </nav>
        <div className="footer-social">
          <a href={l.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <Github size={18} />
          </a>
          <a href={`https://${l.linkedin.replace(/^https?:\/\//, '')}`} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <Linkedin size={18} />
          </a>
          <a href={`mailto:${l.email}`} aria-label="Email">
            <Mail size={18} />
          </a>
          {l.portfolio && (
            <a href={l.portfolio} target="_blank" rel="noopener noreferrer" aria-label="Portfolio">
              <Globe size={18} />
            </a>
          )}
          <a className="footer-mail" href={`mailto:${l.email}`}>
            {l.email}
          </a>
        </div>
      </div>
      <div className="wrap footer-base">
        <p>
          © {new Date().getFullYear()} {PROFILE.name}. All rights reserved.
        </p>
        <div className="footer-actions">
          <button onClick={start}>
            <Refresh size={14} /> Restart Lucia's tour
          </button>
          <button onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>
            Back to top <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  )
}
