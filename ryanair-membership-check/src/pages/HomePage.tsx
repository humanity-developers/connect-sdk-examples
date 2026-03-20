import { useState } from 'react'
import { getSDK, storeOAuthState } from '../lib/humanity'

export function HomePage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLogin() {
    setLoading(true)
    setError(null)

    try {
      const sdk = getSDK()

      // Request `identity:read` for basic profile + `data.read` for membership
      // claims (membership.ryanair).  See CODEBASE_REMARKS.md – the scope for
      // the `membership.*` claim prefix is not documented in hp-gitsync; `data.read`
      // is the closest available scope in the DataScope enum.
      const { url, codeVerifier, state } = sdk.buildAuthUrl({
        scopes: ['openid', 'identity:read', 'data.read'],
        additionalQueryParams: { prompt: 'consent' },
      })

      storeOAuthState(codeVerifier, state ?? '')
      window.location.href = url
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start OAuth flow')
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h1>✈️ Ryanair Membership Check</h1>
      <p>
        Connect with Humanity Protocol to verify whether you have a Ryanair
        membership linked to your account.
      </p>

      {error && <div className="error-box">{error}</div>}

      <button className="btn" onClick={handleLogin} disabled={loading}>
        {loading ? <span className="spinner" /> : null}
        {loading ? 'Redirecting…' : 'Connect with Humanity'}
      </button>
    </div>
  )
}
