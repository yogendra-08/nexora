import { useEffect, useState } from 'react'
import { PROFILE } from '../data/profile'
import { useScrollDirection } from '../hooks/ui'
import { Link, useRouter } from '../utils/router'
import { Close, Github, Menu } from './Icons'

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" className="logo" onClick={onClick} aria-label="NEXORA home">
      <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M14 50V14h5.4l25.2 26.5V14H50v36h-5.4L19.4 23.5V50z" fill="currentColor" />
        <circle cx="53" cy="12" r="4" fill="var(--accent)" />
      </svg>
      <span>NEXORA</span>
    </Link>
  )
}

const LINKS = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'projects', label: 'Projects', to: '/projects' },
  { id: 'about', label: 'About', to: '/#about' },
  { id: 'contact', label: 'Contact', to: '/#contact' },
]

export function Navbar() {
  const { path, hash } = useRouter()
  const { hidden, scrolled } = useScrollDirection()
  const [open, setOpen] = useState(false)
  const [section, setSection] = useState<'home' | 'about' | 'contact'>('home')

  useEffect(() => setOpen(false), [path, hash])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // lightweight scroll-spy for the home page sections
  useEffect(() => {
    if (path !== '/') return
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const line = window.innerHeight * 0.4
        const c = document.getElementById('contact')?.getBoundingClientRect().top ?? Infinity
        const a = document.getElementById('about')?.getBoundingClientRect().top ?? Infinity
        setSection(c < line ? 'contact' : a < line ? 'about' : 'home')
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      window.removeEventListener('scroll', on)
      cancelAnimationFrame(raf)
    }
  }, [path])

  const active = path.startsWith('/projects') ? 'projects' : path === '/' ? section : ''

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${hidden && !open ? 'is-hidden' : ''}`}>
      <div className="nav-inner">
        <Logo />
        <nav aria-label="Primary" className="nav-links">
          {LINKS.map((l) => (
            <Link key={l.id} to={l.to} className={active === l.id ? 'is-active' : ''} aria-current={active === l.id ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="nav-right">
          <a className="nav-gh" href={PROFILE.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
            <Github size={18} />
          </a>
          <button className="nav-burger" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <Close size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      <div id="mobile-menu" className={`mmenu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <nav aria-label="Mobile">
          {LINKS.map((l, i) => (
            <Link key={l.id} to={l.to} tabIndex={open ? 0 : -1} className={active === l.id ? 'is-active' : ''} style={{ transitionDelay: `${open ? 60 + i * 50 : 0}ms` }}>
              <span className="mmenu-n">0{i + 1}</span>
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="mmenu-foot">Ideas engineered into reality.</p>
      </div>
    </header>
  )
}
