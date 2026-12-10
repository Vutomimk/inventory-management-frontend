import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
} from 'lucide-react'
import {
  bulkImportProducts,
  downloadImportTemplate,
  readImportExcel,
} from '../../services/bulkImportService'
import type {
  BulkImportRow,
  BulkImportResult,
} from '../../services/bulkImportService'

interface PreviewRow {
  row: BulkImportRow
  errors: string[]
}

function BulkImport() {
  const [fileName, setFileName] = useState('')
  const [preview, setPreview] = useState<PreviewRow[]>([])
  const [loadingFile, setLoadingFile] = useState(false)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<BulkImportResult | null>(null)

  const handleFile = async (file?: File) => {
    if (!file) return

    setError('')
    setResult(null)
    setPreview([])
    setFileName(file.name)

    if (!/\.(xlsx|xls)$/i.test(file.name)) {
      setError('Please select an Excel file (.xlsx or .xls).')
      return
    }

    setLoadingFile(true)

    try {
      const rows = await readImportExcel(file)

      if (rows.length === 0) {
        setError('No product rows were found. Check your Excel worksheet.')
        return
      }

      if (rows.length > 1000) {
        setError('A maximum of 1,000 product rows can be imported at a time.')
        return
      }

      const skuCounts = new Map<string, number>()

      rows.forEach((row) => {
        const sku = row.sku.trim().toLowerCase()
        if (sku) skuCounts.set(sku, (skuCounts.get(sku) ?? 0) + 1)
      })

      const checkedRows = rows.map((row, index) => {
        const errors: string[] = []

        if (!row.productName) errors.push('Product name is required.')
        if (!row.sku) errors.push('SKU is required.')
        if (!Number.isFinite(row.unitPrice) || row.unitPrice < 0) {
          errors.push('Unit price must be a valid positive amount.')
        }
        if (!Number.isFinite(row.minimumStock) || row.minimumStock < 0) {
          errors.push('Minimum stock must be zero or more.')
        }
        if (!Number.isInteger(row.minimumStock)) {
          errors.push('Minimum stock must be a whole number.')
        }
        if (!Number.isFinite(row.openingQuantity) || row.openingQuantity < 0) {
          errors.push('Opening quantity must be zero or more.')
        }
        if (!Number.isInteger(row.openingQuantity)) {
          errors.push('Opening quantity must be a whole number.')
        }
        if (row.sku && (skuCounts.get(row.sku.trim().toLowerCase()) ?? 0) > 1) {
          errors.push('This SKU appears more than once in the Excel file.')
        }

        return { row, errors, rowNumber: index + 2 }
      })

      setPreview(
        checkedRows.map(({ row, errors }) => ({ row, errors })),
      )
    } catch (err) {
      console.error('Excel reading error:', err)
      setError('We could not read this Excel file. Please use the supplied template.')
    } finally {
      setLoadingFile(false)
    }
  }

  const validRows = preview.filter((item) => item.errors.length === 0)
  const invalidRows = preview.length - validRows.length

  const handleImport = async () => {
    if (preview.length === 0 || invalidRows > 0) return

    setImporting(true)
    setError('')
    setResult(null)

    try {
      const response = await bulkImportProducts(
        validRows.map((item) => item.row),
      )
      setResult(response)
      setPreview([])
      setFileName('')
    } catch (err: unknown) {
      console.error('Bulk import error:', err)

      const message =
        typeof err === 'object' && err !== null && 'response' in err
          ? (err as { response?: { data?: { message?: string; errors?: string[] } } })
              .response?.data
          : undefined

      setError(
        message?.message ||
        message?.errors?.join(' ') ||
        'The import could not be completed. Please check the file and try again.',
      )
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="space-y-6 p-5 sm:p-8">
      <section>
        <h2 className="text-xl font-bold text-slate-900">Excel inventory import</h2>
        <p className="mt-1 text-sm text-slate-500">
          Add multiple products, categories, suppliers and opening stock in one go.
        </p>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <FileSpreadsheet size={25} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">1. Download the Excel template</h3>
              <p className="mt-1 text-sm text-slate-500">
                Use the supplied headings and enter your inventory details.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={downloadImportTemplate}
            className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <Download size={17} />
            Download Excel template
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Upload size={25} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">2. Upload your completed file</h3>
              <p className="mt-1 text-sm text-slate-500">
                Select your completed Excel workbook for validation and preview.
              </p>
            </div>
          </div>

          <label className="mt-6 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-slate-300 px-5 py-7 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40">
            <Upload size={25} className="text-slate-400" />
            <span className="mt-3 text-sm font-semibold text-slate-700">
              Choose Excel file
            </span>
            <span className="mt-1 text-xs text-slate-400">.xlsx or .xls · Maximum 1,000 rows</span>
            <input
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              disabled={loadingFile || importing}
              onChange={(event) => {
                void handleFile(event.target.files?.[0])
                event.target.value = ''
              }}
            />
          </label>

          {fileName && (
            <p className="mt-3 truncate text-xs text-slate-500">
              Selected: {fileName}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">Excel column guide</h3>
        <p className="mt-1 text-sm text-slate-500">
          Your spreadsheet must use these exact column headings.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Product name', 'Required product description/name'],
            ['SKU', 'Unique product stock code'],
            ['Description', 'Additional product details'],
            ['Unit price', 'Price in South African rand'],
            ['Minimum stock', 'Low-stock warning threshold'],
            ['Category', 'Existing or new category name'],
            ['Supplier', 'Existing or new supplier name'],
            ['Opening quantity', 'Stock to add to inventory'],
          ].map(([heading, description]) => (
            <div key={heading} className="rounded-lg bg-slate-50 p-3">
              <p className="text-sm font-semibold text-slate-800">{heading}</p>
              <p className="mt-1 text-xs text-slate-500">{description}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
          <strong>Important:</strong> Opening quantity is added through a Stock In movement.
          If a SKU already exists, its existing stock is increased rather than replaced.
          Existing product details are not overwritten.
        </div>
      </section>

      {loadingFile && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          Reading and validating your Excel file...
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {result && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={25} className="text-emerald-700" />
            <div>
              <h3 className="font-bold text-emerald-900">Import completed successfully</h3>
              <p className="text-sm text-emerald-800">
                Your inventory import has been processed.
              </p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              ['Rows processed', result.totalRows],
              ['Products created', result.productsCreated],
              ['Existing products matched', result.existingProductsUpdated],
              ['Categories created', result.categoriesCreated],
              ['Suppliers created', result.suppliersCreated],
              ['Stock movements', result.stockMovementsCreated],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-xl bg-white p-4">
                <p className="text-2xl font-bold text-slate-900">{value}</p>
                <p className="mt-1 text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {preview.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
            <div>
              <h3 className="font-bold text-slate-900">3. Review import preview</h3>
              <p className="mt-1 text-sm text-slate-500">
                Check the rows before adding them to your inventory.
              </p>
            </div>
            <div className="flex gap-4 text-sm">
              <span className="font-semibold text-emerald-700">{validRows.length} valid</span>
              <span className="font-semibold text-red-600">{invalidRows} invalid</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Row</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Unit price</th>
                  <th className="px-4 py-3">Min. stock</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Opening qty.</th>
                  <th className="px-4 py-3">Validation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {preview.map((item, index) => (
                  <tr key={`${item.row.sku}-${index}`}>
                    <td className="px-4 py-3 text-slate-500">{index + 2}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{item.row.productName || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{item.row.sku || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">R {item.row.unitPrice.toFixed(2)}</td>
                    <td className="px-4 py-3 text-slate-600">{item.row.minimumStock}</td>
                    <td className="px-4 py-3 text-slate-600">{item.row.category || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{item.row.supplier || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{item.row.openingQuantity}</td>
                    <td className="px-4 py-3">
                      {item.errors.length === 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 size={14} /> Valid
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-red-600">
                          {item.errors.join(' ')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-5">
            <p className="text-xs text-slate-500">
              {invalidRows > 0
                ? 'Correct the invalid rows in Excel and upload the file again.'
                : 'All rows passed validation and are ready to import.'}
            </p>
            <button
              type="button"
              onClick={() => void handleImport()}
              disabled={invalidRows > 0 || importing || loadingFile}
              className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {importing ? 'Importing...' : `Import ${validRows.length} products`}
            </button>
          </div>
        </section>
      )}
    </div>
  )
}

export default BulkImport
