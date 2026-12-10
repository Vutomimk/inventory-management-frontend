export interface Product {
  id: number
  name: string
  sku: string
  description: string | null
  unitPrice: number
  quantityInStock: number
  minimumStockLevel: number
  isLowStock: boolean
  isOutOfStock: boolean
  categoryId: number | null
  categoryName: string | null
  supplierId: number | null
  supplierName: string | null
  createdAtUtc: string
}

export interface ProductRequest {
  name: string
  sku: string
  description: string | null
  unitPrice: number
  minimumStockLevel: number
  categoryId: number | null
  supplierId: number | null
}

export interface ProductFilters {
  search?: string
  minPrice?: number
  maxPrice?: number
  inStockOnly?: boolean
  categoryId?: number
  sortBy?: 'name' | 'sku' | 'price' | 'quantityInStock' | 'createdAtUtc'
  sortDescending?: boolean
  page?: number
  pageSize?: number
}

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}
