import api from './api'
import type { Category, CategoryRequest } from '../types/categories'

export const getCategories = async () => {
  const response = await api.get<Category[]>('/api/categories')
  return response.data
}

export const getCategory = async (id: number) => {
  const response = await api.get<Category>(`/api/categories/${id}`)
  return response.data
}

export const createCategory = async (data: CategoryRequest) => {
  const response = await api.post<Category>('/api/categories', data)
  return response.data
}

export const updateCategory = async (id: number, data: CategoryRequest) => {
  const response = await api.put<Category>(`/api/categories/${id}`, data)
  return response.data
}

export const deactivateCategory = async (id: number) => {
  const response = await api.patch(`/api/categories/${id}/deactivate`)
  return response.data
}
