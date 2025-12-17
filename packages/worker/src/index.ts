import { Elysia } from 'elysia'
import { CloudflareAdapter } from 'elysia/adapter/cloudflare-worker'
import { newWorkersRpcResponse, RpcTarget } from 'capnweb'
import type { PublicApi, AuthenticatedApi, UserProfile } from '@app/shared'

class AuthenticatedApiImpl extends RpcTarget implements AuthenticatedApi {
  #userId: string

  constructor(userId: string) {
    super()
    this.#userId = userId
  }

  getUserId(): string {
    return this.#userId
  }

  getProfile(): UserProfile {
    return { id: this.#userId, name: `User ${this.#userId}` }
  }

  add(a: number, b: number): number {
    return a + b
  }
}

class PublicApiImpl extends RpcTarget implements PublicApi {
  greet(name: string): string {
    return `Hello, ${name}!`
  }

  authenticate(token: string): AuthenticatedApi {
    return new AuthenticatedApiImpl(`user_${token.slice(0, 8)}`)
  }
}

const app = new Elysia({ adapter: CloudflareAdapter })
  .all('/rpc', ({ request }) => newWorkersRpcResponse(request, new PublicApiImpl()))
  .compile()

export default app
