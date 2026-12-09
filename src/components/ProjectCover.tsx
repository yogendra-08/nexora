import { memo } from 'react'
import type { ReactNode } from 'react'
import type { CategoryId, Project } from '../types'
import { seededRandom } from '../utils/misc'
import { artSrc, artSrcSet } from '../utils/images'

/**
 * Original, generated cover art (one motif per category, seeded by the project slug).
 * It is only a stand-in: as soon as a project has `screenshots` in projects.json, the real
 * screenshot is used everywhere instead.
 */
const INK = 'rgba(236,230,220,'
const BRASS = '#e2453c'

function motif(cat: CategoryId, r: () => number): ReactNode {
  const els: ReactNode[] = []
  let k = 0
  const key = () => k++
  switch (cat) {
    case 'ai-ml': {
      const layers = [3 + Math.floor(r() * 2), 5, 5, 2 + Math.floor(r() * 2)]
      const xs = [80, 160, 240, 320]
      const pts = layers.map((n, li) => Array.from({ length: n }, (_, i) => ({ x: xs[li], y: 125 + (i - (n - 1) / 2) * 34 })))
      pts.forEach((layer, li) => {
        if (li === 0) return
        pts[li - 1].forEach((a) => layer.forEach((b) => els.push(<line key={key()} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={`${INK}${0.07 + r() * 0.1})`} strokeWidth="1" />)))
      })
      pts.flat().forEach((p) => els.push(<circle key={key()} cx={p.x} cy={p.y} r={r() > 0.82 ? 5.5 : 3.5} fill={r() > 0.82 ? BRASS : `${INK}.7)`} />))
      break
    }
    case 'web': {
      els.push(<rect key={key()} x="58" y="40" width="284" height="170" rx="3" fill="none" stroke={`${INK}.3)`} />)
      els.push(<line key={key()} x1="58" y1="62" x2="342" y2="62" stroke={`${INK}.2)`} />)
      ;[0, 1, 2].forEach((i) => els.push(<circle key={key()} cx={72 + i * 12} cy="51" r="2.6" fill={i === 0 ? BRASS : `${INK}.35)`} />))
      let y = 76
      while (y < 190) {
        const h = 14 + Math.floor(r() * 26)
        const split = r() > 0.5
        els.push(<rect key={key()} x="72" y={y} width={split ? 120 : 256} height={h} fill={`${INK}${0.06 + r() * 0.08})`} />)
        if (split) els.push(<rect key={key()} x="204" y={y} width={124} height={h} fill={`${INK}${0.04 + r() * 0.06})`} />)
        y += h + 8
      }
      break
    }
    case 'iot': {
      els.push(<rect key={key()} x="165" y="95" width="70" height="60" fill="none" stroke={`${INK}.5)`} />)
      els.push(<circle key={key()} cx="177" cy="107" r="2.5" fill={BRASS} />)
      for (let i = 0; i < 9; i++) {
        const side = i % 4
        const off = 12 + (Math.floor(i / 4) * 18 + (i % 2) * 6)
        let x1 = 200, y1 = 125, x2 = 200, y2 = 125
        if (side === 0) { x1 = 165; y1 = 105 + off / 2; x2 = 70 + r() * 40; y2 = y1 - 20 - r() * 40 }
        if (side === 1) { x1 = 235; y1 = 105 + off / 2; x2 = 290 + r() * 40; y2 = y1 - 25 + r() * 60 }
        if (side === 2) { x1 = 175 + off; y1 = 95; x2 = x1; y2 = 40 + r() * 20 }
        if (side === 3) { x1 = 175 + off; y1 = 155; x2 = x1 + (r() - 0.5) * 60; y2 = 210 + r() * 10 }
        const mx = side < 2 ? x1 + (x2 - x1) * 0.5 : x1
        const my = side < 2 ? y1 : y1 + (y2 - y1) * 0.5
        els.push(<polyline key={key()} points={`${x1},${y1} ${mx},${my} ${x2},${y2}`} fill="none" stroke={`${INK}.28)`} strokeWidth="1.2" />)
        els.push(<circle key={key()} cx={x2} cy={y2} r="3.2" fill="none" stroke={i % 4 === 0 ? BRASS : `${INK}.6)`} />)
      }
      break
    }
    case 'security-tools': {
      for (let row = 0; row < 8; row++) {
        let s = ''
        for (let c = 0; c < 18; c++) s += '0123456789abcdef'[Math.floor(r() * 16)]
        els.push(
          <text key={key()} x="40" y={52 + row * 22} fontFamily="monospace" fontSize="11" letterSpacing="3" fill={`${INK}${0.08 + r() * 0.16})`}>
            {s}
          </text>,
        )
      }
      els.push(<path key={key()} d="M200 62 262 84v44c0 36-26 58-62 72-36-14-62-36-62-72V84z" fill="rgba(10,10,11,.7)" stroke={`${INK}.55)`} strokeWidth="1.3" />)
      els.push(<circle key={key()} cx="200" cy="122" r="8" fill="none" stroke={BRASS} strokeWidth="1.6" />)
      els.push(<path key={key()} d="M200 130v16" stroke={BRASS} strokeWidth="1.6" />)
      break
    }
    case 'python-automation': {
      els.push(<rect key={key()} x="52" y="38" width="296" height="176" rx="2" fill="rgba(10,10,11,.55)" stroke={`${INK}.22)`} />)
      for (let i = 0; i < 8; i++) {
        const indent = r() > 0.55 ? 22 : 0
        els.push(<rect key={key()} x={68 + indent} y={56 + i * 18} width={30 + r() * 150} height="5" fill={i === 0 ? BRASS : `${INK}${0.14 + r() * 0.2})`} />)
        els.push(<rect key={key()} x="62" y={56 + i * 18} width="2" height="5" fill={`${INK}.15)`} />)
      }
      break
    }
    case 'dsa': {
      const nodes: { x: number; y: number }[] = []
      const levels = 4
      for (let l = 0; l < levels; l++) for (let i = 0; i < 2 ** l; i++) nodes.push({ x: 200 + ((i + 0.5) / 2 ** l - 0.5) * 290, y: 48 + l * 52 })
      nodes.forEach((n, idx) => {
        if (idx === 0) return
        const p = nodes[Math.floor((idx - 1) / 2)]
        els.push(<line key={key()} x1={p.x} y1={p.y} x2={n.x} y2={n.y} stroke={`${INK}.25)`} />)
      })
      const hot = new Set([0, 2, 5, 11].map((v) => (v + Math.floor(r() * 3)) % nodes.length))
      nodes.forEach((n, idx) => els.push(<circle key={key()} cx={n.x} cy={n.y} r={hot.has(idx) ? 7 : 5} fill={hot.has(idx) ? BRASS : 'rgba(20,20,23,1)'} stroke={`${INK}.6)`} />))
      break
    }
    case 'academic': {
      for (let i = 0; i < 9; i++) {
        const rx = 30 + i * 18
        els.push(<ellipse key={key()} cx={200 + (r() - 0.5) * 8} cy={128 + (r() - 0.5) * 8} rx={rx} ry={rx * (0.55 + r() * 0.1)} fill="none" stroke={i === 4 ? BRASS : `${INK}${0.1 + i * 0.03})`} strokeWidth={i === 4 ? 1.4 : 1} transform={`rotate(${-12 + r() * 6} 200 128)`} />)
      }
      break
    }
    case 'games-creative': {
      for (let y = 0; y < 6; y++)
        for (let x = 0; x < 11; x++) {
          const on = r() > 0.62
          if (on) els.push(<rect key={key()} x={64 + x * 24} y={44 + y * 26} width="16" height="16" fill={r() > 0.9 ? BRASS : `${INK}${0.1 + r() * 0.3})`} />)
        }
      els.push(<circle key={key()} cx={90 + r() * 220} cy={70 + r() * 110} r="22" fill="none" stroke={BRASS} strokeWidth="1.5" />)
      break
    }
    default: {
      for (let i = 0; i < 7; i++) els.push(<circle key={key()} cx="200" cy="125" r={18 + i * 15} fill="none" stroke={i === 3 ? BRASS : `${INK}${0.08 + i * 0.03})`} strokeDasharray={i % 2 ? '2 5' : undefined} />)
    }
  }
  return els
}

