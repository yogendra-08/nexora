import { useEffect, useRef, useState } from 'react'
import { useAssistantUI } from '../hooks/useAssistantUI'
import { useTour } from '../hooks/useTour'
import { useRouter } from '../utils/router'
import { Close, Compass, Refresh, Sparkle } from './Icons'
import { Lucia } from './Lucia'

/** Lucia's floating entry point (bottom-left): restart the tour, jump to projects, open YogiAI. */
export function LuciaDock() {
  const { active, start } = useTour()
  const { navigate } = useRouter()
  const { ask } = useAssistantUI()
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (active) return null
  return (
    <div className="ldock" ref={wrap} data-tour-ignore>
      {open && (
        <div className="ldock-menu" role="menu">
          <div className="ldock-hello">
            <div>
              <p className="eyebrow">Lucia · Guide</p>
              <p>Need a hand finding your way around?</p>
            </div>
            <Lucia variant="bust" size={112} className="ldock-bust" alt="" eager={false} />
          </div>
          <button role="menuitem" onClick={() => { setOpen(false); start() }}>
            <Refresh size={16} /> Restart the tour
          </button>
          <button role="menuitem" onClick={() => { setOpen(false); navigate('/projects') }}>
            <Compass size={16} /> Browse all projects
          </button>
          <button role="menuitem" onClick={() => { setOpen(false); ask() }}>
            <Sparkle size={16} /> Ask YogiAI
          </button>
        </div>
      )}
      <button className="ldock-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Close Lucia menu' : 'Open Lucia, your guide'}>
        {open ? <Close size={20} /> : <Lucia size={52} />}
      </button>
    </div>
  )
}
