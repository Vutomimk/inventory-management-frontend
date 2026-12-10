import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { AlertCircle, CheckCircle2, Edit, LoaderCircle, Plus, RefreshCw, Tags, X } from 'lucide-react'
import type { Category, CategoryRequest } from '../../types/categories'
import { createCategory, deactivateCategory, getCategories, updateCategory } from '../../services/categoryService'

const emptyForm: CategoryRequest = { name: '', description: '' }
const inputClass = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500'

function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data
    if (typeof data?.message === 'string') return data.message
    if (data?.errors && typeof data.errors === 'object') return Object.values(data.errors).flat().join(' ')
    if (typeof data === 'string') return data
  }
  return 'The request could not be completed. Please try again.'
}

export default function Categories({ roles }: { roles: string[] }) {
  const canManage = roles.includes('Admin') || roles.includes('Manager')
  const [items, setItems] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [form, setForm] = useState<CategoryRequest>(emptyForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try { setItems(await getCategories()) }
    catch (err) { setError(errorMessage(err)) }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void load() }, [load])

  const openCreate = () => {
    setEditing(null); setForm(emptyForm); setError(''); setSuccess(''); setShowForm(true)
  }
  const openEdit = (item: Category) => {
    setEditing(item); setForm({ name: item.name, description: item.description ?? '' })
    setError(''); setSuccess(''); setShowForm(true)
  }
  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setSaving(true); setError(''); setSuccess('')
    const data = { name: form.name.trim(), description: form.description?.trim() || null }
    try {
      if (editing) { await updateCategory(editing.id, data); setSuccess('Category updated successfully.') }
      else { await createCategory(data); setSuccess('Category created successfully.') }
      setShowForm(false); setEditing(null); setForm(emptyForm); await load()
    } catch (err) { setError(errorMessage(err)) }
    finally { setSaving(false) }
  }
  const deactivate = async (item: Category) => {
    if (!window.confirm('Deactivate "' + item.name + '"? Existing products will be preserved.')) return
    setError(''); setSuccess('')
    try { await deactivateCategory(item.id); setSuccess('Category deactivated successfully.'); await load() }
    catch (err) { setError(errorMessage(err)) }
  }

  return <div className="space-y-6 p-5 sm:p-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-xl font-bold text-slate-900">Categories</h2><p className="mt-1 text-sm text-slate-500">Organise products into groups for stock control and reporting.</p></div>
      <div className="flex gap-2">
        <button type="button" onClick={() => void load()} disabled={loading} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600"><RefreshCw size={16}/>Refresh</button>
        {canManage && <button type="button" onClick={openCreate} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white"><Plus size={17}/>Add category</button>}
      </div>
    </div>
    {error && <div role="alert" className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={18}/>{error}</div>}
    {success && <div className="flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"><CheckCircle2 size={18}/>{success}</div>}
    {showForm && <form onSubmit={save} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex justify-between"><h3 className="font-bold">{editing ? 'Edit category' : 'Add new category'}</h3><button type="button" onClick={() => setShowForm(false)} aria-label="Close"><X size={19}/></button></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Category name *<input required minLength={2} maxLength={100} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass + ' mt-1.5'} placeholder="e.g. Stationery"/></label>
        <label className="text-sm font-medium">Description<textarea maxLength={500} rows={2} value={form.description ?? ''} onChange={e => setForm({ ...form, description: e.target.value })} className={inputClass + ' mt-1.5'} placeholder="Describe this category"/></label>
      </div>
      <div className="flex justify-end gap-2"><button type="button" onClick={() => setShowForm(false)} className="rounded-xl border px-4 py-2 text-sm">Cancel</button><button disabled={saving} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Saving...' : editing ? 'Save changes' : 'Create category'}</button></div>
    </form>}
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex justify-between border-b px-5 py-4"><div className="flex items-center gap-2"><Tags size={18} className="text-emerald-600"/><h3 className="font-bold">Category list</h3></div><span className="text-xs text-slate-500">{items.length} categories</span></div>
      {loading ? <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500"><LoaderCircle className="animate-spin"/>Loading categories...</div> : items.length === 0 ? <div className="p-12 text-center"><p className="font-semibold text-slate-700">No categories yet</p><p className="mt-1 text-sm text-slate-500">Add categories such as Stationery, Electronics, Furniture or Cleaning Supplies.</p>{canManage && <button onClick={openCreate} className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">Create your first category</button>}</div> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Category</th><th className="px-5 py-3">Description</th><th className="px-5 py-3">Products</th><th className="px-5 py-3">Status</th>{canManage && <th className="px-5 py-3 text-right">Actions</th>}</tr></thead><tbody className="divide-y">{items.map(item => <tr key={item.id}><td className="px-5 py-4 font-semibold">{item.name}</td><td className="px-5 py-4 text-slate-500">{item.description || '—'}</td><td className="px-5 py-4">{item.productCount}</td><td className="px-5 py-4"><span className={item.isActive ? 'rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700' : 'rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500'}>{item.isActive ? 'Active' : 'Inactive'}</span></td>{canManage && <td className="px-5 py-4"><div className="flex justify-end gap-2"><button type="button" onClick={() => openEdit(item)} disabled={!item.isActive} title="Edit category" className="rounded-lg border p-2 disabled:opacity-40"><Edit size={16}/></button>{item.isActive && <button type="button" onClick={() => void deactivate(item)} className="rounded-lg border px-3 py-2 text-xs font-semibold text-red-600">Deactivate</button>}</div></td>}</tr>)}</tbody></table></div>}
    </div>
  </div>
}
