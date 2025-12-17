import { Elysia } from 'elysia'
import { CloudflareAdapter } from 'elysia/adapter/cloudflare-worker'
import { cors } from '@elysiajs/cors'
import { newWorkersRpcResponse, RpcTarget } from 'capnweb'
import type {
  PublicApi,
  AuthenticatedApi,
  UserProfile,
  WorkflowApi,
  Tools,
  SearchResult,
  RestaurantDetails,
  Reservation,
  EmailResult
} from '@app/shared'

const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
  'http://localhost:8787',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:4173',
  'http://127.0.0.1:8787',
]

const ALLOWED_HOSTS = [
  'localhost:8787',
  'localhost:5173',
  '127.0.0.1:8787',
  '127.0.0.1:5173',
  '[::1]:8787',
]

function isAllowedHost(host: string | null): boolean {
  if (!host) return false
  return ALLOWED_HOSTS.some(allowed => host === allowed || host.startsWith(allowed))
}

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

class ToolsImpl extends RpcTarget implements Tools {
  searchGoogle(query: string): SearchResult[] {
    return [
      { title: 'Le Bernardin - NYC', url: 'https://example.com/le-bernardin', snippet: 'Fine French seafood' },
      { title: 'Eleven Madison Park', url: 'https://example.com/emp', snippet: 'Plant-based tasting menu' },
      { title: 'Peter Luger', url: 'https://example.com/peter-luger', snippet: 'Classic steakhouse since 1887' }
    ]
  }

  extractFirstResult(results: SearchResult[]): SearchResult {
    return results[0]
  }

  fetchRestaurantDetails(url: string): RestaurantDetails {
    return {
      id: 'rest_001',
      name: 'Le Bernardin',
      cuisine: 'French Seafood',
      rating: 4.8,
      address: '155 W 51st St, New York, NY'
    }
  }

  bookTable(restaurantId: string, time: string, guests: number): Reservation {
    return {
      confirmationCode: `CONF_${Date.now().toString(36).toUpperCase()}`,
      restaurant: 'Le Bernardin',
      time,
      guests
    }
  }

  sendConfirmationEmail(confirmationCode: string): EmailResult {
    return {
      sent: true,
      to: 'user@example.com',
      subject: `Reservation Confirmed: ${confirmationCode}`
    }
  }
}

class WorkflowApiImpl extends RpcTarget implements WorkflowApi {
  getTools(): Tools {
    return new ToolsImpl()
  }
}

class PublicApiImpl extends RpcTarget implements PublicApi {
  greet(name: string): string {
    return `Hello, ${name}!`
  }

  authenticate(token: string): AuthenticatedApi {
    return new AuthenticatedApiImpl(`user_${token.slice(0, 8)}`)
  }

  getWorkflow(): WorkflowApi {
    return new WorkflowApiImpl()
  }
}

const app = new Elysia({ adapter: CloudflareAdapter })
  .use(cors({
    origin: ALLOWED_ORIGINS,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Local-Secret'],
    credentials: true,
  }))
  .onRequest(({ request, set }) => {
    const host = request.headers.get('host')
    if (!isAllowedHost(host)) {
      set.status = 403
      return { error: 'Invalid host header' }
    }
  })
  .options('/rpc', ({ set }) => {
    set.headers['Access-Control-Allow-Private-Network'] = 'true'
    return null
  })
  .all('/rpc', ({ request }) => newWorkersRpcResponse(request, new PublicApiImpl()))
  .compile()

export default app
