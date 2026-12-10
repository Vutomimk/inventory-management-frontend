import api from './api'
import type {
  CreateStockMovementRequest,
  StockMovement,
} from '../types/stockMovements'
import type { PagedResult } from '../types/products'

export const getStockMovements = async (page = 1, pageSize = 10) => {
  const response = await api.get<PagedResult<StockMovement>>(
    '/api/stockmovements',
    { params: { page, pageSize } },
  )
  return response.data
}

export const getProductStockMovements = async (
  productId: number,
  page = 1,
  pageSize = 10,
) => {
  const response = await api.get<PagedResult<StockMovement>>(
    `/api/stockmovements/product/${productId}`,
    { params: { page, pageSize } },
  )
  return response.data
}

export const createStockMovement = async (
  data: CreateStockMovementRequest,
) => {
  const response = await api.post<StockMovement>('/api/stockmovements', data)
  return response.data
}
