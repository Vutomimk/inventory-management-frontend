export interface UserRecord {
  id: number
  firstName: string
  lastName: string
  email: string
  isActive: boolean
  createdAtUtc: string
  roles: string[]
}

export interface CreateUserRequest {
  firstName: string
  lastName: string
  email: string
  password: string
  role: string
}
