import * as XLSX from 'xlsx'
import api from './api'

export interface BulkImportRow {
  productName: string
  sku: string
  description: string
  unitPrice: number
  minimumStock: number
  category: string
  supplier: string
  openingQuantity: number
}

export interface BulkImportResult {
  totalRows: number
  productsCreated: number
  existingProductsUpdated: number
  categoriesCreated: number
  suppliersCreated: number
  stockMovementsCreated: number
  errors?: string[]
}

interface BackendImportResult {
  message: string
  rowsProcessed: number
  createdProducts: number
  existingProductsUpdated: number
  createdCategories: number
  createdSuppliers: number
  stockMovements: number
}

const normalise = (value: unknown): string =>
  String(value ?? '').trim()

export const downloadImportTemplate = () => {
  const headings = [
    'Product name',
    'SKU',
    'Description',
    'Unit price',
    'Minimum stock',
    'Category',
    'Supplier',
    'Opening quantity',
  ]

  const example = [
    'Wireless Mouse',
    'ACC-MOU-002',
    'Wireless optical mouse',
    250,
    5,
    'Electronics',
    'TECH GUYS',
    20,
  ]

  const worksheet = XLSX.utils.aoa_to_sheet([headings, example])

  worksheet['!cols'] = [
    { wch: 24 },
    { wch: 18 },
    { wch: 32 },
    { wch: 14 },
    { wch: 16 },
    { wch: 20 },
    { wch: 24 },
    { wch: 18 },
  ]

  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    'Inventory Import',
  )

  XLSX.writeFile(workbook, 'inventory-import-template.xlsx')
}

export const readImportExcel = async (
  file: File,
): Promise<BulkImportRow[]> => {
  const workbook = XLSX.read(
    await file.arrayBuffer(),
    { type: 'array' },
  )

  const worksheet = workbook.Sheets[workbook.SheetNames[0]]

  if (!worksheet) {
    throw new Error('The Excel file does not contain a worksheet.')
  }

  const records = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    worksheet,
    {
      defval: '',
      raw: false,
    },
  )

  return records.map((record) => ({
    productName: normalise(record['Product name']),
    sku: normalise(record['SKU']),
    description: normalise(record['Description']),
    unitPrice: Number(record['Unit price'] || 0),
    minimumStock: Number(record['Minimum stock'] || 0),
    category: normalise(record['Category']),
    supplier: normalise(record['Supplier']),
    openingQuantity: Number(record['Opening quantity'] || 0),
  }))
}

export const bulkImportProducts = async (
  rows: BulkImportRow[],
): Promise<BulkImportResult> => {
  // Map frontend field names to the backend DTO.
  const backendRows = rows.map((row) => ({
    name: row.productName,
    sku: row.sku,
    description: row.description,
    unitPrice: row.unitPrice,
    minimumStock: row.minimumStock,
    category: row.category,
    supplier: row.supplier,
    openingQuantity: row.openingQuantity,
  }))

  const response = await api.post<BackendImportResult>(
    '/api/products/bulk-import',
    { rows: backendRows },
  )

  // Map the backend response to the frontend result interface.
  return {
    totalRows: response.data.rowsProcessed,
    productsCreated: response.data.createdProducts,
    existingProductsUpdated: response.data.existingProductsUpdated,
    categoriesCreated: response.data.createdCategories,
    suppliersCreated: response.data.createdSuppliers,
    stockMovementsCreated: response.data.stockMovements,
  }
}