interface Props {
  project: Pick<Project, 'slug' | 'name' | 'category' | 'screenshots' | 'cover'>
  /** Force generated art even if screenshots exist. */
  generated?: boolean
  eager?: boolean
  /** Explicit generated-artwork base path (overrides project.cover). */
  art?: string
  sizes?: string
}

function ProjectCoverImpl({ project, generated, eager, art, sizes = '(min-width: 1100px) 33vw, (min-width: 700px) 50vw, 100vw' }: Props) {
  const shot = !generated && !art ? project.screenshots?.[0] : undefined
  const base = art ?? (!shot ? project.cover : undefined)
  if (base) {
    return (
      <img
        className="cover-img"
        src={artSrc(base)}
        srcSet={artSrcSet(base)}
        sizes={sizes}
        width={1600}
        height={1000}
        alt={`Illustrative artwork for ${project.name}`}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    )
  }
  if (shot) {
    return <img className="cover-img" src={shot} alt={`${project.name} screenshot`} loading={eager ? 'eager' : 'lazy'} decoding="async" />
  }
  const r = seededRandom(project.slug)
  const initial = project.name.replace(/[^a-zA-Z0-9]/g, '').charAt(0).toUpperCase() || 'N'
  const gid = `g-${project.slug}`
  return (
    <svg className="cover-art" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Generated cover art for ${project.name}`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b1b1f" />
          <stop offset="1" stopColor="#0e0e10" />
        </linearGradient>
        <radialGradient id={`${gid}-glow`} cx={0.2 + r() * 0.6} cy={0.15} r="0.9">
          <stop offset="0" stopColor="#e2453c" stopOpacity="0.14" />
          <stop offset="1" stopColor="#e2453c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="250" fill={`url(#${gid})`} />
      <rect width="400" height="250" fill={`url(#${gid}-glow)`} />
      <text x="388" y="238" textAnchor="end" fontFamily="'Instrument Serif', Georgia, serif" fontStyle="italic" fontSize="150" fill="rgba(236,230,220,.045)">
        {initial}
      </text>
      <g>{motif(project.category, r)}</g>
    </svg>
  )
}

export const ProjectCover = memo(ProjectCoverImpl)
