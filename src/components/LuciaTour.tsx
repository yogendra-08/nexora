import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { useTour } from '../hooks/useTour'
import { useReducedMotion } from '../hooks/ui'
import { useRouter } from '../utils/router'
import { ArrowLeft, ArrowRight, Close } from './Icons'
import { Lucia } from './Lucia'

interface Box {
  top: number
  left: number
  width: number
  height: number
}
const PAD = 10
const CARD_W = 372

/**
 * Guided tour. It never blocks the page: the dimmed backdrop and spotlight have pointer-events: none,
 * so the visitor can keep scrolling and clicking while Lucia talks.
 */
export function LuciaTour() {
  const { active, index, steps, step, next, prev, skip } = useTour()
  const { path, navigate } = useRouter()
  const reduced = useReducedMotion()
  const [box, setBox] = useState<Box | null>(null)
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight })
  const [cardH, setCardH] = useState(260)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const nextRef = useRef<HTMLButtonElement | null>(null)
  const elRef = useRef<HTMLElement | null>(null)

  // 1) Go to the step's route, 2) wait for the target, 3) scroll it into view.
  useEffect(() => {
    if (!active) return
    elRef.current = null
    setBox(null)
    if (step.route && step.route.split('?')[0] !== path) navigate(step.route)
    if (!step.target) return
    let cancelled = false
    let tries = 0
    const find = () => {
      if (cancelled) return
      const el = document.querySelector<HTMLElement>(step.target!)
      if (el) {
        elRef.current = el
        const small = window.innerWidth < 640
        const r = el.getBoundingClientRect()
        const tall = r.height > window.innerHeight * 0.55
        const y = window.scrollY + r.top - (small || tall ? 84 : Math.max(84, (window.innerHeight - r.height) / 2 - 60))
        window.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' })
      } else if (tries++ < 40) {
        window.setTimeout(find, 100)
      }
    }
    window.setTimeout(find, 60)
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, step.id])

  // Track the target's rectangle (handles smooth scrolling, layout shifts, resize).
  useEffect(() => {
    if (!active) return
    let raf = 0
    const tick = () => {
      const el = elRef.current
      if (el && el.isConnected) {
        const r = el.getBoundingClientRect()
        setBox((b) =>
          b && Math.abs(b.top - r.top) < 0.5 && Math.abs(b.left - r.left) < 0.5 && Math.abs(b.width - r.width) < 0.5 && Math.abs(b.height - r.height) < 0.5
            ? b
            : { top: r.top, left: r.left, width: r.width, height: r.height },
        )
      }
      setVp((v) => (v.w === window.innerWidth && v.h === window.innerHeight ? v : { w: window.innerWidth, h: window.innerHeight }))
      const h = cardRef.current?.offsetHeight
      if (h) setCardH((c) => (c === h ? c : h))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active])

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skip()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, next, prev, skip])

  useEffect(() => {
    if (active) nextRef.current?.focus({ preventScroll: true })
  }, [active, index])

  if (!active) return null

  const mobile = vp.w < 640
  const cardW = Math.min(CARD_W, vp.w - 24)
  const highlight = !!(step.target && box && box.width > 0)

  let style: CSSProperties
  if (mobile || !highlight) {
    style = mobile ? { left: 12, right: 12, bottom: 12 } : { left: 24, bottom: 24, width: cardW }
  } else {
    const b = box!
    const gap = 18
    const below = vp.h - (b.top + b.height + PAD) >= cardH + gap + 12
    const above = b.top - PAD >= cardH + gap + 12
    const left = Math.min(Math.max(16, b.left), vp.w - cardW - 16)
    if (below) style = { top: b.top + b.height + PAD + gap, left, width: cardW }
    else if (above) style = { top: b.top - PAD - gap - cardH, left, width: cardW }
    else style = { left: 24, bottom: 24, width: cardW }
  }

  const last = index === steps.length - 1
  return (
    <div className="tour" aria-live="polite">
      {highlight ? (
        <div
          className="tour-spot"
          style={{ top: box!.top - PAD, left: box!.left - PAD, width: box!.width + PAD * 2, height: box!.height + PAD * 2 }}
        />
      ) : (
        <div className="tour-dim" />
      )}
      <div ref={cardRef} className={`tour-card ${index === 0 ? 'tour-card--intro' : ''}`} style={style} role="dialog" aria-label={`Lucia's tour, step ${index + 1} of ${steps.length}`}>
        <button className="tour-x" onClick={skip} aria-label="Skip tour">
          <Close size={16} />
        </button>
        <div className="tour-head">
          {index !== 0 && <Lucia key={step.id} size={52} mood="talk" alt="" />}
          <div>
            <p className="eyebrow">Lucia · Guide</p>
            <h2 className="tour-title">{step.title}</h2>
          </div>
          {index === 0 && <Lucia variant="bust" size={150} mood="wink" alt="" />}
        </div>
        <p className="tour-body">{step.body}</p>
        <div className="tour-foot">
          <div className="tour-dots" aria-hidden="true">
            {steps.map((s, i) => (
              <span key={s.id} className={i === index ? 'on' : i < index ? 'done' : ''} />
            ))}
          </div>
          <span className="tour-count">
            {index + 1} / {steps.length}
          </span>
        </div>
        <div className="tour-actions">
          <button className="tour-skip" onClick={skip}>
            Skip tour
          </button>
          <div className="tour-nav">
            <button className="btn btn--sm" onClick={prev} disabled={index === 0}>
              <ArrowLeft size={14} /> Back
            </button>
            <button ref={nextRef} className="btn btn--sm btn--solid" onClick={next}>
              {last ? 'Finish' : 'Next'} {!last && <ArrowRight size={14} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
