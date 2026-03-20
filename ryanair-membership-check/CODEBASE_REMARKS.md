# CODEBASE_REMARKS.md

Notes captured while cross-referencing the
[humoongate/hp-dev-api](https://github.com/humanity-org/humoongate/tree/main/humanity/hp-dev-api)
codebase to fill in gaps not covered by the public docs in
[hp-gitsync](https://github.com/humanity-org/hp-gitsync).

---

## 1. Ryanair claim path — `membership.ryanair`

**Source:** `src/modules/queries/domain/claim-paths.ts`, line 140  
**Source:** `src/modules/queries/domain/query-schema.export.ts`, line 644  
**Source:** `src/modules/memberships/domain/mappings/provider-metadata.ts`, line 106

The Ryanair membership lives under the `membership` claim prefix:

```ts
// claim-paths.ts
ryanair: ['ryanairMembership', 'ryanair_membership', 'ryanair'],

// claim-resolver.service.ts
ryanair: ['Ryanair'],
```

The canonical claim path used in queries is **`membership.ryanair`**.  
Aliases accepted by the claim resolver: `ryanairMembership`, `ryanair_membership`, `ryanair`.

The Ryanair provider UUID is `af8e5472-6f5a-43f8-b4f5-2a198228e98b` (from `provider-categories.ts`).

---

## 2. Scope for `membership.*` claims — UNCERTAIN

**Source:** `src/modules/presets/domain/data-scopes.ts`

The `DataScope` enum defines scopes for `identity`, `kyc`, `financial`, and `profile` — but **not** for `membership`.

The public docs in hp-gitsync also do not document a `membership:read` or equivalent scope.

The closest available scope in the enum is:

```ts
DATA_READ = 'data.read',
```

This example uses `['openid', 'identity:read', 'data.read']` as the requested scopes.

> ⚠️ **Action required:** Confirm with the API team whether `data.read` covers
> `membership.*` claims, or whether a dedicated `membership:read` scope exists.
> If a different scope is needed, update `src/pages/HomePage.tsx` → `scopes` array
> and re-register it on the developer dashboard.

---

## 3. Query Engine — `evaluateQuery` vs `verifyPresets`

**Source:** `src/modules/queries/application/services/query-engine.service.ts`

The SDK exposes two paths for membership-style checks:

| Method | Best for |
|--------|----------|
| `sdk.verifyPresets()` | Named presets defined in `preset-queries.ts` |
| `sdk.evaluateQuery()` | Ad-hoc queries against any claim path |

There is **no named preset** for Ryanair membership in `preset-queries.ts` (only social account
and identity presets are defined there). We therefore use `sdk.evaluateQuery()` with:

- A **predicate check** (`operator: 'isDefined'`) for the boolean gate
- A **projection** (`lens: 'pluck'`) to retrieve the membership object

---

## 4. `ProjectionResult` shape — INFERRED

**Source:** `src/modules/queries/application/services/query-engine.service.ts`

The SDK type for `ProjectionResult` returned by `evaluateQuery` was not in the
public connect-sdk type exports at time of writing. The shape inferred from the
service implementation:

```ts
interface ProjectionResult {
  values: unknown[]         // one entry per projection requested
  evaluatedAt: Date
}
```

The result page accesses `result.values[0]` for the membership object. If the
SDK exports a typed interface in a future release, update the cast in
`src/lib/humanity.ts` → `checkRyanairMembership`.

---

## 5. Ryanair has no loyalty points/miles

**Source:** `src/modules/memberships/domain/mappings/points-extraction.ts`, line 118  
**Source:** `src/modules/memberships/domain/mappings/tier-normalization.ts`, line 116

```ts
// points-extraction.ts
// Ryanair - No points/miles in schema

// tier-normalization.ts
// Ryanair - No real tiers, just membership
```

The membership data object will contain profile/account details but **not** a
points balance or tier level — do not attempt to render those fields.
