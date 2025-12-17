# SvelteKit + ElysiaJS + capnweb on Cloudflare Workers

Minimal example: SvelteKit SPA served by Elysia on a Cloudflare Worker, using capnweb for type-safe RPC with promise pipelining.

## Structure

```
packages/
├── shared/      # Shared types (PublicApi, AuthenticatedApi)
├── frontend/    # SvelteKit SPA (adapter-static)
└── worker/      # Elysia + capnweb on CloudflareAdapter
```

## Run

```bash
bun install
bun run dev
```

Open http://localhost:8787

## How It Works

### 1. Shared Types

```typescript
// packages/shared/src/types.ts
export type PublicApi = {
  greet(name: string): string
  authenticate(token: string): AuthenticatedApi
}

export type AuthenticatedApi = {
  getUserId(): string
  getProfile(): UserProfile
  add(a: number, b: number): number
}
```

### 2. Server Implementation

```typescript
// packages/worker/src/index.ts
class AuthenticatedApiImpl extends RpcTarget implements AuthenticatedApi {
  getUserId() { return this.#userId }
  getProfile() { return { id: this.#userId, name: `User ${this.#userId}` } }
  add(a: number, b: number) { return a + b }
}

class PublicApiImpl extends RpcTarget implements PublicApi {
  greet(name: string) { return `Hello, ${name}!` }
  authenticate(token: string) { return new AuthenticatedApiImpl(`user_${token}`) }
}

const app = new Elysia({ adapter: CloudflareAdapter })
  .all('/rpc', ({ request }) => newWorkersRpcResponse(request, new PublicApiImpl()))
  .compile()
```

### 3. Client Usage (Promise Pipelining)

```typescript
// packages/frontend/src/routes/+page.svelte
const rpc = createRpc()

// authenticate() returns a promise, but we can call methods on it immediately!
const authedApi = rpc.authenticate('demo-token')

// These are "pipelined" - they don't wait for authenticate() to resolve
const userIdPromise = authedApi.getUserId()
const profilePromise = authedApi.getProfile()
const sumPromise = authedApi.add(2, 3)

// ONE round trip resolves all of them
const [userId, profile, sum] = await Promise.all([
  userIdPromise, profilePromise, sumPromise
])
```

## Key Points

- **Promise Pipelining**: Call methods on promises without awaiting them; capnweb batches everything into one HTTP request
- **Same-Origin**: Wrangler's `assets` config serves the SvelteKit build; no CORS needed
- **Type Safety**: Shared interfaces ensure frontend and backend stay in sync
