// Validates src/data/projects.json before every build. Fails on real mistakes, prints hints otherwise.
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const CATS = ['ai-ml', 'web', 'iot', 'security-tools', 'python-automation', 'dsa', 'academic', 'games-creative', 'other']
const errors = []
const warns = []

let data
try {
  data = JSON.parse(readFileSync(join(root, 'src/data/projects.json'), 'utf8'))
} catch (e) {
  console.error('✖ projects.json is not valid JSON:', e.message)
  process.exit(1)
}
const list = data.projects
if (!Array.isArray(list)) {
  console.error('✖ projects.json must be { "projects": [ ... ] }')
  process.exit(1)
}

const slugs = new Set()
const repos = new Set()
for (const p of list) {
  const id = p.slug || p.repo || '(unnamed)'
  for (const k of ['slug', 'repo', 'name', 'category', 'summary']) if (!p[k]) errors.push(`${id}: missing "${k}"`)
  if (!/^[a-z0-9-]+$/.test(p.slug || '')) errors.push(`${id}: slug must be lowercase letters, digits and dashes`)
  if (slugs.has(p.slug)) errors.push(`${id}: duplicate slug`)
  slugs.add(p.slug)
  if (repos.has(p.repo)) errors.push(`${id}: duplicate repo`)
  repos.add(p.repo)
  if (!CATS.includes(p.category)) errors.push(`${id}: unknown category "${p.category}" (edit src/data/categories.ts to add one)`)
  if (p.liveDemo) {
    try {
      const u = new URL(p.liveDemo)
      if (!/^https?:$/.test(u.protocol)) throw new Error('protocol')
    } catch {
      errors.push(`${id}: liveDemo "${p.liveDemo}" is not a valid http(s) URL`)
    }
  }
  for (const base of [p.cover, ...(p.artwork || [])].filter(Boolean)) {
  for (const w of [480, 960, 1600]) {
    if (!existsSync(join(root, 'public', `${base}-${w}.webp`))) errors.push(`${id}: artwork file not found: public${base}-${w}.webp`)
  }
}
for (const s of p.screenshots || []) {
    if (/^https?:\/\//.test(s)) continue
    if (!s.startsWith('/')) errors.push(`${id}: screenshot "${s}" must start with "/" (path inside /public)`)
    else if (!existsSync(join(root, 'public', s))) errors.push(`${id}: screenshot file not found: public${s}`)
  }
}

for (let i = 1; i <= 10; i++) {
  const f = `docs/source-screenshots/repo-list-${String(i).padStart(2, '0')}.png`
  if (!existsSync(join(root, f))) warns.push(`reference screenshot missing: ${f}`)
}

const withDemo = list.filter((p) => p.liveDemo).length
const withShots = list.filter((p) => (p.screenshots || []).length).length
console.log(`✔ ${list.length} projects · ${withDemo} live demo URL(s) configured · ${withShots} with screenshots · ${list.filter((p) => p.cover).length} with generated covers`)
warns.forEach((w) => console.warn('⚠', w))
if (errors.length) {
  errors.forEach((e) => console.error('✖', e))
  process.exit(1)
}
