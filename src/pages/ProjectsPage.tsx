import { useEffect } from 'react'
import { Directory } from '../sections/Directory'

export function ProjectsPage() {
  useEffect(() => {
    document.title = 'Projects · NEXORA'
    return () => {
      document.title = 'NEXORA — Ideas engineered into reality · Yogendra Bhange'
    }
  }, [])
  return (
    <div className="wrap projects-page">
      <header className="page-head">
        <p className="eyebrow">Directory</p>
        <h1 className="h1">
          The project <em>universe</em>
        </h1>
        <p className="lede">Search, filter and sort everything I've built. Curated notes come from this site; stars and dates are synced from GitHub.</p>
      </header>
      <Directory />
    </div>
  )
}
