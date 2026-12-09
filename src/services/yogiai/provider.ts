import type { Project } from '../../types'
import { answer } from './engine'
import type { AssistantContext, AssistantProvider, AssistantReply } from './types'

/** Default provider: fully local, no network, no API key. */
export const localProvider: AssistantProvider = {
  id: 'local-rules',
  label: 'Local prototype',
  description: 'Rule-based answers from NEXORA’s project data. Not a generative AI model.',
  async answer(query: string, ctx: AssistantContext, projects: Project[]): Promise<AssistantReply> {
    return answer(query, ctx, projects)
  },
}

/**
 * To plug in a real LLM later, create a provider that implements AssistantProvider
 * (e.g. POST the question + selected project data to a Netlify Function that calls the model
 * with a server-side key) and return it here. The chat UI does not change.
 */
export function getProvider(): AssistantProvider {
  return localProvider
}
