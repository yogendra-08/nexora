import { CATEGORIES } from '../data/categories'
import { ArrowUpRight } from '../components/Icons'
import { Reveal } from '../components/Reveal'
import { useProjects } from '../hooks/useProjects'
import { Link } from '../utils/router'
import { pad2 } from '../utils/misc'

export function Categories() {
  const { projects } = useProjects()
  return (
    <section className="section section--tint" id="categories" data-tour="categories" aria-labelledby="cat-title">
      <div className="wrap">
        <Reveal className="section-head">
          <div>
            <p className="eyebrow">Index</p>
            <h2 id="cat-title" className="h2">
              Explore by <em>category</em>
            </h2>
          </div>
          <p className="section-lede">Every repository has one primary home and any number of technology tags. Pick a lane to filter the directory.</p>
        </Reveal>
        <ol className="catlist">
          {CATEGORIES.map((c, i) => {
            const n = projects.filter((p) => p.category === c.id).length
            if (!n) return null
            return (
              <Reveal as="li" key={c.id} delay={i * 35}>
                <Link to={`/projects?cat=${c.id}`} className="catrow">
                  <span className="catrow-n">{pad2(i + 1)}</span>
                  <span className="catrow-name">{c.name}</span>
                  <span className="catrow-blurb">{c.blurb}</span>
                  <span className="catrow-count">
                    {n} <small>{n === 1 ? 'project' : 'projects'}</small>
                  </span>
                  <ArrowUpRight size={20} className="catrow-arrow" />
                </Link>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
