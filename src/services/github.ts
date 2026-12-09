import type { GithubRepo } from '../types'
import { storageGet, storageSet } from '../utils/misc'

/**
 * Public GitHub REST API client. No token is ever used or accepted here: anything shipped to the
 * browser is public. Unauthenticated access allows 60 requests/hour per visitor IP, so results
 * are cached in localStorage for an hour and stale data is served when the API is unavailable.
 */
const CACHE_KEY = 'nexora.github.repos.v1'
export const CACHE_TTL_MS = 60 * 60 * 1000
const MAX_PAGES = 5

export type GithubErrorKind = 'rate-limit' | 'not-found' | 'network' | 'http'

export class GithubError extends Error {
  kind: GithubErrorKind
  resetAt?: number
  constructor(kind: GithubErrorKind, message: string, resetAt?: number) {
    super(message)
    this.kind = kind
    this.resetAt = resetAt
  }
}

interface CacheShape {
  user: string
  fetchedAt: number
  repos: GithubRepo[]
}

export function readCache(user: string): CacheShape | null {
  const raw = storageGet(CACHE_KEY)
  if (!raw) return null
  try {
    const c = JSON.parse(raw) as CacheShape
    if (c && c.user === user && Array.isArray(c.repos)) return c
  } catch {
    /* corrupt cache */
  }
  return null
}

function writeCache(c: CacheShape) {
  storageSet(CACHE_KEY, JSON.stringify(c))
}

interface RawRepo {
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  html_url: string
  updated_at: string
  pushed_at: string | null
  default_branch: string
  fork: boolean
  archived: boolean
  topics?: string[]
}

function mapRepo(r: RawRepo): GithubRepo {
  return {
    name: r.name,
    description: r.description,
    language: r.language,
    stars: r.stargazers_count,
    forks: r.forks_count,
    url: r.html_url,
    updatedAt: r.updated_at,
    pushedAt: r.pushed_at,
    defaultBranch: r.default_branch,
    fork: r.fork,
    archived: r.archived,
    topics: r.topics ?? [],
  }
}

export async function fetchRepos(user: string, signal?: AbortSignal): Promise<{ repos: GithubRepo[]; fetchedAt: number }> {
  const all: GithubRepo[] = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    let res: Response
    try {
      res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=updated&page=${page}`, {
        signal,
        headers: { Accept: 'application/vnd.github+json' },
      })
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw e
      throw new GithubError('network', 'Could not reach the GitHub API.')
    }
    if (!res.ok) {
      const remaining = res.headers.get('x-ratelimit-remaining')
      if ((res.status === 403 || res.status === 429) && remaining === '0') {
        const reset = Number(res.headers.get('x-ratelimit-reset'))
        throw new GithubError('rate-limit', 'GitHub API rate limit reached.', reset ? reset * 1000 : undefined)
      }
      if (res.status === 404) throw new GithubError('not-found', `GitHub user "${user}" was not found.`)
      throw new GithubError('http', `GitHub API responded with ${res.status}.`)
    }
    const batch = (await res.json()) as RawRepo[]
    all.push(...batch.map(mapRepo))
    if (batch.length < 100) break
  }
  const fetchedAt = Date.now()
  writeCache({ user, fetchedAt, repos: all })
  return { repos: all, fetchedAt }
}
