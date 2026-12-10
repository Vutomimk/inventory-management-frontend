import api from './api'
import type { Supplier, SupplierRequest } from '../types/suppliers'

export const getSuppliers = async () => {
  const response = await api.get<Supplier[]>('/api/suppliers')
  return response.data
}

export const createSupplier = async (data: SupplierRequest) => {
  const response = await api.post<Supplier>('/api/suppliers', data)
  return response.data
}

export const deactivateSupplier = async (id: number) => {
  const response = await api.patch(`/api/suppliers/${id}/deactivate`)
  return response.data
}
