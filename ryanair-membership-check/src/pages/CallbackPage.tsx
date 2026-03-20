import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSDK, getStoredOAuthState, clearOAuthState, checkRyanairMembership } from '../lib/humanity'

// Store the result so ResultPage can pick it up (simple in-memory state for
// this single-page demo – replace with context or a state manager as needed).
export let ryanairResult: {
  connected: boolean
  data: Record<string, unknown> | null
  email?: string
} | null = null

export function CallbackPage() {
  const navigate = useNavigate()
  const called = useRef(false)

  useEffect(() => {
    // Guard against React StrictMode double-invoke
    if (called.current) return
    called.current = true

    handleCallback()
  }, [])

  async function handleCallback() {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    const returnedState = params.get('state')
    const errorParam = params.get('error')

    if (errorParam) {
      ryanairResult = null
      navigate(`/?error=${encodeURIComponent(errorParam)}`)
      return
    }

    if (!code) {
      navigate('/?error=missing_code')
      return
    }

    const { codeVerifier, state } = getStoredOAuthState()

    // Validate state to prevent CSRF
    if (state && returnedState && state !== returnedState) {
      navigate('/?error=state_mismatch')
      return
    }

    if (!codeVerifier) {
      navigate('/?error=missing_code_verifier')
      return
    }

    try {
      const sdk = getSDK()

      // Exchange authorization code for tokens
      const token = await sdk.exchangeCodeForToken({
        code,
        codeVerifier,
      })

      clearOAuthState()

      // Query the Ryanair membership via the query engine
      const result = await checkRyanairMembership(token.accessToken)

      ryanairResult = {
        connected: result.connected,
        data: result.connected ? result.data : null,
        email: typeof token.raw === 'object' ? String((token.raw as Record<string, unknown>).email ?? '') : '',
      }

      navigate('/result')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error'
      navigate(`/?error=${encodeURIComponent(msg)}`)
    }
  }

  return (
    <div className="card">
      <h1>Verifying…</h1>
      <p>Exchanging token and querying Ryanair membership. Please wait.</p>
      <span className="spinner" />
    </div>
  )
}
