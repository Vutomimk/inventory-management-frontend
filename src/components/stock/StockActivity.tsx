import { useCallback, useEffect, useState } from 'react'
import { Activity, ArrowDownToLine, ArrowUpFromLine, RefreshCw } from 'lucide-react'
import { getProducts } from '../../services/productService'
import {
  createStockMovement,
  getStockMovements,
} from '../../services/stockMovementService'
import { StockMovementType } from '../../types/stockMovements'
import type { StockMovement } from '../../types/stockMovements'
import type { Product } from '../../types/products'

const number = (value: number) =>
  new Intl.NumberFormat('en-ZA').format(value)

const date = (value: string) =>
  new Date(value).toLocaleString('en-ZA')

export default function StockActivity() {
  const [products, setProducts] = useState<Product[]>([])
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [productId, setProductId] = useState('')
  const [movementType, setMovementType] = useState('1')
  const [quantity, setQuantity] = useState('1')
  const [adjustmentIncrease, setAdjustmentIncrease] = useState('true')
  const [referenceNumber, setReferenceNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [productResult, movementResult] = await Promise.all([
        getProducts({ page: 1, pageSize: 100, sortBy: 'name' }),
        getStockMovements(1, 30),
      ])
      setProducts(productResult.items)
      setMovements(movementResult.items)
    } catch {
      setError('Unable to load stock activity. Please refresh and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const parsedProductId = Number(productId)
    const parsedQuantity = Number(quantity)
    const parsedType = Number(movementType)

    if (!parsedProductId || !Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      setError('Select a product and enter a quantity greater than zero.')
      return
    }

    setSaving(true)
    try {
      await createStockMovement({
        productId: parsedProductId,
        movementType: parsedType as 1 | 2 | 3,
        quantity: parsedQuantity,
        adjustmentIncrease: parsedType === StockMovementType.Adjustment
          ? adjustmentIncrease === 'true'
          : null,
        referenceNumber: referenceNumber.trim() || null,
        notes: notes.trim() || null,
      })

      setSuccess('Stock movement recorded successfully.')
      setQuantity('1')
      setReferenceNumber('')
      setNotes('')
      await loadData()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to record this movement.'
      setError(message)
    } finally {
      setSaving(false)
    }
  }

  const movementLabel = (type: number) => {
    if (type === StockMovementType.StockIn) return 'Stock received'
    if (type === StockMovementType.StockOut) return 'Stock issued'
    return 'Adjustment'
  }

  return (
    <div className="space-y-7 p-5 sm:p-8">
      <section>
        <p className="text-sm font-medium text-emerald-700">Inventory operations</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">Stock activity</h2>
        <p className="mt-1 text-sm text-slate-500">
          Record incoming stock, outgoing stock and stock adjustments.
        </p>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
            <Activity size={21} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Record stock movement</h3>
            <p className="text-xs text-slate-500">The stock balance updates when the movement is saved.</p>
          </div>
        </div>

        {products.length === 0 && !loading ? (
          <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            No products are available. Add products before recording stock movements.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Product
              <select
                required
                value={productId}
                onChange={(event) => setProductId(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal"
              >
                <option value="">Select a product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.sku}) — {number(product.quantityInStock)} available
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium text-slate-700">
              Movement type
              <select
                value={movementType}
                onChange={(event) => setMovementType(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal"
              >
                <option value="1">Stock received</option>
                <option value="2">Stock issued</option>
                <option value="3">Adjustment</option>
              </select>
            </label>

            <label className="text-sm font-medium text-slate-700">
              Quantity
              <input
                type="number"
                min="1"
                step="1"
                required
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
              />
            </label>

            {movementType === '3' && (
              <label className="text-sm font-medium text-slate-700">
                Adjustment direction
                <select
                  value={adjustmentIncrease}
                  onChange={(event) => setAdjustmentIncrease(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal"
                >
                  <option value="true">Increase stock</option>
                  <option value="false">Decrease stock</option>
                </select>
              </label>
            )}

            <label className="text-sm font-medium text-slate-700">
              Reference number (optional)
              <input
                value={referenceNumber}
                onChange={(event) => setReferenceNumber(event.target.value)}
                maxLength={100}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                placeholder="e.g. PO-0001"
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Notes (optional)
              <input
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                maxLength={500}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
                placeholder="Additional details"
              />
            </label>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={saving || loading || products.length === 0}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? 'Recording...' : 'Record movement'}
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h3 className="font-bold text-slate-900">Movement history</h3>
            <p className="mt-1 text-xs text-slate-500">Latest recorded stock movements</p>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading stock movements...</p>
        ) : movements.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">No stock movements have been recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Movement</th>
                  <th className="px-5 py-3">Change</th>
                  <th className="px-5 py-3">Previous</th>
                  <th className="px-5 py-3">New balance</th>
                  <th className="px-5 py-3">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movements.map((movement) => (
                  <tr key={movement.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">{date(movement.createdAtUtc)}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{movement.productName}</p>
                      <p className="text-xs text-slate-400">{movement.sku}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{movementLabel(movement.movementType)}</td>
                    <td className={`px-5 py-4 font-semibold ${movement.quantityChange >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                      <span className="inline-flex items-center gap-1">
                        {movement.quantityChange >= 0
                          ? <ArrowDownToLine size={15} />
                          : <ArrowUpFromLine size={15} />}
                        {movement.quantityChange > 0 ? '+' : ''}{number(movement.quantityChange)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{number(movement.previousQuantity)}</td>
                    <td className="px-5 py-4 font-semibold text-slate-800">{number(movement.newQuantity)}</td>
                    <td className="px-5 py-4 text-slate-500">{movement.referenceNumber || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
