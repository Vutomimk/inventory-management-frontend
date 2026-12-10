import api from './api'
import type {
  Product,
  ProductFilters,
  ProductRequest,
  PagedResult,
} from '../types/products'

export const getProducts = async (filters: ProductFilters = {}) => {
  const response = await api.get<PagedResult<Product>>('/api/products', {
    params: filters,
  })
  return response.data
}

export const getProduct = async (id: number) => {
  const response = await api.get<Product>(`/api/products/${id}`)
  return response.data
}

export const getLowStockProducts = async () => {
  const response = await api.get<Product[]>('/api/products/low-stock')
  return response.data
}

export const getOutOfStockProducts = async () => {
  const response = await api.get<Product[]>('/api/products/out-of-stock')
  return response.data
}

export const createProduct = async (data: ProductRequest) => {
  const response = await api.post<Product>('/api/products', data)
  return response.data
}

export const updateProduct = async (id: number, data: ProductRequest) => {
  await api.put(`/api/products/${id}`, data)
}

export const deleteProduct = async (id: number) => {
  await api.delete(`/api/products/${id}`)
}

export const exportProductsCsv = async (filters: ProductFilters = {}) => {
  const response = await api.get('/api/products/export/csv', {
    params: filters,
    responseType: 'blob',
  })
  return response.data as Blob
}
