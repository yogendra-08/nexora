import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

/** Shared UI state so any page can open YogiAI and tell it which project is on screen. */
interface Value {
  open: boolean
  setOpen: (v: boolean) => void
  /** slug of the project page currently displayed (or null) */
  pageSlug: string | null
  setPageSlug: (s: string | null) => void
  /** prompt to send as soon as the panel opens */
  pending: string | null
  ask: (prompt?: string) => void
  clearPending: () => void
}

const Ctx = createContext<Value | null>(null)

export function AssistantUIProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [pageSlug, setPageSlug] = useState<string | null>(null)
  const [pending, setPending] = useState<string | null>(null)
  const value = useMemo<Value>(
    () => ({
      open,
      setOpen,
      pageSlug,
      setPageSlug,
      pending,
      ask: (prompt) => {
        if (prompt) setPending(prompt)
        setOpen(true)
      },
      clearPending: () => setPending(null),
    }),
    [open, pageSlug, pending],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAssistantUI(): Value {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAssistantUI must be used inside <AssistantUIProvider>')
  return v
}
