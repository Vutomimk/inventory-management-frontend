import { useCallback, useEffect, useState } from 'react'
import { BarChart3, Package, RefreshCw, TrendingDown, TrendingUp } from 'lucide-react'
import {
  getDashboardSummary,
  getCategoryReport,
  getStockMovementReport,
} from '../../services/dashboardService'
import type {
  DashboardSummary,
  CategoryInventoryReport,
  StockMovementReport,
} from '../../types/dashboard'

const number = (value: number) =>
  new Intl.NumberFormat('en-ZA').format(value)

const currency = (value: number) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
  }).format(value)

const date = (value: string) =>
  new Date(value).toLocaleDateString('en-ZA')

export default function Reports() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [categories, setCategories] = useState<CategoryInventoryReport[]>([])
  const [movements, setMovements] = useState<StockMovementReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadReports = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [summaryResult, categoryResult, movementResult] = await Promise.all([
        getDashboardSummary(),
        getCategoryReport(),
        getStockMovementReport(),
      ])
      setSummary(summaryResult)
      setCategories(categoryResult)
      setMovements(movementResult)
    } catch {
      setError('Unable to load reports. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadReports()
  }, [loadReports])

  const cards = [
    {
      label: 'Total products',
      value: number(summary?.totalProducts ?? 0),
      detail: 'Products registered',
      icon: Package,
    },
    {
      label: 'Inventory value',
      value: currency(summary?.totalInventoryValue ?? 0),
      detail: 'Current stock value',
      icon: BarChart3,
    },
    {
      label: 'Low stock products',
      value: number(summary?.lowStockProducts ?? 0),
      detail: 'Products needing attention',
      icon: TrendingDown,
    },
    {
      label: 'Stock units',
      value: number(summary?.totalStockUnits ?? 0),
      detail: 'Units currently available',
      icon: TrendingUp,
    },
  ]

  return (
    <div className="space-y-7 p-5 sm:p-8">
      <section className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-emerald-700">Business insights</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">Inventory reports</h2>
          <p className="mt-1 text-sm text-slate-500">
            Review inventory value, category performance and stock activity.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadReports()}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh reports
        </button>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <div className="rounded-xl bg-emerald-50 p-2 text-emerald-700">
                  <Icon size={19} />
                </div>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-900">
                {loading ? '—' : card.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{card.detail}</p>
            </div>
          )
        })}
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-slate-900">Category inventory report</h3>
          <p className="mt-1 text-xs text-slate-500">Products, stock units and value by category</p>

          {loading ? (
            <p className="py-10 text-center text-sm text-slate-500">Loading category report...</p>
          ) : categories.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No category data available yet.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {categories.map((category) => (
                <div key={category.categoryId} className="border-b border-slate-100 pb-4 last:border-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-slate-800">{category.categoryName}</p>
                    <p className="text-sm font-semibold text-slate-900">{currency(category.inventoryValue)}</p>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {number(category.productCount)} products · {number(category.totalStockUnits)} units
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-slate-900">Stock movement summary</h3>
          <p className="mt-1 text-xs text-slate-500">Totals from recorded stock movements</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-xs font-medium text-emerald-800">Units received</p>
              <p className="mt-2 text-2xl font-bold text-emerald-900">
                {loading ? '—' : number(movements?.totalUnitsReceived ?? 0)}
              </p>
            </div>
            <div className="rounded-xl bg-red-50 p-4">
              <p className="text-xs font-medium text-red-800">Units issued</p>
              <p className="mt-2 text-2xl font-bold text-red-900">
                {loading ? '—' : number(movements?.totalUnitsIssued ?? 0)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-600">Adjustments</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {loading ? '—' : number(movements?.adjustmentMovements ?? 0)}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-medium text-blue-800">Total movements</p>
              <p className="mt-2 text-2xl font-bold text-blue-900">
                {loading ? '—' : number(movements?.totalMovements ?? 0)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h3 className="font-bold text-slate-900">Recent movement report</h3>
          <p className="mt-1 text-xs text-slate-500">Latest inventory transactions</p>
        </div>
        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading movements...</p>
        ) : !movements?.recentMovements.length ? (
          <p className="p-10 text-center text-sm text-slate-500">No stock movements to report yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Quantity change</th>
                  <th className="px-5 py-3">New balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movements.recentMovements.map((movement) => (
                  <tr key={movement.id}>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">{date(movement.createdAtUtc)}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{movement.productName}</p>
                      <p className="text-xs text-slate-400">{movement.sku}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {movement.movementType === 1 ? 'Stock received' : movement.movementType === 2 ? 'Stock issued' : 'Adjustment'}
                    </td>
                    <td className={`px-5 py-4 font-semibold ${movement.quantityChange >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                      {movement.quantityChange > 0 ? '+' : ''}{number(movement.quantityChange)}
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-800">{number(movement.newQuantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="pb-3 text-center text-xs text-slate-400">
        Inventory Management System · Reports
      </footer>
    </div>
  )
}
