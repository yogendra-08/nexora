export type CategoryId =
  | 'ai-ml'
  | 'web'
  | 'iot'
  | 'security-tools'
  | 'python-automation'
  | 'dsa'
  | 'academic'
  | 'games-creative'
  | 'other'

export type AppType =
  | 'web'
  | 'desktop'
  | 'mobile'
  | 'hardware'
  | 'script'
  | 'extension'
  | 'notebook'
  | 'notes'
  | 'game'
  | 'other'

export interface ExtraLink {
  label: string
  url: string
}

export interface Challenge {
  challenge: string
  solution: string
}

/** One entry of src/data/projects.json — the curated, primary source of truth. */
export interface ProjectConfig {
  slug: string
  repo: string
  name: string
  category: CategoryId
  appType: AppType
  tags: string[]
  summary: string
  description?: string
  featured?: boolean
  visibility?: 'public' | 'private'
  fork?: boolean
  badge?: string
  /** Live website URL. Empty string = not configured (button hidden/disabled). */
  liveDemo?: string
  links?: ExtraLink[]
  /** Paths under /public, e.g. "/images/projects/my-app/1.png" */
  screenshots?: string[]
  /** Generated cover artwork base path (no size suffix), e.g. "/images/projects/<slug>/cover". Real screenshots take priority. */
  cover?: string
  /** Extra generated artwork base paths used in the detail gallery when there are no screenshots. */
  artwork?: string[]
  features?: string[]
  problem?: string
  objectives?: string[]
  howItWorks?: string[]
  challenges?: Challenge[]
  future?: string[]
  /** Offline fallback only; overwritten by live GitHub data. */
  snapshot?: { stars: number | null; forks: number | null }
}

export interface GithubRepo {
  name: string
  description: string | null
  language: string | null
  stars: number
  forks: number
  url: string
  updatedAt: string
  pushedAt: string | null
  defaultBranch: string
  fork: boolean
  archived: boolean
  topics: string[]
}

/** Curated config merged with live GitHub data. */
export interface Project extends ProjectConfig {
  rank: number
  stars: number | null
  forks: number | null
  language: string | null
  updatedAt: string | null
  defaultBranch: string | null
  repoUrl: string | null
  hasLiveDemo: boolean
  isPrivate: boolean
  auto: boolean
  githubLinked: boolean
  sortTime: number
}

export interface CategoryDef {
  id: CategoryId
  name: string
  short: string
  blurb: string
}

export type SortKey = 'newest' | 'oldest' | 'stars'
