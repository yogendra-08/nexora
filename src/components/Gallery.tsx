import { useCallback, useEffect, useRef, useState } from 'react'
import type { Project } from '../types'
import { ChevronLeft, ChevronRight, Close, Expand } from './Icons'
import { ProjectCover } from './ProjectCover'

interface Item {
  src?: string
  /** generated artwork base path */
  art?: string
}

function Frame({ project, item, eager }: { project: Project; item: Item; eager?: boolean }) {
  return item.art ? (
    <ProjectCover project={project} art={item.art} eager={eager} sizes="(min-width: 1000px) 56vw, 100vw" />
  ) : item.src ? (
    <img src={item.src} alt={`${project.name} screenshot`} loading={eager ? 'eager' : 'lazy'} decoding="async" />
  ) : (
    <ProjectCover project={project} generated />
  )
}

export function Gallery({ project }: { project: Project }) {
  const shots = project.screenshots ?? []
  const arts = [project.cover, ...(project.artwork ?? [])].filter((a): a is string => !!a)
  const items: Item[] = shots.length ? shots.map((src) => ({ src })) : arts.length ? arts.map((art) => ({ art })) : [{}]
  const [i, setI] = useState(0)
  const [lb, setLb] = useState(false)
  const opener = useRef<HTMLButtonElement | null>(null)
  const closeBtn = useRef<HTMLButtonElement | null>(null)
  const n = items.length

  useEffect(() => setI(0), [project.slug])
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n])

  useEffect(() => {
    if (!lb) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLb(false)
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    closeBtn.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      opener.current?.focus({ preventScroll: true })
    }
  }, [lb, go])

  return (
    <div className="gallery" data-tour="gallery">
      <div className="gallery-main">
        <button ref={opener} className="gallery-open" onClick={() => setLb(true)} aria-label="Open image full screen">
          <div key={`${project.slug}-${i}`} className="gallery-frame">
            <Frame project={project} item={items[i]} eager />
          </div>
          <span className="gallery-expand">
            <Expand size={16} /> Expand
          </span>
        </button>
        {n > 1 && (
          <>
            <button className="gallery-nav gallery-nav--prev" onClick={() => go(-1)} aria-label="Previous image">
              <ChevronLeft size={20} />
            </button>
            <button className="gallery-nav gallery-nav--next" onClick={() => go(1)} aria-label="Next image">
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {n > 1 && (
        <ul className="gallery-thumbs" aria-label="Project images">
          {items.map((it, idx) => (
            <li key={idx}>
              <button className={idx === i ? 'is-on' : ''} onClick={() => setI(idx)} aria-label={`Show image ${idx + 1}`} aria-current={idx === i}>
                <Frame project={project} item={it} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {!shots.length && (
        <p className="gallery-note">
          Illustrative artwork generated for NEXORA — not a screenshot of the project. Real screenshots replace it once they're added to <code>projects.json</code>.
        </p>
      )}

      {lb && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${project.name} images`} onClick={(e) => e.target === e.currentTarget && setLb(false)}>
          <button ref={closeBtn} className="lightbox-close" onClick={() => setLb(false)} aria-label="Close">
            <Close size={22} />
          </button>
          {n > 1 && (
            <button className="lightbox-nav lightbox-nav--prev" onClick={() => go(-1)} aria-label="Previous">
              <ChevronLeft size={26} />
            </button>
          )}
          <div key={`lb-${i}`} className="lightbox-stage">
            <Frame project={project} item={items[i]} eager />
          </div>
          {n > 1 && (
            <button className="lightbox-nav lightbox-nav--next" onClick={() => go(1)} aria-label="Next">
              <ChevronRight size={26} />
            </button>
          )}
          <p className="lightbox-count">
            {project.name} · {i + 1} / {n}
          </p>
        </div>
      )}
    </div>
  )
}
