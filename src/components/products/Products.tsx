import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import {
  AlertCircle, Download, Edit, LoaderCircle, Package,
  Plus, RefreshCw, Search, Trash2, X,
} from 'lucide-react'
import type { AuthSession } from '../../types/auth'
import type { Product, ProductFilters, ProductRequest, PagedResult } from '../../types/products'
import type { Category } from '../../types/categories'
import type { Supplier } from '../../types/suppliers'
import { getProducts, createProduct, updateProduct, deleteProduct, exportProductsCsv } from '../../services/productService'
import { getCategories } from '../../services/categoryService'
import { getSuppliers } from '../../services/supplierService'

interface Props {
  session: AuthSession
}

const emptyForm: ProductRequest = {
  name: '',
  sku: '',
  description: '',
  unitPrice: 0,
  minimumStockLevel: 5,
  categoryId: null,
  supplierId: null,
}

const money = (value: number) => new Intl.NumberFormat('en-ZA', {
  style: 'currency',
  currency: 'ZAR',
}).format(value)

function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data
    if (typeof data?.message === 'string') return data.message
    if (typeof data === 'string') return data
    if (data?.errors && typeof data.errors === 'object') {
      return Object.values(data.errors).flat().join(' ')
    }
  }
  return 'The request could not be completed. Please try again.'
}

