export const StockMovementType = {
  StockIn: 1,
  StockOut: 2,
  Adjustment: 3,
} as const

export type StockMovementType =
  (typeof StockMovementType)[keyof typeof StockMovementType]

export interface StockMovement {
  id: number
  productId: number
  productName: string
  sku: string
  movementType: StockMovementType
  quantityChange: number
  previousQuantity: number
  newQuantity: number
  referenceNumber: string | null
  notes: string | null
  createdAtUtc: string
}

export interface CreateStockMovementRequest {
  productId: number
  movementType: StockMovementType
  quantity: number
  adjustmentIncrease?: boolean | null
  referenceNumber: string | null
  notes: string | null
}
