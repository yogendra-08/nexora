import { useEffect, useRef } from 'react'
import { Footer } from './components/Footer'
import { LuciaDock } from './components/LuciaDock'
import { LuciaTour } from './components/LuciaTour'
import { Navbar } from './components/Navbar'
import { YogiAI } from './components/YogiAI'
import { AssistantUIProvider } from './hooks/useAssistantUI'
import { ProjectsProvider } from './hooks/useProjects'
import { TourProvider, useTour } from './hooks/useTour'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProjectDetailPage } from './pages/ProjectDetailPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { RouterProvider, matchProjectRoute, useRouter } from './utils/router'

function Routes() {
  const { path, hash } = useRouter()
  const { active: touring } = useTour()
  const prev = useRef<string | null>(null)

  // Scroll handling: top on page change, to the anchor for /#about etc. (the tour manages its own scrolling)
  useEffect(() => {
    const changed = prev.current !== path
    prev.current = path
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      const go = (tries = 0) => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior: changed ? 'auto' : 'smooth' })
        else if (tries < 20) window.setTimeout(() => go(tries + 1), 50)
      }
      go()
    } else if (changed && !touring) {
      window.scrollTo(0, 0)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, hash])

  const slug = matchProjectRoute(path)
  let page
  if (path === '/' || path === '') page = <HomePage />
  else if (path.replace(/\/$/, '') === '/projects') page = <ProjectsPage />
  else if (slug) page = <ProjectDetailPage slug={slug} />
  else page = <NotFoundPage />

  return (
    <main id="main" className="page" key={slug ? `p:${slug}` : path}>
      {page}
    </main>
  )
}

export default function App() {
  return (
    <RouterProvider>
      <ProjectsProvider>
        <AssistantUIProvider>
          <TourProvider>
            <a className="skip" href="#main">
              Skip to content
            </a>
            <Navbar />
            <Routes />
            <Footer />
            <LuciaDock />
            <YogiAI />
            <LuciaTour />
          </TourProvider>
        </AssistantUIProvider>
      </ProjectsProvider>
    </RouterProvider>
  )
}
