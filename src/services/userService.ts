import api from './api'
import type { CreateUserRequest, UserRecord } from '../types/users'

export const getUsers = async (): Promise<UserRecord[]> => {
  const response = await api.get<UserRecord[]>('/api/users')
  return response.data
}

export const createUser = async (data: CreateUserRequest): Promise<UserRecord> => {
  const response = await api.post<UserRecord>('/api/users', data)
  return response.data
}

export const updateUserRole = async (
  id: number,
  role: string,
): Promise<UserRecord> => {
  const response = await api.put<UserRecord>(`/api/users/${id}/role`, { role })
  return response.data
}

export const updateUserStatus = async (
  id: number,
  isActive: boolean,
): Promise<UserRecord> => {
  const response = await api.patch<UserRecord>(`/api/users/${id}/status`, { isActive })
  return response.data
}
