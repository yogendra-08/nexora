import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useAssistantUI } from '../hooks/useAssistantUI'
import { useProjects } from '../hooks/useProjects'
import { useTour } from '../hooks/useTour'
import { getProvider } from '../services/yogiai/provider'
import { DEFAULT_PROMPTS, contextPrompts } from '../services/yogiai/engine'
import type { AssistantReply } from '../services/yogiai/types'
import { CATEGORY_MAP } from '../data/categories'
import { Link, useRouter } from '../utils/router'
import { ArrowRight, Close, Send, Sparkle } from './Icons'

interface Msg {
  id: number
  role: 'user' | 'bot'
  text: string
  reply?: AssistantReply
}

function rich(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  )
}

const WELCOME: Msg = {
  id: 0,
  role: 'bot',
  text: "Hi, I'm YogiAI — a local prototype, not a generative AI model. I answer only from NEXORA's project data and Yogendra's profile.",
}

export function YogiAI() {
  const { open, setOpen, pageSlug, pending, clearPending } = useAssistantUI()
  const { projects, getBySlug } = useProjects()
  const { active: touring } = useTour()
  const { navigate } = useRouter()
  const provider = useMemo(() => getProvider(), [])
  const [msgs, setMsgs] = useState<Msg[]>([WELCOME])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [useContext, setUseContext] = useState(true)
  const listRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const idRef = useRef(1)

  const ctxProject = useContext && pageSlug ? getBySlug(pageSlug) ?? null : null
  const prompts = ctxProject ? contextPrompts() : DEFAULT_PROMPTS

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, busy, open])

  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 120)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  useEffect(() => {
    if (open) setUseContext(true)
  }, [pageSlug, open])

  async function send(text: string) {
    const t = text.trim()
    if (!t || busy) return
    setInput('')
    setMsgs((m) => [...m, { id: idRef.current++, role: 'user', text: t }])
    setBusy(true)
    const reply = await provider.answer(t, { project: ctxProject }, projects)
    await new Promise((r) => setTimeout(r, 220))
    setMsgs((m) => [...m, { id: idRef.current++, role: 'bot', text: reply.text, reply }])
    setBusy(false)
  }

  useEffect(() => {
    if (open && pending) {
      const p = pending
      clearPending()
      void send(p)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pending])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    void send(input)
  }

  if (touring) return null
  return (
    <>
      {!open && (
        <button className="yfab" onClick={() => setOpen(true)} aria-label="Open YogiAI assistant" data-tour-ignore>
          <Sparkle size={18} />
          <span>Ask YogiAI</span>
        </button>
      )}
      {open && (
        <section className="ychat" role="dialog" aria-label="YogiAI assistant" data-tour-ignore>
          <header className="ychat-head">
            <div>
              <p className="ychat-title">
                <Sparkle size={16} /> YogiAI
              </p>
              <p className="ychat-sub">{provider.label} · answers only from project data</p>
            </div>
            <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close assistant">
              <Close size={18} />
            </button>
          </header>

          {ctxProject && (
            <div className="ychat-ctx">
              <span>
                Asking about <strong>{ctxProject.name}</strong>
              </span>
              <button onClick={() => setUseContext(false)} aria-label="Stop using this project as context">
                <Close size={13} />
              </button>
            </div>
          )}

          <div className="ychat-list" ref={listRef} aria-live="polite">
            {msgs.map((m) => (
              <div key={m.id} className={`ymsg ymsg--${m.role} ${m.reply?.kind === 'decline' ? 'is-decline' : ''}`}>
                <p>{rich(m.text)}</p>
                {m.reply?.bullets && (
                  <ul>
                    {m.reply.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
                {m.reply?.projects && (
                  <div className="ymsg-projects">
                    {m.reply.projects.map((p) => (
                      <Link key={p.slug} to={`/projects/${p.slug}`} className="ymsg-proj" onClick={() => undefined}>
                        <span className="ymsg-proj-name">{p.name}</span>
                        <span className="ymsg-proj-meta">
                          {CATEGORY_MAP[p.category].short}
                          {p.tags.length ? ` · ${p.tags.slice(0, 3).join(', ')}` : ''}
                        </span>
                        <ArrowRight size={14} />
                      </Link>
                    ))}
                  </div>
                )}
                {m.reply?.actions && (
                  <div className="ymsg-actions">
                    {m.reply.actions.map((a) => (
                      <button key={a.to} className="btn btn--sm" onClick={() => { navigate(a.to); if (window.innerWidth < 640) setOpen(false) }}>
                        {a.label} <ArrowRight size={13} />
                      </button>
                    ))}
                  </div>
                )}
                {m.reply?.followUps && (
                  <div className="ymsg-chips">
                    {m.reply.followUps.map((f) => (
                      <button key={f} onClick={() => void send(f)}>
                        {f}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="ymsg ymsg--bot ymsg--typing" aria-label="YogiAI is typing">
                <span /> <span /> <span />
              </div>
            )}
          </div>

          {msgs.length <= 1 && (
            <div className="ychat-prompts">
              <p className="eyebrow">Try asking</p>
              {prompts.map((p) => (
                <button key={p} onClick={() => void send(p)}>
                  {p}
                </button>
              ))}
            </div>
          )}

          <form className="ychat-form" onSubmit={submit}>
            <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about a project or Yogendra…" aria-label="Your question" maxLength={240} />
            <button className="icon-btn icon-btn--solid" type="submit" disabled={!input.trim() || busy} aria-label="Send">
              <Send size={17} />
            </button>
          </form>
          <p className="ychat-note">Prototype: matches your words to project data. It may miss things and won't answer unrelated questions.</p>
        </section>
      )}
    </>
  )
}
