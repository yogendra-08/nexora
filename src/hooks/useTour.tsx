import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { storageGet, storageSet } from '../utils/misc'
import { useProjects } from './useProjects'

export const TOUR_KEY = 'nexora.lucia.tour.v1'

export interface TourStep {
  id: string
  title: string
  body: string
  /** Route the step needs. Omit to stay on the current page. */
  route?: string
  /** CSS selector of the element to highlight. Omit for a centred/docked intro card. */
  target?: string
}

interface TourValue {
  active: boolean
  index: number
  steps: TourStep[]
  step: TourStep
  start: () => void
  next: () => void
  prev: () => void
  skip: () => void
}

const Ctx = createContext<TourValue | null>(null)

export function TourProvider({ children }: { children: ReactNode }) {
  const { projects } = useProjects()
  const sample = useMemo(() => (projects.find((p) => p.featured) ?? projects[0])?.slug, [projects])

  const steps = useMemo<TourStep[]>(
    () => [
      {
        id: 'welcome',
        title: 'Welcome to NEXORA',
        body: "I'm Lucia, your guide. This is Yogendra Bhange's project universe — a short tour takes about a minute, and you can skip it any time.",
      },
      {
        id: 'home',
        title: 'The homepage',
        body: "This is where it starts: who Yogendra is, what he builds, and two quick ways in — explore the projects or read the story behind them.",
        route: '/',
        target: '[data-tour="hero"]',
      },
      {
        id: 'categories',
        title: 'Explore by category',
        body: 'Every project is filed under a primary category — AI & ML, web, IoT, tools, Python and more. Pick one to jump straight into that slice of the directory.',
        route: '/',
        target: '[data-tour="categories"]',
      },
      {
        id: 'filters',
        title: 'Search and filter',
        body: 'Search by name or description, narrow by category and technology, show featured work only, and sort by newest, oldest or GitHub stars. Filters combine, and the URL keeps them so you can share a view.',
        route: '/projects',
        target: '[data-tour="filters"]',
      },
      {
        id: 'detail',
        title: 'Project details',
        body: 'Open any card for its own page: a screenshot gallery on the left (click to enlarge), and the explanation, features, stack and links on the right.',
        route: sample ? `/projects/${sample}` : '/projects',
        target: '[data-tour="gallery"]',
      },
      {
        id: 'about',
        title: 'About Yogendra',
        body: 'Education, an internship and the interests behind the work — laid out as a short timeline instead of a wall of text.',
        route: '/',
        target: '[data-tour="about"]',
      },
      {
        id: 'contact',
        title: 'Say hello',
        body: 'GitHub, LinkedIn and email live here. And if you ever want this tour again, tap my portrait at the bottom-left or use the footer link.',
        route: '/',
        target: '[data-tour="contact"]',
      },
    ],
    [sample],
  )

  const [active, setActive] = useState(false)
  const [index, setIndex] = useState(0)

  const finish = useCallback(() => {
    storageSet(TOUR_KEY, 'done')
    setActive(false)
  }, [])

  const start = useCallback(() => {
    setIndex(0)
    setActive(true)
  }, [])
  const next = useCallback(() => {
    if (index >= steps.length - 1) finish()
    else setIndex((i) => i + 1)
  }, [index, steps.length, finish])
  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), [])

  // First visit: open the tour automatically after a short, polite delay.
  useEffect(() => {
    if (storageGet(TOUR_KEY)) return
    const t = window.setTimeout(() => setActive(true), 1600)
    return () => window.clearTimeout(t)
  }, [])

  const value = useMemo<TourValue>(
    () => ({ active, index, steps, step: steps[index], start, next, prev, skip: finish }),
    [active, index, steps, start, next, prev, finish],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useTour(): TourValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('useTour must be used inside <TourProvider>')
  return v
}
