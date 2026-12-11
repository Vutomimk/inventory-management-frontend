import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  ChartNoAxesCombined,
  CircleDollarSign,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Package,
  PackageX,
  RefreshCw,
  Users,

  Tags,
  Truck,
  Warehouse,
  FileSpreadsheet,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AuthSession } from '../../types/auth'
import UserManagement from '../users/UserManagement'
import Products from '../products/Products'
import StockActivity from '../stock/StockActivity'
import Reports from '../reports/Reports'
import { getProducts } from '../../services/productService'
import { getStockMovements } from '../../services/stockMovementService'
import type { Product } from '../../types/products'
import type { StockMovement as InventoryStockMovement } from '../../types/stockMovements'

import Categories from '../categories/Categories'
import Suppliers from '../suppliers/Suppliers'
import BulkImport from '../products/BulkImport'
import type {
  DashboardSummary,
  CategoryInventoryReport,
  StockMovementReport,
  StockMovement,
} from '../../types/dashboard'
interface DashboardProps {
  session: AuthSession
  onLogout: () => void
}

const currency = (value: number) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 2,
  }).format(value)

const number = (value: number) =>
  new Intl.NumberFormat('en-ZA').format(value)

const dateTime = (value: string) =>
  new Date(value).toLocaleString('en-ZA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

const movementLabel = (type: number) => {
  if (type === 1) return 'Stock in'
  if (type === 2) return 'Stock out'
  if (type === 3) return 'Adjustment'
  return 'Movement'
}

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  title: string
  value: string
  detail: string
  icon: typeof Package
  tone: string
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${tone}`}>
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500">{detail}</p>
    </div>
  )
}

function Dashboard({ session, onLogout }: DashboardProps) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [categories, setCategories] = useState<CategoryInventoryReport[]>([])
  const [movements, setMovements] = useState<StockMovementReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedSection, setSelectedSection] = useState<'overview' | 'users' | 'products' | 'categories' | 'suppliers' | 'stock' | 'reports' | 'bulk-import'>('overview')

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const selectSection = (section: typeof selectedSection) => {
    setSelectedSection(section)
    setMobileMenuOpen(false)
  }

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const firstProducts = await getProducts({
        page: 1,
        pageSize: 100,
        sortBy: 'name',
      })

      const productPages = await Promise.all(
        Array.from(
          { length: Math.max(0, firstProducts.totalPages - 1) },
          (_, index) =>
            getProducts({
              page: index + 2,
              pageSize: 100,
              sortBy: 'name',
            }),
        ),
      )

      const allProducts: Product[] = [
        ...firstProducts.items,
        ...productPages.flatMap((page) => page.items),
      ]

      const firstMovements = await getStockMovements(1, 100)

      const movementPages = await Promise.all(
        Array.from(
          { length: Math.max(0, firstMovements.totalPages - 1) },
          (_, index) => getStockMovements(index + 2, 100),
        ),
      )

      const allMovements: InventoryStockMovement[] = [
        ...firstMovements.items,
        ...movementPages.flatMap((page) => page.items),
      ]

      const totalStockUnits = allProducts.reduce(
        (total, product) => total + product.quantityInStock,
        0,
      )

      const totalInventoryValue = allProducts.reduce(
        (total, product) =>
          total + product.unitPrice * product.quantityInStock,
        0,
      )

      setSummary({
        totalProducts: firstProducts.totalCount,
        totalStockUnits,
        totalInventoryValue,
        lowStockProducts: allProducts.filter(
          (product) =>
            product.quantityInStock > 0 &&
            product.quantityInStock <= product.minimumStockLevel,
        ).length,
        outOfStockProducts: allProducts.filter(
          (product) => product.quantityInStock === 0,
        ).length,
      })

      const categoryMap = new Map<number, CategoryInventoryReport>()

      allProducts.forEach((product) => {
        if (product.categoryId === null || product.categoryName === null) {
          return
        }

        const existing = categoryMap.get(product.categoryId) ?? {
          categoryId: product.categoryId,
          categoryName: product.categoryName,
          productCount: 0,
          totalStockUnits: 0,
          inventoryValue: 0,
        }

        existing.productCount += 1
        existing.totalStockUnits += product.quantityInStock
        existing.inventoryValue +=
          product.unitPrice * product.quantityInStock

        categoryMap.set(product.categoryId, existing)
      })

      setCategories(
        Array.from(categoryMap.values()).sort(
          (a, b) => b.inventoryValue - a.inventoryValue,
        ),
      )

      const stockIn = allMovements.filter(
        (movement) => movement.movementType === 1,
      )
      const stockOut = allMovements.filter(
        (movement) => movement.movementType === 2,
      )
      const adjustments = allMovements.filter(
        (movement) => movement.movementType === 3,
      )

      setMovements({
        fromUtc: null,
        toUtc: null,
        totalMovements: allMovements.length,
        stockInMovements: stockIn.length,
        stockOutMovements: stockOut.length,
        adjustmentMovements: adjustments.length,
        totalUnitsReceived: stockIn.reduce(
          (total, movement) => total + Math.max(0, movement.quantityChange),
          0,
        ),
        totalUnitsIssued: stockOut.reduce(
          (total, movement) => total + Math.abs(movement.quantityChange),
          0,
        ),
        netAdjustmentQuantity: adjustments.reduce(
          (total, movement) => total + movement.quantityChange,
          0,
        ),
        recentMovements: allMovements.slice(0, 8),
      })
    } catch (err) {
      console.error('Dashboard loading error:', err)
      setError('We could not load the dashboard data. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  const chartData = categories.map((category) => ({
    name: category.categoryName,
    products: category.productCount,
    stock: category.totalStockUnits,
  }))

  const recentMovements: StockMovement[] = movements?.recentMovements ?? []

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
        />
      )}
      <aside className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 flex-col bg-slate-950 text-white transition-transform duration-300 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:min-h-0 lg:w-64 lg:shrink-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
          <div className="rounded-xl bg-emerald-500 p-2.5">
            <Warehouse size={23} />
          </div>
          <div>
            <p className="font-bold">Inventory</p>
            <p className="text-xs text-slate-400">Management System</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
            className="ml-auto rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 py-5">
          <button
            type="button"
            onClick={() => selectSection('overview')}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${selectedSection === 'overview' ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
          >
            <LayoutDashboard size={18} />
            Overview
          </button>
          {session.roles.includes('Admin') && (
            <button
              type="button"
              onClick={() => selectSection('users')}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${selectedSection === 'users' ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            >
              <Users size={18} />
              User Management
            </button>
          )}
          <button
            type="button"
            onClick={() => selectSection('products')}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${selectedSection === 'products' ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
          >
            <Package size={18} />
            Inventory overview
          </button>
          <button type="button" onClick={() => selectSection('categories')} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${selectedSection === 'categories' ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
            <Tags size={18} /> Categories
          </button>
          <button type="button" onClick={() => selectSection('suppliers')} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${selectedSection === 'suppliers' ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
            <Truck size={18} /> Suppliers
          </button>
          {(session.roles.includes('Admin') || session.roles.includes('Manager')) && (
            <button
              type="button"
              onClick={() => selectSection('bulk-import')}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${selectedSection === 'bulk-import' ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            >
              <FileSpreadsheet size={18} />
              Bulk Import
            </button>
          )}
          <button
            type="button"
            onClick={() => selectSection('stock')}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${selectedSection === 'stock' ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
          >
            <Activity size={18} />
            Stock activity
          </button>
          <button
            type="button"
            onClick={() => selectSection('reports')}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${selectedSection === 'reports' ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
          >
            <ChartNoAxesCombined size={18} />
            Reports
          </button>
        </nav>

        <div className="hidden border-t border-white/10 p-5 lg:block">
          <p className="truncate text-sm font-semibold">{session.firstName} {session.lastName}</p>
          <p className="mt-1 truncate text-xs text-slate-400">{session.email}</p>
          <button
            onClick={onLogout}
            className="mt-5 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileMenuOpen}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            <Menu size={22} />
          </button>
          <div>
            <p className="text-sm text-slate-500">Management portal</p>
            <h1 className="text-xl font-bold text-slate-900">{selectedSection === 'users' ? 'User Management' : selectedSection === 'products' ? 'Inventory overview' : selectedSection === 'categories' ? 'Categories' : selectedSection === 'suppliers' ? 'Suppliers' : selectedSection === 'stock' ? 'Stock activity' : selectedSection === 'reports' ? 'Reports' : selectedSection === 'bulk-import' ? 'Excel Bulk Import' : 'Dashboard overview'}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => void loadDashboard()}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700 lg:hidden"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </header>

        {selectedSection === 'users' ? (
          <div className="p-5 sm:p-8">
            <UserManagement session={session} />
          </div>
        ) : selectedSection === 'products' ? (
          <Products session={session} />
        ) : selectedSection === 'categories' ? (
          <Categories roles={session.roles} />
        ) : selectedSection === 'suppliers' ? (
          <Suppliers roles={session.roles} />
        ) : selectedSection === 'stock' ? (
          <StockActivity />
        ) : selectedSection === 'reports' ? (
          <Reports />
        ) : selectedSection === 'bulk-import' ? (
          <BulkImport />
        ) : (
        <div className="space-y-7 p-5 sm:p-8">
          <section className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-emerald-700">Welcome back</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Hello, {session.firstName}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Here is what is happening with your inventory.
              </p>
            </div>
            <p className="text-xs text-slate-400">
              {new Date().toLocaleDateString('en-ZA', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </section>

          {error && (
            <div role="alert" className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <span>{error}</span>
              <button onClick={() => void loadDashboard()} className="font-semibold underline">
                Retry
              </button>
            </div>
          )}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total products"
              value={loading ? '—' : number(summary?.totalProducts ?? 0)}
              detail="Products registered in the system"
              icon={Boxes}
              tone="bg-blue-50 text-blue-700"
            />
            <StatCard
              title="Stock units"
              value={loading ? '—' : number(summary?.totalStockUnits ?? 0)}
              detail="Units currently available"
              icon={Package}
              tone="bg-emerald-50 text-emerald-700"
            />
            <StatCard
              title="Inventory value"
              value={loading ? '—' : currency(summary?.totalInventoryValue ?? 0)}
              detail="Current value of stock on hand"
              icon={CircleDollarSign}
              tone="bg-violet-50 text-violet-700"
            />
            <StatCard
              title="Low stock"
              value={loading ? '—' : number(summary?.lowStockProducts ?? 0)}
              detail={`${number(summary?.outOfStockProducts ?? 0)} products out of stock`}
              icon={AlertTriangle}
              tone="bg-amber-50 text-amber-700"
            />
          </section>

          <section className="grid gap-6 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900">Inventory by category</h3>
                  <p className="mt-1 text-sm text-slate-500">Stock units across your categories</p>
                </div>
                <ChartNoAxesCombined className="text-slate-400" size={20} />
              </div>

              <div className="mt-6 h-72">
                {loading ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">Loading chart...</div>
                ) : chartData.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <Boxes size={35} className="text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-600">No category data yet</p>
                    <p className="mt-1 text-xs text-slate-400">Category figures will appear here when inventory is added.</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="stock" name="Stock units" fill="#059669" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">Stock movement summary</h3>
              <p className="mt-1 text-sm text-slate-500">All recorded movements</p>

              <div className="mt-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700"><ArrowDownToLine size={19} /></div>
                    <div><p className="text-sm font-semibold text-slate-700">Stock received</p><p className="text-xs text-slate-400">Units received</p></div>
                  </div>
                  <p className="font-bold text-slate-900">{loading ? '—' : number(movements?.totalUnitsReceived ?? 0)}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-orange-50 p-2 text-orange-700"><ArrowUpFromLine size={19} /></div>
                    <div><p className="text-sm font-semibold text-slate-700">Stock issued</p><p className="text-xs text-slate-400">Units issued</p></div>
                  </div>
                  <p className="font-bold text-slate-900">{loading ? '—' : number(movements?.totalUnitsIssued ?? 0)}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-2 text-blue-700"><RefreshCw size={19} /></div>
                    <div><p className="text-sm font-semibold text-slate-700">Adjustments</p><p className="text-xs text-slate-400">Movement records</p></div>
                  </div>
                  <p className="font-bold text-slate-900">{loading ? '—' : number(movements?.adjustmentMovements ?? 0)}</p>
                </div>
                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">Total movement records</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">{loading ? '—' : number(movements?.totalMovements ?? 0)}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-3">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="font-bold text-slate-900">Recent stock movements</h3>
                  <p className="mt-1 text-sm text-slate-500">Latest inventory activity</p>
                </div>
                <Activity size={20} className="text-slate-400" />
              </div>

              {loading ? (
                <p className="p-8 text-center text-sm text-slate-400">Loading movements...</p>
              ) : recentMovements.length === 0 ? (
                <div className="flex flex-col items-center px-5 py-12 text-center">
                  <PackageX size={36} className="text-slate-300" />
                  <p className="mt-3 text-sm font-semibold text-slate-600">No stock movements yet</p>
                  <p className="mt-1 text-xs text-slate-400">New stock activity will appear here.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Product</th>
                        <th className="px-5 py-3 font-semibold">Type</th>
                        <th className="px-5 py-3 font-semibold">Quantity</th>
                        <th className="px-5 py-3 font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {recentMovements.map((movement) => (
                        <tr key={movement.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">{movement.productName}</p>
                            <p className="mt-1 text-xs text-slate-400">{movement.sku}</p>
                          </td>
                          <td className="px-5 py-4 text-slate-600">{movementLabel(movement.movementType)}</td>
                          <td className="px-5 py-4 font-semibold text-slate-700">{movement.quantityChange > 0 ? '+' : ''}{movement.quantityChange}</td>
                          <td className="px-5 py-4 text-xs text-slate-500">{dateTime(movement.createdAtUtc)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">Category breakdown</h3>
              <p className="mt-1 text-sm text-slate-500">Inventory value by category</p>
              <div className="mt-5 space-y-4">
                {loading ? (
                  <p className="text-sm text-slate-400">Loading categories...</p>
                ) : categories.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-400">No categories to display.</p>
                ) : categories.slice(0, 5).map((category) => (
                  <div key={category.categoryId}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate font-medium text-slate-700">{category.categoryName}</span>
                      <span className="shrink-0 text-xs font-semibold text-slate-600">{currency(category.inventoryValue)}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{
                          width: `${Math.max(0, Math.min(100, summary?.totalInventoryValue ? category.inventoryValue / summary.totalInventoryValue * 100 : 0))}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{number(category.productCount)} products · {number(category.totalStockUnits)} units</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <footer className="pb-3 text-center text-xs text-slate-400">
            Inventory Management System · Dashboard
          </footer>
        </div>
        )}
      </main>
    </div>
  )
}

export default Dashboard
