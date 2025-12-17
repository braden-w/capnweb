export type UserProfile = {
  id: string
  name: string
}

export type PublicApi = {
  greet(name: string): string
  authenticate(token: string): AuthenticatedApi
  getWorkflow(): WorkflowApi
}

export type AuthenticatedApi = {
  getUserId(): string
  getProfile(): UserProfile
  add(a: number, b: number): number
}

export type SearchResult = {
  title: string
  url: string
  snippet: string
}

export type RestaurantDetails = {
  id: string
  name: string
  cuisine: string
  rating: number
  address: string
}

export type Reservation = {
  confirmationCode: string
  restaurant: string
  time: string
  guests: number
}

export type EmailResult = {
  sent: boolean
  to: string
  subject: string
}

export type Tools = {
  searchGoogle(query: string): SearchResult[]
  extractFirstResult(results: SearchResult[]): SearchResult
  fetchRestaurantDetails(url: string): RestaurantDetails
  bookTable(restaurantId: string, time: string, guests: number): Reservation
  sendConfirmationEmail(confirmationCode: string): EmailResult
}

export type WorkflowApi = {
  getTools(): Tools
}