export default function Products({ session }: Props) {
  const isAdmin = session.roles.includes('Admin')
  const canManage = isAdmin || session.roles.includes('Manager')

  const [result, setResult] = useState<PagedResult<Product> | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [page, setPage] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState<ProductRequest>(emptyForm)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const filters: ProductFilters = {
        search: search || undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        inStockOnly: inStockOnly || undefined,
        page,
        pageSize: 10,
        sortBy: 'name',
      }
      setResult(await getProducts(filters))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [search, categoryId, inStockOnly, page])

  const loadLookups = useCallback(async () => {
    try {
      const [categoryData, supplierData] = await Promise.all([
        getCategories(),
        getSuppliers(),
      ])
      setCategories(categoryData.filter((item) => item.isActive))
      setSuppliers(supplierData.filter((item) => item.isActive))
    } catch (err) {
      setError(errorMessage(err))
    }
  }, [])

  useEffect(() => {
    void loadProducts()
  }, [loadProducts])

  useEffect(() => {
    void loadLookups()
  }, [loadLookups])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const openEdit = (product: Product) => {
    setEditing(product)
    setForm({
      name: product.name,
      sku: product.sku,
      description: product.description ?? '',
      unitPrice: product.unitPrice,
      minimumStockLevel: product.minimumStockLevel,
      categoryId: product.categoryId,
      supplierId: product.supplierId,
    })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    const data: ProductRequest = {
      ...form,
      name: form.name.trim(),
      sku: form.sku.trim(),
      description: form.description?.trim() || null,
      unitPrice: Number(form.unitPrice),
      minimumStockLevel: Number(form.minimumStockLevel),
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      supplierId: form.supplierId ? Number(form.supplierId) : null,
    }

    try {
      if (editing) {
        await updateProduct(editing.id, data)
        setSuccess('Product updated successfully.')
      } else {
        await createProduct(data)
        setSuccess('Product created successfully.')
      }
      setShowForm(false)
      setEditing(null)
      setForm(emptyForm)
      await loadProducts()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Delete "${product.name}"? This action cannot be undone.`)) return
    setError('')
    setSuccess('')
    try {
      await deleteProduct(product.id)
      setSuccess('Product deleted successfully.')
      if (result && result.items.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        await loadProducts()
      }
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const handleExport = async () => {
    setError('')
    try {
      const blob = await exportProductsCsv({
        search: search || undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        inStockOnly: inStockOnly || undefined,
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'inventory-products.csv'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10'

  return (
    <div className="space-y-7 p-5 sm:p-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-700">
            <Package size={19} />
            <p className="text-sm font-semibold">Inventory</p>
          </div>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">Products</h2>
          <p className="mt-1 text-sm text-slate-500">Manage products, pricing and stock levels.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void loadProducts()} disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button type="button" onClick={() => void handleExport()}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            <Download size={16} /> Export CSV
          </button>
          {canManage && (
            <button type="button" onClick={openCreate}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
              <Plus size={17} /> Add product
            </button>
          )}
        </div>
      </section>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="shrink-0" /> <span>{error}</span>
        </div>
      )}
      {success && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          {success}
        </div>
      )}

      {showForm && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">{editing ? 'Edit product' : 'Add new product'}</h3>
              <p className="mt-1 text-sm text-slate-500">Enter the product information below.</p>
            </div>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={19} /></button>
          </div>
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Product name *</label>
              <input required minLength={2} maxLength={150} className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">SKU *</label>
              <input required minLength={2} maxLength={50} className={inputClass} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Unit price (R) *</label>
              <input required type="number" min="0.01" step="0.01" className={inputClass} value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: Number(e.target.value) })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Minimum stock level</label>
              <input required type="number" min="0" step="1" className={inputClass} value={form.minimumStockLevel} onChange={(e) => setForm({ ...form, minimumStockLevel: Number(e.target.value) })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
              <select className={inputClass} value={form.categoryId ?? ''} onChange={(e) => setForm({ ...form, categoryId: e.target.value ? Number(e.target.value) : null })}>
                <option value="">No category</option>
                {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Supplier</label>
              <select className={inputClass} value={form.supplierId ?? ''} onChange={(e) => setForm({ ...form, supplierId: e.target.value ? Number(e.target.value) : null })}>
                <option value="">No supplier</option>
                {suppliers.map((item) => <option key={item.id} value={item.id}>{item.companyName}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
              <textarea maxLength={500} rows={3} className={inputClass} value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-3">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                {saving && <LoaderCircle size={17} className="animate-spin" />}
                {saving ? 'Saving...' : editing ? 'Save changes' : 'Create product'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_auto_auto]">
          <form className="relative" onSubmit={(e) => { e.preventDefault(); setSearch(searchInput.trim()); setPage(1) }}>
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input aria-label="Search products" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search by product name or SKU..." className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-emerald-500" />
          </form>
          <select aria-label="Filter by category" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1) }} className={inputClass}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm text-slate-600">
            <input type="checkbox" checked={inStockOnly} onChange={(e) => { setInStockOnly(e.target.checked); setPage(1) }} className="accent-emerald-600" />
            In stock only
          </label>
          <button type="button" onClick={() => { setSearchInput(''); setSearch(''); setCategoryId(''); setInStockOnly(false); setPage(1) }}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Clear</button>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-5">
          <div>
            <h3 className="font-bold text-slate-900">Product inventory</h3>
            <p className="mt-1 text-sm text-slate-500">{result?.totalCount ?? 0} product(s) found</p>
          </div>
          <span className="text-xs text-slate-400">Page {result?.page ?? page} of {result?.totalPages ?? 1}</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-400"><LoaderCircle size={18} className="animate-spin" /> Loading products...</div>
        ) : !result || result.items.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-600">No products found</p>
            <p className="mt-1 text-xs text-slate-400">Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Product</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Price</th>
                  <th className="px-5 py-3 font-semibold">Quantity</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.items.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{product.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{product.sku}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{product.categoryName ?? '—'}</td>
                    <td className="px-5 py-4 font-medium text-slate-700">{money(product.unitPrice)}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{product.quantityInStock}</p>
                      <p className="mt-1 text-xs text-slate-400">Minimum: {product.minimumStockLevel}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${product.isOutOfStock ? 'bg-red-50 text-red-700' : product.isLowStock ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        {product.isOutOfStock ? 'Out of stock' : product.isLowStock ? 'Low stock' : 'In stock'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {canManage && <button type="button" title="Edit product" onClick={() => openEdit(product)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"><Edit size={15} /></button>}
                        {isAdmin && <button type="button" title="Delete product" onClick={() => void handleDelete(product)} className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"><Trash2 size={15} /></button>}
                        {!canManage && !isAdmin && <span className="text-xs text-slate-400">View only</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-100 p-4">
          <p className="text-xs text-slate-500">Showing {result?.items.length ?? 0} of {result?.totalCount ?? 0} products</p>
          <div className="flex gap-2">
            <button type="button" disabled={!result?.hasPreviousPage || loading} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:opacity-40">Previous</button>
            <button type="button" disabled={!result?.hasNextPage || loading} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:opacity-40">Next</button>
          </div>
        </div>
      </section>
    </div>
  )
}

