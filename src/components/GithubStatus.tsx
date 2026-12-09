import { useProjects } from '../hooks/useProjects'
import { timeAgo } from '../utils/misc'
import { Refresh } from './Icons'

/** Small, non-blocking indicator of where the numbers come from. The site works in every state. */
export function GithubStatus() {
  const { status, fetchedAt, error, refresh } = useProjects()
  if (status === 'loading')
    return (
      <p className="ghs ghs--loading" role="status">
        <span className="ghs-bar" aria-hidden="true" /> Syncing with GitHub…
      </p>
    )
  const when = fetchedAt ? timeAgo(fetchedAt) : null
  if (status === 'live' || status === 'cached')
    return (
      <p className="ghs ghs--ok" role="status">
        <span className="ghs-dot" aria-hidden="true" /> GitHub data {status === 'live' ? 'live' : 'cached'}
        {when ? ` · ${when}` : ''}
      </p>
    )
  const reset = error?.resetAt ? new Date(error.resetAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null
  const reason =
    error?.kind === 'rate-limit'
      ? `GitHub's rate limit was reached${reset ? ` (resets about ${reset})` : ''}.`
      : error?.kind === 'not-found'
        ? error.message
        : 'The GitHub API is not reachable right now.'
  return (
    <p className="ghs ghs--warn" role="status">
      <span className="ghs-dot" aria-hidden="true" /> {reason} {status === 'stale' ? `Showing saved data${when ? ` from ${when}` : ''}.` : 'Showing curated project data.'}
      <button onClick={refresh}>
        <Refresh size={13} /> Retry
      </button>
    </p>
  )
}
