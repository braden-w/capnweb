# workflow-ts

Write arbitrary TypeScript in the browser. Execute it with server-side tools. Everything batches into one HTTP request.

## The Idea

What if TypeScript itself were your workflow DSL?

```typescript
const searchResults = tools.searchGoogle('best restaurants NYC')
const topResult = tools.extractFirstResult(searchResults)
const details = tools.fetchRestaurantDetails(topResult.url)
const reservation = tools.bookTable(details.id, '7:00 PM', 2)
const confirmation = tools.sendConfirmationEmail(reservation.confirmationCode)

return await confirmation
```

Each line builds a promise pipeline. When you `await`, capnweb batches all tool calls into a single HTTP request via promise pipelining.

## How It Works

1. User writes TypeScript in a textarea
2. Client transpiles it with [Sucrase](https://github.com/alangpierce/sucrase)
3. Executed via `new AsyncFunction()` with injected `tools` object
4. `tools` is an RPC stub — each method call builds the pipeline
5. On `await`, capnweb sends one batched request to the server
6. Server executes tools, returns results

## Stack

- **Frontend**: SvelteKit SPA (adapter-static)
- **Backend**: Elysia on Cloudflare Workers
- **RPC**: [capnweb](https://github.com/nicksrandall/capnweb) for promise pipelining
- **Transpiler**: Sucrase (TypeScript → JS in browser)

## Structure

```
packages/
├── shared/      # Shared types (PublicApi, Tools, etc.)
├── frontend/    # SvelteKit SPA
└── worker/      # Elysia + capnweb on Cloudflare Workers
```

## Run

```bash
bun install
bun run dev
```

Open http://localhost:8787

## Promise Pipelining

The magic is capnweb's promise pipelining. You can call methods on promises without awaiting:

```typescript
const authedApi = rpc.authenticate('demo-token')  // returns promise

// These don't wait for authenticate() to resolve
const userId = authedApi.getUserId()
const profile = authedApi.getProfile()
const sum = authedApi.add(2, 3)

// ONE round trip resolves all of them
await Promise.all([userId, profile, sum])
```

Traditional RPC would require 4 round trips. With pipelining: 1.

## Why TypeScript as DSL?

- **Familiar syntax**: No new language to learn
- **Type safety**: Full TypeScript types for tools
- **Composable**: Use variables, conditionals, loops
- **Debuggable**: Standard dev tools work
- **Powerful**: The full language is available, not a subset

## Key Points

- **Promise Pipelining**: Call methods on promises without awaiting them; capnweb batches everything into one HTTP request
- **Same-Origin**: Wrangler's `assets` config serves the SvelteKit build; no CORS needed
- **Type Safety**: Shared interfaces ensure frontend and backend stay in sync
