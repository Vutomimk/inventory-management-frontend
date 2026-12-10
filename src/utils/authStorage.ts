import type { AuthSession } from '../types/auth'

const STORAGE_KEY = 'inventory_auth'

export const saveSession = (session: AuthSession): void => {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export const getSession = (): AuthSession | null => {
  const stored = sessionStorage.getItem(STORAGE_KEY)

  if (!stored) return null

  try {
    const session = JSON.parse(stored) as AuthSession

    if (new Date(session.expiresAtUtc).getTime() <= Date.now()) {
      clearSession()
      return null
    }

    return session
  } catch {
    clearSession()
    return null
  }
}

export const clearSession = (): void => {
  sessionStorage.removeItem(STORAGE_KEY)
}

export const isAuthenticated = (): boolean => {
  return getSession() !== null
}
