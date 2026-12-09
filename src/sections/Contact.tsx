import { useState } from 'react'
import { PROFILE } from '../data/profile'
import { Reveal } from '../components/Reveal'
import { ArrowUpRight, Check, Copy, Github, Globe, Linkedin, Mail } from '../components/Icons'

export function Contact() {
  const l = PROFILE.links
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(l.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${l.email}`
    }
  }
  const links = [
    { label: 'GitHub', value: '@yogendra-08', href: l.github, icon: <Github size={20} /> },
    { label: 'LinkedIn', value: 'in/yogendra-bhange', href: `https://${l.linkedin.replace(/^https?:\/\//, '')}`, icon: <Linkedin size={20} /> },
    { label: 'Email', value: l.email, href: `mailto:${l.email}`, icon: <Mail size={20} /> },
    ...(l.portfolio ? [{ label: 'Portfolio', value: l.portfolio.replace(/^https?:\/\//, ''), href: l.portfolio, icon: <Globe size={20} /> }] : []),
  ]
  return (
    <section className="section section--contact" id="contact" data-tour="contact" aria-labelledby="contact-title">
      <div className="wrap contact">
        <Reveal>
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title" className="h1 contact-title">
            Have an idea?
            <br />
            Let's <em>engineer</em> it.
          </h2>
          <p className="lede">Open to conversations about projects, collaborations and opportunities. The fastest way to reach me is email.</p>
          <div className="contact-mail">
            <a className="btn btn--solid btn--lg" href={`mailto:${l.email}`}>
              <Mail size={18} /> {l.email}
            </a>
            <button className="btn btn--lg" onClick={copy} aria-live="polite">
              {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? 'Copied' : 'Copy email'}
            </button>
          </div>
        </Reveal>
        <Reveal as="ul" className="contact-links" delay={100}>
          {links.map((x) => (
            <li key={x.label}>
              <a href={x.href} target={x.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
                <span className="cl-icon">{x.icon}</span>
                <span className="cl-text">
                  <small>{x.label}</small>
                  {x.value}
                </span>
                <ArrowUpRight size={18} />
              </a>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
