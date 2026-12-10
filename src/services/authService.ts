import api from './api'
import type { AuthResponse, LoginRequest } from '../types/auth'
import { saveSession, clearSession } from '../utils/authStorage'

export const login = async (
  credentials: LoginRequest,
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    '/api/auth/login',
    credentials,
  )

  saveSession(response.data)

  return response.data
}

export const logout = (): void => {
  clearSession()
}

export const getCurrentUser = () => {
  const session = sessionStorage.getItem('inventory_auth')

  if (!session) return null

  try {
    return JSON.parse(session) as AuthResponse
  } catch {
    clearSession()
    return null
  }
}
