export interface Category {
  id: number
  name: string
  description: string | null
  isActive: boolean
  productCount: number
}

export interface CategoryRequest {
  name: string
  description: string | null
}
