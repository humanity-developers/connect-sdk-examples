import { HumanitySDK } from '@humanity-org/connect-sdk'

// ─── SDK instance ────────────────────────────────────────────────────────────
// Use lazy init so Vite doesn't fail at build time if env vars are absent.
let _sdk: HumanitySDK | null = null

export function getSDK(): HumanitySDK {
  if (!_sdk) {
    _sdk = new HumanitySDK({
      clientId: import.meta.env.VITE_HUMANITY_CLIENT_ID as string,
      redirectUri: import.meta.env.VITE_HUMANITY_REDIRECT_URI as string,
      environment: (import.meta.env.VITE_HUMANITY_ENVIRONMENT as string) ?? 'sandbox',
    })
  }
  return _sdk
}

// ─── PKCE helpers ────────────────────────────────────────────────────────────
const CV_KEY = 'hp_code_verifier'
const STATE_KEY = 'hp_state'

export function storeOAuthState(codeVerifier: string, state: string) {
  sessionStorage.setItem(CV_KEY, codeVerifier)
  sessionStorage.setItem(STATE_KEY, state)
}

export function getStoredOAuthState() {
  return {
    codeVerifier: sessionStorage.getItem(CV_KEY),
    state: sessionStorage.getItem(STATE_KEY),
  }
}

export function clearOAuthState() {
  sessionStorage.removeItem(CV_KEY)
  sessionStorage.removeItem(STATE_KEY)
}

// ─── Ryanair membership query ─────────────────────────────────────────────────
//
// The query engine evaluates declarative queries against the user's credential
// context.  Ryanair membership is stored under the `membership.ryanair` claim
// path (confirmed via hp-dev-api claim-paths.ts and query-schema.export.ts).
//
// We use two queries:
//  1. A PREDICATE query (isDefined) → boolean "is Ryanair connected?"
//  2. A PROJECTION query (pluck)    → the raw membership object for display
//
// See CODEBASE_REMARKS.md for notes on the scope required for membership data.

export type RyanairResult =
  | { connected: true; data: Record<string, unknown> }
  | { connected: false; data: null }

export async function checkRyanairMembership(accessToken: string): Promise<RyanairResult> {
  const sdk = getSDK()

  // 1. Boolean presence check
  const presenceResult = await sdk.evaluateQuery({
    accessToken,
    query: {
      check: {
        claim: 'membership.ryanair',
        operator: 'isDefined',
      },
    },
  })

  if (!presenceResult.passed) {
    return { connected: false, data: null }
  }

  // 2. Projection: pull the membership object
  const projectionResult = await sdk.evaluateQuery({
    accessToken,
    query: {
      projections: [
        { claim: 'membership.ryanair', lens: 'pluck' },
      ],
    },
  })

  const membershipData =
    (projectionResult as { values?: Record<string, unknown>[] }).values?.[0] ?? {}

  return { connected: true, data: membershipData as Record<string, unknown> }
}
