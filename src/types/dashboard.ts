export interface DashboardSummary {
  totalProducts: number
  totalStockUnits: number
  totalInventoryValue: number
  lowStockProducts: number
  outOfStockProducts: number
}

export interface CategoryInventoryReport {
  categoryId: number
  categoryName: string
  productCount: number
  totalStockUnits: number
  inventoryValue: number
}

export interface StockMovement {
  id: number
  productId: number
  productName: string
  sku: string
  movementType: number
  quantityChange: number
  previousQuantity: number
  newQuantity: number
  referenceNumber: string | null
  notes: string | null
  createdAtUtc: string
}

export interface StockMovementReport {
  fromUtc: string | null
  toUtc: string | null
  totalMovements: number
  stockInMovements: number
  stockOutMovements: number
  adjustmentMovements: number
  totalUnitsReceived: number
  totalUnitsIssued: number
  netAdjustmentQuantity: number
  recentMovements: StockMovement[]
}
