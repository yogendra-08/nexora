import { CATEGORIES, CATEGORY_MAP } from '../../data/categories'
import { PROFILE, SITE } from '../../data/profile'
import type { CategoryId, Project } from '../../types'
import type { AssistantContext, AssistantReply } from './types'

/**
 * YogiAI's local brain: deterministic intent rules + keyword retrieval over projects.json and profile.ts.
 * It is NOT a generative model; it can only say what the data says.
 */

const STOP = new Set('a an the of to in on for and or is are was were be been it its this that these those with about what which who how do does did can could would should me my you your i we they them his her him show tell give list find any all some there here please just so as at by from into over'.split(' '))

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, ' ').replace(/\s+/g, ' ').trim()
}
function tokens(s: string): string[] {
  return norm(s)
    .split(' ')
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((t) => t && !STOP.has(t))
    .map((t) => (t.length > 3 && t.endsWith('s') && !t.endsWith('ss') ? t.slice(0, -1) : t))
}
function has(q: string, re: RegExp) {
  return re.test(q)
}
function wordIn(q: string, term: string): boolean {
  const t = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^a-z0-9+#])${t}($|[^a-z0-9+#])`).test(q)
}

const CATEGORY_WORDS: Record<CategoryId, string[]> = {
  'ai-ml': ['ai', 'ml', 'machine learning', 'deep learning', 'artificial intelligence', 'genai', 'neural', 'cnn'],
  web: ['web', 'website', 'full stack', 'full-stack', 'fullstack', 'frontend', 'front end'],
  iot: ['iot', 'embedded', 'electronics', 'hardware', 'arduino', 'esp32', 'rfid'],
  'security-tools': ['security', 'cybersecurity', 'developer tool', 'dev tool', 'devtool', 'extension'],
  'python-automation': ['automation', 'automate', 'bot', 'desktop app', 'tkinter'],
  dsa: ['dsa', 'algorithm', 'data structure', 'leetcode', 'competitive'],
  academic: ['hackathon', 'sih', 'smart india', 'academic', 'college'],
  'games-creative': ['game', 'creative', 'music', 'play'],
  other: [],
}

const SUGGEST_DEFAULT = ['Tell me about Yogendra', 'Show my Python projects', 'Which projects have live demos?', 'Show featured projects']

/* ---------- knowledge index ---------- */
interface Doc {
  p: Project
  tf: Map<string, number>
  len: number
}
let indexKey = ''
let docs: Doc[] = []
let idf = new Map<string, number>()

