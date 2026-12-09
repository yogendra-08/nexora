import { Link } from '../utils/router'
import { ArrowLeft } from '../components/Icons'

export function NotFoundPage({ what = 'page' }: { what?: 'page' | 'project' }) {
  return (
    <div className="wrap notfound">
      <p className="eyebrow">404</p>
      <h1 className="h1">
        That {what} <em>isn't here</em>.
      </h1>
      <p className="lede">{what === 'project' ? "There's no project with that address — it may have been renamed." : 'The address may be mistyped or the page has moved.'}</p>
      <div className="hero-cta">
        <Link to="/projects" className="btn btn--solid btn--lg">
          <ArrowLeft size={18} /> Back to projects
        </Link>
        <Link to="/" className="btn btn--lg">
          Home
        </Link>
      </div>
    </div>
  )
}
