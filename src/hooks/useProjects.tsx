import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { SITE } from '../data/profile'
import { CACHE_TTL_MS, GithubError, fetchRepos, readCache } from '../services/github'
import type { GithubRepo, Project } from '../types'
import { baseProjects, mergeProjects } from '../utils/projects'

export type GithubStatus = 'loading' | 'live' | 'cached' | 'stale' | 'unavailable'

interface ProjectsValue {
  projects: Project[]
  status: GithubStatus
  fetchedAt: number | null
  error: GithubError | null
  refresh: () => void
  getBySlug: (slug: string) => Project | undefined
}

const Ctx = createContext<ProjectsValue | null>(null)

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => readCache(SITE.githubUsername), [])
  const fresh = !!initial && Date.now() - initial.fetchedAt < CACHE_TTL_MS
  const [repos, setRepos] = useState<GithubRepo[] | null>(initial?.repos ?? null)
  const [status, setStatus] = useState<GithubStatus>(fresh ? 'cached' : 'loading')
  const [fetchedAt, setFetchedAt] = useState<number | null>(initial?.fetchedAt ?? null)
  const [error, setError] = useState<GithubError | null>(null)
  const ctrl = useRef<AbortController | null>(null)

  const load = useCallback(async () => {
    ctrl.current?.abort()
    const c = new AbortController()
    ctrl.current = c
    setStatus('loading')
    setError(null)
    try {
      const r = await fetchRepos(SITE.githubUsername, c.signal)
      setRepos(r.repos)
      setFetchedAt(r.fetchedAt)
      setStatus('live')
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
      setError(e instanceof GithubError ? e : new GithubError('network', 'Could not reach the GitHub API.'))
      setStatus((s) => (repos ? 'stale' : s === 'cached' ? 'stale' : 'unavailable'))
    }
  }, [repos])

  useEffect(() => {
    if (!fresh) void load()
    return () => ctrl.current?.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const projects = useMemo(() => mergeProjects(baseProjects, repos), [repos])

  useEffect(() => {
    if (import.meta.env.DEV && repos) {
      const names = new Set(repos.map((r) => r.name.toLowerCase()))
      const missing = baseProjects.filter((p) => p.visibility !== 'private' && !names.has(p.repo.toLowerCase())).map((p) => p.repo)
      if (missing.length) console.info('[NEXORA] Curated repos with no match on GitHub (check the "repo" field):', missing)
    }
  }, [repos])

  const value = useMemo<ProjectsValue>(
    () => ({ projects, status, fetchedAt, error, refresh: () => void load(), getBySlug: (s) => projects.find((p) => p.slug === s) }),
    [projects, status, fetchedAt, error, load],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useProjects(): ProjectsValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('useProjects must be used inside <ProjectsProvider>')
  return v
}
