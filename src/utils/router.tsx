import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react'

/**
 * A deliberately tiny History-API router (no dependency). Netlify's SPA redirect in netlify.toml
 * makes deep links like /projects/medisafe-health-locker work on refresh.
 */
interface Loc {
  path: string
  search: string
  hash: string
}
interface RouterValue extends Loc {
  navigate: (to: string, opts?: { replace?: boolean }) => void
}

const Ctx = createContext<RouterValue | null>(null)
const read = (): Loc => ({ path: window.location.pathname, search: window.location.search, hash: window.location.hash })

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState<Loc>(read)
  useEffect(() => {
    const on = () => setLoc(read())
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])
  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    const url = new URL(to, window.location.href)
    if (url.origin !== window.location.origin) {
      window.location.href = to
      return
    }
    const next = url.pathname + url.search + url.hash
    if (next === window.location.pathname + window.location.search + window.location.hash) return
    window.history[opts?.replace ? 'replaceState' : 'pushState'](null, '', next)
    setLoc(read())
  }, [])
  const value = useMemo(() => ({ ...loc, navigate }), [loc, navigate])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useRouter(): RouterValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('useRouter must be used inside <RouterProvider>')
  return v
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string
}
export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter()
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (rest.target === '_blank') return
    e.preventDefault()
    navigate(to)
  }
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  )
}

export function matchProjectRoute(path: string): string | null {
  const m = /^\/projects\/([^/]+)\/?$/.exec(path)
  return m ? decodeURIComponent(m[1]) : null
}
