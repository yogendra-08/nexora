import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { CATEGORY_MAP } from '../data/categories'
import { ArrowLeft, ArrowUpRight, Fork, Github, Globe, Lock, Sparkle, Star } from '../components/Icons'
import { Gallery } from '../components/Gallery'
import { ProjectCard } from '../components/ProjectCard'
import { useAssistantUI } from '../hooks/useAssistantUI'
import { useProjects } from '../hooks/useProjects'
import { formatDate } from '../utils/misc'
import { Link } from '../utils/router'
import { relatedProjects } from '../utils/projects'
import { NotFoundPage } from './NotFoundPage'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="dblock">
      <h2 className="dblock-title">{title}</h2>
      {children}
    </section>
  )
}

export function ProjectDetailPage({ slug }: { slug: string }) {
  const { projects, getBySlug } = useProjects()
  const { setPageSlug, ask } = useAssistantUI()
  const p = getBySlug(slug)

  useEffect(() => {
    setPageSlug(p ? p.slug : null)
    return () => setPageSlug(null)
  }, [p?.slug, setPageSlug]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (p) document.title = `${p.name} · NEXORA`
    return () => {
      document.title = 'NEXORA — Ideas engineered into reality · Yogendra Bhange'
    }
  }, [p?.name]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!p) return <NotFoundPage what="project" />

  const cat = CATEGORY_MAP[p.category]
  const related = relatedProjects(projects, p, 3)
  const stack = p.tags
  const missing = [
    !p.problem && 'problem statement',
    !p.objectives?.length && 'objectives',
    !p.howItWorks?.length && 'how it works',
    !p.challenges?.length && 'challenges and solutions',
    !p.future?.length && 'future improvements',
  ].filter(Boolean) as string[]

  return (
    <div className="detail wrap">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/projects" className="back">
          <ArrowLeft size={16} /> Back to projects
        </Link>
        <span aria-hidden="true">/</span>
        <Link to={`/projects?cat=${p.category}`}>{cat.short}</Link>
      </nav>

      <div className="detail-grid">
        <div className="detail-left">
          <Gallery project={p} />
        </div>

        <div className="detail-right">
          <p className="eyebrow">
            {cat.name}
            {p.badge ? ` · ${p.badge}` : ''}
          </p>
          <h1 className="detail-title">{p.name}</h1>
          <p className="detail-intro">{p.summary}</p>

          <div className="detail-meta">
            {p.stars != null && (
              <span>
                <Star size={14} /> {p.stars} {p.stars === 1 ? 'star' : 'stars'}
              </span>
            )}
            {p.forks ? (
              <span>
                <Fork size={14} /> {p.forks} {p.forks === 1 ? 'fork' : 'forks'}
              </span>
            ) : null}
            {p.language && <span>{p.language}</span>}
            {p.updatedAt && <span>Updated {formatDate(p.updatedAt)}</span>}
            {p.defaultBranch && <span>Branch: {p.defaultBranch}</span>}
            {p.fork && <span>Fork</span>}
            {p.isPrivate && (
              <span>
                <Lock size={13} /> Private repository
              </span>
            )}
          </div>

          <div className="detail-cta">
            {p.repoUrl ? (
              <a className="btn btn--solid btn--lg" href={p.repoUrl} target="_blank" rel="noopener noreferrer">
                <Github size={18} /> View on GitHub <ArrowUpRight size={16} />
              </a>
            ) : (
              <span className="btn btn--lg btn--disabled">
                <Lock size={16} /> Private repository
              </span>
            )}
            {p.hasLiveDemo ? (
              <a className="btn btn--lg" href={p.liveDemo} target="_blank" rel="noopener noreferrer">
                <Globe size={18} /> Live demo <ArrowUpRight size={16} />
              </a>
            ) : p.appType === 'web' ? (
              <span className="btn btn--lg btn--disabled" title="Add a liveDemo URL in projects.json to enable this button">
                <Globe size={18} /> Live demo not configured
              </span>
            ) : null}
            {p.links?.map((l) => (
              <a key={l.url} className="btn btn--lg" href={l.url} target="_blank" rel="noopener noreferrer">
                {l.label} <ArrowUpRight size={16} />
              </a>
            ))}
            <button className="btn btn--lg btn--ghost" onClick={() => ask('Summarize this project')}>
              <Sparkle size={17} /> Ask YogiAI
            </button>
          </div>

          {(p.description || p.summary) && (
            <Block title="About this project">
              <p>{p.description || p.summary}</p>
            </Block>
          )}
          {p.problem && (
            <Block title="Problem statement">
              <p>{p.problem}</p>
            </Block>
          )}
          {!!p.objectives?.length && (
            <Block title="Objectives">
              <ul className="dlist">
                {p.objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </Block>
          )}
          {!!p.features?.length && (
            <Block title="Key features">
              <ul className="dlist">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </Block>
          )}
          {stack.length > 0 && (
            <Block title="Technology stack">
              <ul className="tags tags--lg">
                {stack.map((t) => (
                  <li key={t}>
                    <Link to={`/projects?tech=${encodeURIComponent(t)}`}>{t}</Link>
                  </li>
                ))}
              </ul>
            </Block>
          )}
          {!!p.howItWorks?.length && (
            <Block title="How it works">
              <ol className="dlist dlist--num">
                {p.howItWorks.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </Block>
          )}
          {!!p.challenges?.length && (
            <Block title="Challenges and solutions">
              <dl className="challenges">
                {p.challenges.map((c) => (
                  <div key={c.challenge}>
                    <dt>{c.challenge}</dt>
                    <dd>{c.solution}</dd>
                  </div>
                ))}
              </dl>
            </Block>
          )}
          {!!p.future?.length && (
            <Block title="Future improvements">
              <ul className="dlist">
                {p.future.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </Block>
          )}

          {missing.length > 0 && (
            <p className="docnote">
              Not documented yet: {missing.join(', ')}. Only information that is actually known about a project is shown here — more detail can be added in <code>projects.json</code>.
            </p>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="related" aria-labelledby="rel-title">
          <div className="section-head">
            <div>
              <p className="eyebrow">Keep exploring</p>
              <h2 id="rel-title" className="h3">
                Related <em>projects</em>
              </h2>
            </div>
            <Link to="/projects" className="btn btn--sm">
              All projects
            </Link>
          </div>
          <div className="grid grid--3">
            {related.map((r, i) => (
              <ProjectCard key={r.slug} project={r} i={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
