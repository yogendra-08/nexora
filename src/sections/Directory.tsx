import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES } from '../data/categories'
import { GithubStatus } from '../components/GithubStatus'
import { ChevronDown, Close, Search, Star } from '../components/Icons'
import { ProjectCard } from '../components/ProjectCard'
import { useDebounced } from '../hooks/ui'
import { useProjects } from '../hooks/useProjects'
import { useRouter } from '../utils/router'
import { DEFAULT_FILTERS, applyFilters, hasActiveFilters, parseFilters, serializeFilters, techFacets } from '../utils/projects'
import type { Filters } from '../utils/projects'
import type { SortKey } from '../types'

const PAGE = 24
const TOP_TECH = 18

export function Directory() {
  const { projects } = useProjects()
  const { search, path, navigate } = useRouter()
  const filters = useMemo(() => parseFilters(search), [search])
  const [q, setQ] = useState(filters.q)
  const [showAllTech, setShowAllTech] = useState(false)
  const [limit, setLimit] = useState(PAGE)
  const debouncedQ = useDebounced(q, 160)

  const push = (next: Partial<Filters>) => navigate(`${path}${serializeFilters({ ...filters, ...next })}`, { replace: true })

  // keep the input in sync when the URL changes from outside (category tiles, YogiAI links, back button)
  useEffect(() => setQ(filters.q), [filters.q])
  useEffect(() => {
    if (debouncedQ !== filters.q) push({ q: debouncedQ })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ])
  useEffect(() => setLimit(PAGE), [search])

  const results = useMemo(() => applyFilters(projects, filters), [projects, filters])
  const facets = useMemo(() => techFacets(projects), [projects])
  const visibleFacets = showAllTech ? facets : facets.slice(0, TOP_TECH)
  // always show selected techs even if they fall outside the top list
  const shownTags = new Set(visibleFacets.map((f) => f.tag))
  const extraSelected = filters.tech.filter((t) => !shownTags.has(t))
  const active = hasActiveFilters(filters) || !!q.trim()

  const toggleTech = (t: string) => push({ tech: filters.tech.includes(t) ? filters.tech.filter((x) => x !== t) : [...filters.tech, t] })
  const clear = () => {
    setQ('')
    navigate(path, { replace: true })
  }
  const catCount = (id: string) => projects.filter((p) => p.category === id).length

  return (
    <div className="dir">
      <div className="filters" data-tour="filters">
        <div className="filters-top">
          <label className="search">
            <Search size={18} />
            <span className="sr-only">Search projects by name or description</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or description…" autoComplete="off" spellCheck={false} />
            {q && (
              <button type="button" className="search-clear" onClick={() => setQ('')} aria-label="Clear search">
                <Close size={14} />
              </button>
            )}
          </label>
          <div className="filters-controls">
            <button className={`toggle ${filters.featured ? 'is-on' : ''}`} onClick={() => push({ featured: !filters.featured })} aria-pressed={filters.featured}>
              <Star size={15} /> Featured only
            </button>
            <label className="select">
              <span className="sr-only">Sort projects</span>
              <select value={filters.sort} onChange={(e) => push({ sort: e.target.value as SortKey })}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="stars">Most GitHub stars</option>
              </select>
              <ChevronDown size={15} />
            </label>
            {active && (
              <button className="btn btn--sm btn--ghost" onClick={clear}>
                <Close size={14} /> Clear filters
              </button>
            )}
          </div>
        </div>

        <div className="chiprow" role="group" aria-label="Filter by category">
          <button className={`chip ${filters.category === 'all' ? 'is-on' : ''}`} onClick={() => push({ category: 'all' })}>
            All <small>{projects.length}</small>
          </button>
          {CATEGORIES.map((c) => {
            const n = catCount(c.id)
            if (!n) return null
            return (
              <button key={c.id} className={`chip ${filters.category === c.id ? 'is-on' : ''}`} onClick={() => push({ category: filters.category === c.id ? 'all' : c.id })}>
                {c.short} <small>{n}</small>
              </button>
            )
          })}
        </div>

        <div className="techrow">
          <div className="techrow-head">
            <p className="eyebrow">Technology</p>
            {filters.tech.length > 1 && (
              <div className="seg" role="group" aria-label="Technology match mode">
                <button className={filters.techMode === 'all' ? 'is-on' : ''} onClick={() => push({ techMode: 'all' })}>
                  Match all
                </button>
                <button className={filters.techMode === 'any' ? 'is-on' : ''} onClick={() => push({ techMode: 'any' })}>
                  Match any
                </button>
              </div>
            )}
          </div>
          <div className="chiprow chiprow--tech" role="group" aria-label="Filter by technology">
            {[...extraSelected.map((tag) => ({ tag, count: facets.find((f) => f.tag === tag)?.count ?? 0 })), ...visibleFacets].map((f) => (
              <button key={f.tag} className={`chip chip--tech ${filters.tech.includes(f.tag) ? 'is-on' : ''}`} onClick={() => toggleTech(f.tag)} aria-pressed={filters.tech.includes(f.tag)}>
                {f.tag} <small>{f.count}</small>
              </button>
            ))}
            {facets.length > TOP_TECH && (
              <button className="chip chip--more" onClick={() => setShowAllTech((s) => !s)}>
                {showAllTech ? 'Show fewer' : `+${facets.length - TOP_TECH} more`}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="dir-bar">
        <p className="dir-count" aria-live="polite">
          <strong>{results.length}</strong> {results.length === 1 ? 'project' : 'projects'}
          {active ? ' match' : ''}
        </p>
        <GithubStatus />
      </div>

      {results.length === 0 ? (
        <div className="empty" role="status">
          <p className="empty-mark" aria-hidden="true">
            ∅
          </p>
          <h3>No projects match these filters</h3>
          <p>Try a shorter search, remove a technology, or switch the category back to “All”.</p>
          <button className="btn btn--solid" onClick={clear}>
            Clear all filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid">
            {results.slice(0, limit).map((p, i) => (
              <ProjectCard key={p.slug} project={p} i={i} />
            ))}
          </div>
          {results.length > limit && (
            <div className="more">
              <button className="btn btn--lg" onClick={() => setLimit((l) => l + PAGE)}>
                Show {Math.min(PAGE, results.length - limit)} more <small>({results.length - limit} left)</small>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export { DEFAULT_FILTERS }
