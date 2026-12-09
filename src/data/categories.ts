import type { CategoryDef, CategoryId } from '../types'

/** Display order = order shown on the site. Add/rename freely; keep ids in sync with projects.json. */
export const CATEGORIES: CategoryDef[] = [
  { id: 'ai-ml', name: 'AI & Machine Learning', short: 'AI / ML', blurb: 'Deep-learning classifiers, AI assistants and applied machine learning.' },
  { id: 'web', name: 'Web Development & Full Stack', short: 'Web', blurb: 'React, Next.js, Flask and Django applications from front end to database.' },
  { id: 'iot', name: 'IoT & Embedded Systems', short: 'IoT', blurb: 'Arduino and ESP32 builds that connect code to the physical world.' },
  { id: 'security-tools', name: 'Cybersecurity & Developer Tools', short: 'Security & Tools', blurb: 'Privacy-first utilities, integrity checkers and tools for developers.' },
  { id: 'python-automation', name: 'Python & Automation', short: 'Python', blurb: 'Desktop apps, quizzes, bots and scripts written in Python.' },
  { id: 'dsa', name: 'DSA & Programming', short: 'DSA', blurb: 'Algorithms, LeetCode practice and C, C++ and Java programming.' },
  { id: 'academic', name: 'Academic & Hackathon Projects', short: 'Hackathons', blurb: 'Smart India Hackathon entries, college hackathons and coursework.' },
  { id: 'games-creative', name: 'Games & Creative Projects', short: 'Creative', blurb: 'Games, musical instruments and playful web experiences.' },
  { id: 'other', name: 'Other Projects', short: 'Other', blurb: 'Notes, experiments and repositories still waiting for a description.' },
]

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, CategoryDef>
