export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  expiresAtUtc: string
  userId: number
  firstName: string
  lastName: string
  email: string
  roles: string[]
}

export interface AuthSession extends AuthResponse {}
