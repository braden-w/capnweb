export type UserProfile = {
  id: string
  name: string
}

export type PublicApi = {
  greet(name: string): string
  authenticate(token: string): AuthenticatedApi
}

export type AuthenticatedApi = {
  getUserId(): string
  getProfile(): UserProfile
  add(a: number, b: number): number
}