function docText(p: Project): string {
  return [p.name.replace(/[-_]/g, ' '), p.summary, p.description, p.tags.join(' '), CATEGORY_MAP[p.category].name, p.badge, ...(p.features ?? []), p.problem].filter(Boolean).join(' ')
}
function ensureIndex(projects: Project[]) {
  const key = projects.map((p) => p.slug).join('|')
  if (key === indexKey) return
  indexKey = key
  docs = projects.map((p) => {
    const tf = new Map<string, number>()
    const ts = tokens(docText(p))
    ts.forEach((t) => tf.set(t, (tf.get(t) ?? 0) + 1))
    tokens(p.name.replace(/[-_]/g, ' ')).forEach((t) => tf.set(t, (tf.get(t) ?? 0) + 3)) // name boost
    return { p, tf, len: ts.length || 1 }
  })
  const df = new Map<string, number>()
  docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) ?? 0) + 1)))
  idf = new Map([...df.entries()].map(([t, n]) => [t, Math.log(1 + docs.length / n)]))
}
function retrieve(query: string, projects: Project[]): { p: Project; score: number }[] {
  ensureIndex(projects)
  const qt = tokens(query)
  if (!qt.length) return []
  return docs
    .map((d) => {
      let s = 0
      qt.forEach((t) => {
        const f = d.tf.get(t)
        if (f) s += (f / Math.sqrt(d.len)) * (idf.get(t) ?? 1)
      })
      return { p: d.p, score: s }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
}

/* ---------- helpers ---------- */
function findNamed(q: string, projects: Project[]): Project | null {
  const nq = norm(q)
  const flat = nq.replace(/[-_\s]/g, '')
  let best: Project | null = null
  let bestLen = 0
  for (const p of projects) {
    const name = norm(p.name.replace(/[-_]/g, ' '))
    const nflat = name.replace(/\s/g, '')
    const hit = (name.length >= 4 && nq.includes(name)) || (nflat.length >= 5 && flat.includes(nflat))
    if (hit && nflat.length > bestLen) {
      best = p
      bestLen = nflat.length
    }
  }
  return best
}

function detectFilters(q: string, projects: Project[]) {
  const allTags = new Map<string, string>()
  projects.forEach((p) => p.tags.forEach((t) => allTags.set(t.toLowerCase(), t)))
  const tech: string[] = []
  allTags.forEach((orig, low) => {
    if (low.length < 2 && !/\bc (language|project|program)/.test(q)) return
    if (wordIn(q, low)) tech.push(orig)
  })
  if (/\bc (language|projects?|programs?)\b/.test(q) && allTags.has('c')) tech.push(allTags.get('c')!)
  // "AI" appears both as a category word and a tag; treat category words as categories.
  const cats = new Set<CategoryId>()
  ;(Object.keys(CATEGORY_WORDS) as CategoryId[]).forEach((id) => {
    if (CATEGORY_WORDS[id].some((w) => wordIn(q, w))) cats.add(id)
  })
  const techOnly = tech.filter((t) => !['ai'].includes(t.toLowerCase()) && !(t.toLowerCase() === 'web'))
  return { tech: [...new Set(techOnly)], cats: [...cats] }
}

function projLine(p: Project) {
  return `${p.name} — ${p.summary}`
}

function summarize(p: Project, withFollow = true): AssistantReply {
  const cat = CATEGORY_MAP[p.category].name
  const bits = [`**${p.name}** is filed under ${cat}. ${p.description || p.summary}`]
  if (p.badge) bits.push(`Context: ${p.badge}.`)
  if (!p.description && p.features?.length === 0) bits.push("That's all the project data I have — no further description has been added yet.")
  return {
    kind: 'answer',
    text: bits.join(' '),
    projects: [p],
    followUps: withFollow ? ['What technologies does it use?', 'What are its main features?', 'Show similar projects'] : undefined,
  }
}

function sourceLinks(p: Project) {
  const a: { label: string; to: string }[] = [{ label: 'Open project page', to: `/projects/${p.slug}` }]
  return a
}

function list(title: string, ps: Project[], dir: string, total = ps.length, extra?: Partial<AssistantReply>): AssistantReply {
  const shown = ps.slice(0, 6)
  return {
    kind: 'answer',
    text: total === 0 ? title : `${title} Showing ${shown.length}${total > shown.length ? ` of ${total}` : ''}:`,
    projects: shown,
    actions: total > shown.length || dir ? [{ label: 'Open in the directory', to: dir }] : undefined,
    followUps: SUGGEST_DEFAULT.slice(0, 3),
    ...extra,
  }
}

/* ---------- main ---------- */
export function answer(query: string, ctx: AssistantContext, projects: Project[]): AssistantReply {
  const q = norm(query)
  const raw = query.trim()
  if (!q) return { kind: 'unknown', text: 'Ask me about a project, a technology, or Yogendra.', followUps: SUGGEST_DEFAULT }

  const named = findNamed(q, projects)
  const focus = named ?? ctx.project ?? null
  const pronoun = has(q, /\b(this|it|its|the project|this app|this application|here)\b/)
  const scoped = !!named || pronoun

  // greetings / meta
  if (has(q, /^(hi|hello|hey|namaste|yo|good (morning|afternoon|evening))\b/) && q.split(' ').length <= 4)
    return { kind: 'answer', text: "Hello! I'm YogiAI, a small assistant for NEXORA. I answer from the project data on this site — try one of these.", followUps: ctx.project ? contextPrompts() : SUGGEST_DEFAULT }
  if (has(q, /\b(thank|thanks|thx)\b/)) return { kind: 'answer', text: "You're welcome! Ask me anything else about the projects or Yogendra.", followUps: SUGGEST_DEFAULT }
  if (has(q, /\b(who|what) are you\b|\bare you (an? )?(ai|gpt|chatgpt|llm|bot|robot|human|real)\b|\byour name\b|\bhow do you work\b|\bwhat can you do\b|\bhelp\b|\bwhat (can|should) i ask\b/))
    return {
      kind: 'answer',
      text: "I'm YogiAI, a local prototype that lives in this website. I'm rule-based, not a generative AI model: I match your question against NEXORA's project data (descriptions, technologies, categories, links) and Yogendra's profile, so I can only repeat what's there. I can summarise a project, list technologies and features, filter projects by technology or category, and tell you about Yogendra.",
      followUps: SUGGEST_DEFAULT,
    }

  // profile / contact
  if (has(q, /\b(contact|email|e-mail|reach|hire|linkedin|get in touch|social)\b/) && !named)
    return {
      kind: 'answer',
      text: `You can reach Yogendra at ${PROFILE.links.email}.`,
      bullets: [`GitHub: ${PROFILE.links.github}`, `LinkedIn: ${PROFILE.links.linkedin}`, `Email: ${PROFILE.links.email}`, ...(PROFILE.links.portfolio ? [`Portfolio: ${PROFILE.links.portfolio}`] : [])],
      actions: [{ label: 'Go to the contact section', to: '/#contact' }],
      followUps: ['Tell me about Yogendra', 'Show featured projects'],
    }
  if (
    !named &&
    (has(q, /\byogendra\b|\bbhange\b/) ||
      has(q, /\b(the )?(developer|owner|author|creator|builder)\b/) ||
      has(q, /\b(his|he) (background|education|skills?|interests?|experience|internship)\b/) ||
      has(q, /\b(education|college|university|diploma|degree|internship|intern|skills?|interests?|background)\b/) ||
      has(q, /\babout (him|the person)\b/)) &&
    !has(q, /\b(project|app|repo)\b/)
  ) {
    const a = PROFILE.about
    return {
      kind: 'answer',
      text: `${a.lead} ${a.journey}`,
      bullets: [`Interests: ${PROFILE.interests.join(', ')}.`, a.internship, a.range],
      actions: [{ label: 'Read the About section', to: '/#about' }],
      followUps: ['Show featured projects', 'Which projects have live demos?', 'How many projects are there?'],
    }
  }
  if (has(q, /\b(what is|about|explain) nexora\b|\bnexora\b.*\b(is|for)\b|\bthis (site|website|portfolio)\b/) && !named)
    return {
      kind: 'answer',
      text: `NEXORA — "${SITE.tagline}" — is Yogendra Bhange's personal project universe. It catalogues ${projects.length} repositories in ${CATEGORIES.length} categories, with search, filters and a page for each project. Lucia, the guide at bottom-left, can walk you through it; I answer questions about the projects.`,
      actions: [{ label: 'Browse projects', to: '/projects' }],
      followUps: SUGGEST_DEFAULT,
    }
  if (has(q, /\bhow (do i|to|can i) (search|filter|use|find|sort)\b|\bfilter\b/) && !named)
    return {
      kind: 'answer',
      text: 'On the Projects page you can search by name or description, pick a category, select one or more technologies (match all or any), show featured only, and sort by newest, oldest or GitHub stars. Everything combines, and the address bar keeps your filters so you can share the view.',
      actions: [{ label: 'Open the directory', to: '/projects' }],
    }

  // lists driven by tech / category
  const f = detectFilters(q, projects)
  const listy = has(q, /\b(show|list|find|which|what|any|all|projects?|apps?|built|made|using|use|with|in)\b/)
  const demoAsk = has(q, /\b(live demos?|demos?|deployed|hosted|live (site|website|link)|online)\b/)
  const specificAsk = pronoun && has(q, /\b(feature|technolog|stack|purpose|summar|explain|github|repo)/)
  if (!demoAsk && !specificAsk && !(focus && named && !f.tech.length && !f.cats.length) && (f.tech.length || f.cats.length) && listy) {
    let ps = projects
    if (f.tech.length) ps = ps.filter((p) => f.tech.every((t) => p.tags.some((x) => x.toLowerCase() === t.toLowerCase())))
    if (f.cats.length) ps = ps.filter((p) => f.cats.includes(p.category))
    ps = [...ps].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.sortTime - a.sortTime)
    const label = [...f.tech, ...f.cats.map((c) => CATEGORY_MAP[c].name)].join(' + ')
    const sp = new URLSearchParams()
    if (f.tech.length) sp.set('tech', f.tech.join(','))
    if (f.cats.length === 1) sp.set('cat', f.cats[0])
    const dir = `/projects${sp.toString() ? `?${sp}` : ''}`
    if (!ps.length && f.tech.length > 1) {
      const any = projects.filter((p) => p.tags.some((x) => f.tech.some((t) => t.toLowerCase() === x.toLowerCase())))
      if (any.length) return list(`No project uses all of ${f.tech.join(' + ')}, but ${any.length} use at least one.`, any, `/projects?tech=${encodeURIComponent(f.tech.join(','))}&match=any`, any.length)
    }
    if (!ps.length) return { kind: 'answer', text: `I couldn't find any projects matching ${label}.`, followUps: SUGGEST_DEFAULT, actions: [{ label: 'Browse all projects', to: '/projects' }] }
    return list(`I found ${ps.length} project${ps.length === 1 ? '' : 's'} for ${label}.`, ps, dir, ps.length)
  }

  // live demos
  if (demoAsk && !scoped) {
    const live = projects.filter((p) => p.hasLiveDemo)
    if (!live.length)
      return {
        kind: 'answer',
        text: "None of the projects has a live demo URL configured yet. Yogendra adds them in projects.json (the liveDemo field); once he does, they'll show up here and as a Live demo button on each card.",
        actions: [{ label: 'Browse projects (GitHub links)', to: '/projects' }],
        followUps: ['Show featured projects', 'Show my Python projects'],
      }
    return list(`${live.length} project${live.length === 1 ? ' has' : 's have'} a live demo.`, live, '/projects', live.length)
  }
  if (demoAsk && focus) {
    return focus.hasLiveDemo
      ? { kind: 'answer', text: `${focus.name} has a live demo: ${focus.liveDemo}`, projects: [focus] }
      : { kind: 'answer', text: `No live demo URL is configured for ${focus.name} yet.${focus.repoUrl ? ' Its source is on GitHub.' : ' It is a private repository.'}`, projects: [focus] }
  }

  // collection questions
  if (has(q, /\b(featured|best|top|highlights?|favou?rite|showcase|proud)\b/) && !scoped) {
    const fs = projects.filter((p) => p.featured)
    return list(`Yogendra's featured work (${fs.length} projects).`, fs, '/projects?featured=1', fs.length)
  }
  if (has(q, /\bhow many\b|\bnumber of\b|\bcount\b/)) {
    const per = CATEGORIES.map((c) => `${c.name}: ${projects.filter((p) => p.category === c.id).length}`)
    return { kind: 'answer', text: `NEXORA lists ${projects.length} projects across ${CATEGORIES.length} categories.`, bullets: per, followUps: SUGGEST_DEFAULT.slice(0, 3) }
  }
  if (has(q, /\b(most )?(starred|popular|stars)\b/) && !scoped) {
    const ps = [...projects].filter((p) => (p.stars ?? 0) > 0).sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
    return list('The most-starred projects (stars come from GitHub when available, otherwise a saved snapshot).', ps, '/projects?sort=stars', ps.length)
  }
  if (has(q, /\b(latest|newest|recent|recently|last updated)\b/) && !scoped) {
    const ps = [...projects].sort((a, b) => b.sortTime - a.sortTime)
    return list('The most recently updated projects.', ps, '/projects?sort=newest', ps.length)
  }
  if (has(q, /\b(categories|category|types of projects)\b/) && !scoped) {
    return { kind: 'answer', text: 'Projects are organised into these categories:', bullets: CATEGORIES.map((c) => `${c.name} (${projects.filter((p) => p.category === c.id).length})`), actions: [{ label: 'Browse by category', to: '/#categories' }] }
  }

  // project-specific
  if (focus) {
    const p = focus
    const lead = named ? '' : ''
    if (has(q, /\b(technolog\w*|tech stack|stack|built with|made with|language|framework\w*|librar\w*|tools?)\b/)) {
      const t = p.tags
      return {
        kind: 'answer',
        text: t.length ? `${p.name} is tagged with: ${t.join(', ')}.${p.language && !t.includes(p.language) ? ` GitHub reports ${p.language} as its main language.` : ''}` : `No technologies are tagged for ${p.name} yet.${p.language ? ` GitHub reports ${p.language} as its main language.` : ''}`,
        projects: [p],
        followUps: ['What are its main features?', 'Summarize this project'],
      }
    }
    if (has(q, /\b(challenge\w*|difficult\w*|lessons?|future|improve\w*|roadmap)\b/)) {
      const bits = [...(p.future ?? []), ...(p.challenges ?? []).map((c) => `${c.challenge} → ${c.solution}`)]
      return bits.length ? { kind: 'answer', text: `Notes for ${p.name}:`, bullets: bits, projects: [p] } : { kind: 'unknown', text: `Challenges and future improvements haven't been documented for ${p.name} yet.`, projects: [p] }
    }
    if (has(q, /\b(features?|functionalit\w*|capabilit\w*|what can it do)\b/)) {
      if (p.features?.length) return { kind: 'answer', text: `Main features of ${p.name}:`, bullets: p.features, projects: [p], followUps: ['What technologies does it use?', 'Show similar projects'] }
      return { kind: 'unknown', text: `A feature list hasn't been written for ${p.name} yet. ${p.description || p.summary}`, projects: [p] }
    }
    if (has(q, /\b(purpose|why|goal|objective|problem|solve|aim|what is (it|this)|what does (it|this)|explain)\b/)) {
      const parts = [p.problem ? `Problem: ${p.problem}` : '', p.description || p.summary].filter(Boolean)
      return { kind: 'answer', text: `${lead}${parts.join(' ')}`, projects: [p], followUps: ['What are its main features?', 'What technologies does it use?'] }
    }
    if (has(q, /\b(how (does|do) (it|this)|how .* work|architecture|works)\b/)) {
      if (p.howItWorks?.length) return { kind: 'answer', text: `How ${p.name} works:`, bullets: p.howItWorks, projects: [p] }
      return { kind: 'unknown', text: `I don't have a "how it works" write-up for ${p.name} yet — only its description: ${p.description || p.summary}`, projects: [p] }
    }
    if (has(q, /\b(github|repo|repository|source|code|link|star|fork)\b/)) {
      if (!p.repoUrl) return { kind: 'answer', text: `${p.name} is a private repository, so there is no public GitHub link.`, projects: [p] }
      return { kind: 'answer', text: `${p.name} is on GitHub: ${p.repoUrl}${p.stars != null ? ` (★ ${p.stars}${p.forks ? `, ${p.forks} fork${p.forks > 1 ? 's' : ''}` : ''})` : ''}.`, projects: [p] }
    }
    if (has(q, /\b(similar|related|like (it|this)|more like|alternatives?)\b/)) {
      const rel = retrieve(`${p.tags.join(' ')} ${CATEGORY_MAP[p.category].name}`, projects.filter((x) => x.slug !== p.slug)).slice(0, 4).map((r) => r.p)
      return list(`Projects related to ${p.name}.`, rel, `/projects?cat=${p.category}`, rel.length)
    }
    if (has(q, /\b(summar\w*|overview|describe)\b/) || scoped) return summarize(p)
  }

  // retrieval fallback
  const hits = retrieve(raw, projects)
  const top = hits[0]
  const domain = has(q, /\b(project|projects|app|apps|code|repo|repos|portfolio|github|build|built|develop|developer|software|website|tool|system|algorithm|python|java|react|data|ai|model|api)\b/)
  if (top && (top.score >= 1.6 || (domain && top.score >= 0.7))) {
    const ps = hits.slice(0, 4).map((h) => h.p)
    return { kind: 'answer', text: `I'm not sure I understood exactly, but these projects match your words best:`, projects: ps, actions: [{ label: 'Search the directory', to: `/projects?q=${encodeURIComponent(raw)}` }], followUps: SUGGEST_DEFAULT.slice(0, 3) }
  }
  if (domain) {
    return {
      kind: 'unknown',
      text: "I don't have that in the project data, so I'd rather not guess. I can summarise projects, list technologies and features, filter by technology or category, and tell you about Yogendra.",
      followUps: ctx.project ? contextPrompts() : SUGGEST_DEFAULT,
    }
  }
  return {
    kind: 'decline',
    text: "That's outside what I can help with. I'm scoped to NEXORA, Yogendra's professional profile and his listed projects — I can't answer general-purpose questions. Try one of these instead:",
    followUps: ctx.project ? contextPrompts() : SUGGEST_DEFAULT,
  }
}

export function contextPrompts(): string[] {
  return ['Summarize this project', 'What technologies does this project use?', 'What are the main features of this project?', 'Explain the purpose of this application', 'Show similar projects']
}
export const DEFAULT_PROMPTS = SUGGEST_DEFAULT
export { sourceLinks, projLine }
