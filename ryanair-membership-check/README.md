# Ryanair Membership Check

A minimal Vite + React application that demonstrates:

1. **Humanity Protocol OAuth 2.0 + PKCE** — full connect flow with `@humanity-org/connect-sdk`
2. **Query Engine** — using `sdk.evaluateQuery()` to check whether the authenticated user has a Ryanair membership linked to their Humanity account

Built from the docs in [humanity-org/hp-gitsync](https://github.com/humanity-org/hp-gitsync).

---

## Flow

```
Home  ──(click Connect)──►  Humanity OAuth consent  ──(callback)──►  token exchange
                                                                         │
                                                                         ▼
                                                               evaluateQuery(membership.ryanair)
                                                                         │
                                                                         ▼
                                                                    Result page
```

---

## Getting started

### 1. Prerequisites

- Node 18+
- A Humanity Protocol developer account ([developers.humanity.org](https://developers.humanity.org))
- An application configured with:
  - Redirect URI: `http://localhost:5173/oauth/callback`
  - Scopes enabled: `openid`, `identity:read`, `data.read`

### 2. Install

```bash
cd ryanair-membership-check
npm install
```

### 3. Configure

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_HUMANITY_CLIENT_ID=hp_your_client_id
VITE_HUMANITY_REDIRECT_URI=http://localhost:5173/oauth/callback
VITE_HUMANITY_ENVIRONMENT=sandbox
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Key code

### SDK initialisation (`src/lib/humanity.ts`)

```ts
const sdk = new HumanitySDK({
  clientId: import.meta.env.VITE_HUMANITY_CLIENT_ID,
  redirectUri: import.meta.env.VITE_HUMANITY_REDIRECT_URI,
  environment: import.meta.env.VITE_HUMANITY_ENVIRONMENT ?? 'sandbox',
})
```

### OAuth scopes (`src/pages/HomePage.tsx`)

```ts
sdk.buildAuthUrl({
  scopes: ['openid', 'identity:read', 'data.read'],
  additionalQueryParams: { prompt: 'consent' },
})
```

### Ryanair query (`src/lib/humanity.ts`)

```ts
// 1. Boolean check — is Ryanair connected?
const presence = await sdk.evaluateQuery({
  accessToken,
  query: {
    check: { claim: 'membership.ryanair', operator: 'isDefined' },
  },
})

// 2. Projection — fetch the membership object
const projection = await sdk.evaluateQuery({
  accessToken,
  query: {
    projections: [{ claim: 'membership.ryanair', lens: 'pluck' }],
  },
})
```

---

## Claim path reference

| Claim path          | Type   | Description               |
| ------------------- | ------ | ------------------------- |
| `membership.ryanair`| object | Ryanair membership object |

Aliases accepted by the claim resolver: `ryanairMembership`, `ryanair_membership`, `ryanair`.

See [CODEBASE_REMARKS.md](./CODEBASE_REMARKS.md) for notes on uncertainties resolved via the codebase.

---

## Project structure

```
ryanair-membership-check/
├── src/
│   ├── lib/
│   │   └── humanity.ts        SDK init, PKCE helpers, Ryanair query
│   ├── pages/
│   │   ├── HomePage.tsx       Login button + OAuth redirect
│   │   ├── CallbackPage.tsx   Token exchange + query engine call
│   │   └── ResultPage.tsx     Display Ryanair connection status
│   ├── App.tsx                React Router routes
│   └── main.tsx               Entry point
├── .env.example
├── CODEBASE_REMARKS.md        Notes from hp-dev-api codebase lookup
└── README.md
```
