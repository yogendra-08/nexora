import type { Project } from '../../types'

export interface AssistantContext {
  /** Project page currently open, if any. */
  project?: Project | null
}

export interface AssistantAction {
  label: string
  to: string
}

export interface AssistantReply {
  kind: 'answer' | 'decline' | 'unknown'
  text: string
  bullets?: string[]
  projects?: Project[]
  actions?: AssistantAction[]
  followUps?: string[]
}

/**
 * Swap-in point for a real LLM later: implement this interface (e.g. call a Netlify Function that
 * holds your API key server-side) and return it from getProvider() in provider.ts.
 */
export interface AssistantProvider {
  id: string
  label: string
  /** Honest description shown in the UI. */
  description: string
  answer(query: string, ctx: AssistantContext, projects: Project[]): Promise<AssistantReply>
}
