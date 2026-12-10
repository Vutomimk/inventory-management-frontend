export interface Supplier {
  id: number
  companyName: string
  contactName: string | null
  email: string | null
  phone: string | null
  address: string | null
  isActive: boolean
  productCount: number
}

export interface SupplierRequest {
  companyName: string
  contactName: string | null
  email: string | null
  phone: string | null
  address: string | null
}
