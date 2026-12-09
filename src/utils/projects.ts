import raw from '../data/projects.json'
import { CATEGORY_MAP } from '../data/categories'
import { SITE } from '../data/profile'
import type { CategoryId, GithubRepo, Project, ProjectConfig, SortKey } from '../types'
import { isValidUrl } from './misc'

export const baseProjects = (raw as { projects: ProjectConfig[] }).projects

/** Merge curated config (primary) with live GitHub data (enrichment). Safe with repos = null. */
export function mergeProjects(configs: ProjectConfig[], repos: GithubRepo[] | null): Project[] {
  const byName = new Map<string, GithubRepo>()
  repos?.forEach((r) => byName.set(r.name.toLowerCase(), r))
  const matched = new Set<string>()

  const list: Project[] = configs.map((c, i) => {
    const gh = byName.get(c.repo.toLowerCase())
    if (gh) matched.add(gh.name.toLowerCase())
    const isPrivate = c.visibility === 'private'
    return {
      ...c,
      rank: i,
      isPrivate,
      auto: false,
      githubLinked: !!gh,
      stars: gh ? gh.stars : c.snapshot?.stars ?? null,
      forks: gh ? gh.forks : c.snapshot?.forks ?? null,
      language: gh?.language ?? null,
      updatedAt: gh?.updatedAt ?? null,
      defaultBranch: gh?.defaultBranch ?? null,
      repoUrl: isPrivate ? null : gh?.url ?? `https://github.com/${SITE.githubUsername}/${c.repo}`,
      hasLiveDemo: isValidUrl(c.liveDemo),
      sortTime: 0,
    }
  })

  if (repos && SITE.includeUncuratedRepos) {
    repos
      .filter((r) => !matched.has(r.name.toLowerCase()))
      .forEach((r, j) => {
        list.push({
          slug: `gh-${r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          repo: r.name,
          name: r.name,
          category: 'other',
          appType: 'other',
          tags: r.language ? [r.language] : [],
          summary: r.description || 'No description provided on GitHub yet.',
          description: r.description || '',
          featured: false,
          visibility: 'public',
          fork: r.fork,
          liveDemo: '',
          links: [],
          screenshots: [],
          features: [],
          badge: 'Auto-discovered from GitHub',
          rank: configs.length + j,
          isPrivate: false,
          auto: true,
          githubLinked: true,
          stars: r.stars,
          forks: r.forks,
          language: r.language,
          updatedAt: r.updatedAt,
          defaultBranch: r.defaultBranch,
          repoUrl: r.url,
          hasLiveDemo: false,
          sortTime: 0,
        })
      })
  }

  const visible = SITE.showPrivateProjects ? list : list.filter((p) => !p.isPrivate)

  // sortTime: real timestamps where known; others inherit from the nearest newer (lower-rank) project
  // so private repos keep their position from the screenshots.
  const hasAny = visible.some((p) => p.updatedAt)
  const sorted = [...visible].sort((a, b) => a.rank - b.rank)
  let last = Date.now()
  sorted.forEach((p, idx) => {
    if (p.updatedAt) {
      p.sortTime = Date.parse(p.updatedAt)
      last = p.sortTime
    } else {
      p.sortTime = hasAny ? last - (idx + 1) : -p.rank
    }
  })
  return visible
}

export interface Filters {
  q: string
  category: CategoryId | 'all'
  tech: string[]
  techMode: 'all' | 'any'
  featured: boolean
  sort: SortKey
}

export const DEFAULT_FILTERS: Filters = { q: '', category: 'all', tech: [], techMode: 'all', featured: false, sort: 'newest' }

export function parseFilters(search: string): Filters {
  const p = new URLSearchParams(search)
  const cat = p.get('cat')
  const sort = p.get('sort')
  return {
    q: p.get('q') ?? '',
    category: cat && cat in CATEGORY_MAP ? (cat as CategoryId) : 'all',
    tech: (p.get('tech') ?? '').split(',').map((s) => s.trim()).filter(Boolean),
    techMode: p.get('match') === 'any' ? 'any' : 'all',
    featured: p.get('featured') === '1',
    sort: sort === 'oldest' || sort === 'stars' ? sort : 'newest',
  }
}

export function serializeFilters(f: Filters): string {
  const p = new URLSearchParams()
  if (f.q.trim()) p.set('q', f.q.trim())
  if (f.category !== 'all') p.set('cat', f.category)
  if (f.tech.length) p.set('tech', f.tech.join(','))
  if (f.tech.length > 1 && f.techMode === 'any') p.set('match', 'any')
  if (f.featured) p.set('featured', '1')
  if (f.sort !== 'newest') p.set('sort', f.sort)
  const s = p.toString()
  return s ? `?${s}` : ''
}

export function hasActiveFilters(f: Filters): boolean {
  return !!(f.q.trim() || f.category !== 'all' || f.tech.length || f.featured || f.sort !== 'newest')
}

function haystack(p: Project): string {
  return [p.name, p.repo, p.summary, p.description, p.badge, CATEGORY_MAP[p.category]?.name, p.tags.join(' '), p.features?.join(' ')]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

const hayCache = new WeakMap<Project, string>()
function hay(p: Project) {
  let h = hayCache.get(p)
  if (!h) {
    h = haystack(p)
    hayCache.set(p, h)
  }
  return h
}

export function applyFilters(projects: Project[], f: Filters): Project[] {
  const tokens = f.q.toLowerCase().split(/\s+/).filter(Boolean)
  const techs = f.tech.map((t) => t.toLowerCase())
  const out = projects.filter((p) => {
    if (f.category !== 'all' && p.category !== f.category) return false
    if (f.featured && !p.featured) return false
    if (techs.length) {
      const have = p.tags.map((t) => t.toLowerCase())
      const ok = f.techMode === 'all' ? techs.every((t) => have.includes(t)) : techs.some((t) => have.includes(t))
      if (!ok) return false
    }
    if (tokens.length) {
      const h = hay(p)
      if (!tokens.every((t) => h.includes(t))) return false
    }
    return true
  })
  const s = [...out]
  if (f.sort === 'newest') s.sort((a, b) => b.sortTime - a.sortTime)
  else if (f.sort === 'oldest') s.sort((a, b) => a.sortTime - b.sortTime)
  else s.sort((a, b) => (b.stars ?? -1) - (a.stars ?? -1) || b.sortTime - a.sortTime)
  return s
}

export function techFacets(projects: Project[]): { tag: string; count: number }[] {
  const m = new Map<string, number>()
  projects.forEach((p) => p.tags.forEach((t) => m.set(t, (m.get(t) ?? 0) + 1)))
  return [...m.entries()].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

export function relatedProjects(all: Project[], p: Project, n = 3): Project[] {
  return all
    .filter((x) => x.slug !== p.slug)
    .map((x) => {
      const shared = x.tags.filter((t) => p.tags.includes(t)).length
      return { x, score: (x.category === p.category ? 3 : 0) + shared * 2 + (x.featured ? 0.5 : 0) }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || b.x.sortTime - a.x.sortTime)
    .slice(0, n)
    .map((r) => r.x)
}
