import api from './api'
import type {
  DashboardSummary,
  CategoryInventoryReport,
  StockMovementReport,
} from '../types/dashboard'

export const getDashboardSummary = async () => {
  const response = await api.get<DashboardSummary>('/api/dashboard/summary')
  return response.data
}

export const getCategoryReport = async () => {
  const response = await api.get<CategoryInventoryReport[]>('/api/dashboard/categories')
  return response.data
}

export const getStockMovementReport = async () => {
  const response = await api.get<StockMovementReport>(
    '/api/dashboard/stock-movements?take=8',
  )
  return response.data
}
