import { CATEGORY_MAP } from '../data/categories'
import type { Project } from '../types'
import { compact, pad2 } from '../utils/misc'
import { Link } from '../utils/router'
import { ArrowUpRight, Fork, Github, Globe, Lock, Star } from './Icons'
import { ProjectCover } from './ProjectCover'

interface Props {
  project: Project
  index?: number
  variant?: 'default' | 'feature'
  /** stagger index for the enter animation */
  i?: number
}

export function ProjectCard({ project: p, index, variant = 'default', i = 0 }: Props) {
  const cat = CATEGORY_MAP[p.category]
  const feature = variant === 'feature'
  return (
    <article className={`pcard ${feature ? 'pcard--feature' : ''} ${p.featured ? 'is-featured' : ''}`} style={{ ['--i' as string]: Math.min(i, 12) }}>
      <div className="pcard-media">
        <ProjectCover project={p} />
        {index != null && <span className="pcard-index">{pad2(index + 1)}</span>}
        {p.featured && !feature && <span className="pcard-flag">Featured</span>}
        {p.isPrivate && (
          <span className="pcard-flag pcard-flag--private">
            <Lock size={12} /> Private
          </span>
        )}
      </div>
      <div className="pcard-body">
        <div className="pcard-meta">
          <span>{cat.short}</span>
          {p.badge && <span className="pcard-badge">{p.badge}</span>}
        </div>
        <h3 className="pcard-title">
          <Link to={`/projects/${p.slug}`} className="pcard-link">
            {p.name}
          </Link>
        </h3>
        <p className="pcard-desc">{p.summary}</p>
        {p.tags.length > 0 && (
          <ul className="tags" aria-label="Technologies">
            {p.tags.slice(0, feature ? 6 : 4).map((t) => (
              <li key={t}>{t}</li>
            ))}
            {p.tags.length > (feature ? 6 : 4) && <li className="tags-more">+{p.tags.length - (feature ? 6 : 4)}</li>}
          </ul>
        )}
        <div className="pcard-foot">
          <div className="pcard-stats" aria-label="GitHub statistics">
            {p.stars != null && (
              <span title="GitHub stars">
                <Star size={13} /> {compact(p.stars)}
              </span>
            )}
            {p.forks ? (
              <span title="Forks">
                <Fork size={13} /> {compact(p.forks)}
              </span>
            ) : null}
          </div>
          <div className="pcard-actions">
            {p.hasLiveDemo && (
              <a className="btn btn--sm btn--solid" href={p.liveDemo} target="_blank" rel="noopener noreferrer">
                <Globe size={14} /> Live demo
              </a>
            )}
            {p.repoUrl ? (
              <a className="btn btn--sm" href={p.repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on GitHub`}>
                <Github size={14} /> GitHub <ArrowUpRight size={13} />
              </a>
            ) : (
              <span className="btn btn--sm btn--disabled" title="This repository is private">
                <Lock size={13} /> Private repo
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
