import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { AlertCircle, CheckCircle2, LoaderCircle, Plus, RefreshCw, Truck, X } from 'lucide-react'
import type { Supplier, SupplierRequest } from '../../types/suppliers'
import { createSupplier, deactivateSupplier, getSuppliers } from '../../services/supplierService'

const emptyForm: SupplierRequest = { companyName: '', contactName: '', email: '', phone: '', address: '' }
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

export default function Suppliers({ roles }: { roles: string[] }) {
  const canManage = roles.includes('Admin') || roles.includes('Manager')
  const [items, setItems] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<SupplierRequest>(emptyForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setItems(await getSuppliers()) } catch (err) { setError(errorMessage(err)) } finally { setLoading(false) }
  }, [])
  useEffect(() => { void load() }, [load])

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setSaving(true); setError(''); setSuccess('')
    const data: SupplierRequest = {
      companyName: form.companyName.trim(), contactName: form.contactName?.trim() || null,
      email: form.email?.trim() || null, phone: form.phone?.trim() || null, address: form.address?.trim() || null,
    }
    try { await createSupplier(data); setShowForm(false); setForm(emptyForm); setSuccess('Supplier registered successfully.'); await load() }
    catch (err) { setError(errorMessage(err)) } finally { setSaving(false) }
  }
  const deactivate = async (item: Supplier) => {
    if (!window.confirm('Deactivate "' + item.companyName + '"? Existing product records will be preserved.')) return
    setError(''); setSuccess('')
    try { await deactivateSupplier(item.id); setSuccess('Supplier deactivated successfully.'); await load() }
    catch (err) { setError(errorMessage(err)) }
  }

  return <div className="space-y-6 p-5 sm:p-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold text-slate-900">Suppliers</h2><p className="mt-1 text-sm text-slate-500">Maintain supplier contacts and link suppliers to products.</p></div><div className="flex gap-2"><button type="button" onClick={() => void load()} disabled={loading} className="flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold"><RefreshCw size={16}/>Refresh</button>{canManage && <button type="button" onClick={() => { setForm(emptyForm); setError(''); setSuccess(''); setShowForm(true) }} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white"><Plus size={17}/>Add supplier</button>}</div></div>
    {error && <div role="alert" className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={18}/>{error}</div>}
    {success && <div className="flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"><CheckCircle2 size={18}/>{success}</div>}
    {showForm && <form onSubmit={save} className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm"><div className="flex justify-between"><h3 className="font-bold">Register a supplier</h3><button type="button" onClick={() => setShowForm(false)} aria-label="Close"><X size={19}/></button></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <label className="text-sm font-medium">Company name *<input required minLength={2} maxLength={150} value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} className={inputClass + ' mt-1.5'} placeholder="ABC Office Supplies"/></label>
      <label className="text-sm font-medium">Contact person<input maxLength={150} value={form.contactName ?? ''} onChange={e => setForm({ ...form, contactName: e.target.value })} className={inputClass + ' mt-1.5'}/></label>
      <label className="text-sm font-medium">Email address<input type="email" maxLength={254} value={form.email ?? ''} onChange={e => setForm({ ...form, email: e.target.value })} className={inputClass + ' mt-1.5'} placeholder="orders@supplier.co.za"/></label>
      <label className="text-sm font-medium">Telephone<input type="tel" maxLength={30} value={form.phone ?? ''} onChange={e => setForm({ ...form, phone: e.target.value })} className={inputClass + ' mt-1.5'} placeholder="012 345 6789"/></label>
      <label className="text-sm font-medium sm:col-span-2">Business address<input maxLength={500} value={form.address ?? ''} onChange={e => setForm({ ...form, address: e.target.value })} className={inputClass + ' mt-1.5'} placeholder="Street, suburb, city and postal code"/></label>
    </div><div className="flex justify-end gap-2"><button type="button" onClick={() => setShowForm(false)} className="rounded-xl border px-4 py-2 text-sm">Cancel</button><button disabled={saving} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Saving...' : 'Save supplier'}</button></div></form>}
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex justify-between border-b px-5 py-4"><div className="flex items-center gap-2"><Truck size={18} className="text-emerald-600"/><h3 className="font-bold">Supplier directory</h3></div><span className="text-xs text-slate-500">{items.length} suppliers</span></div>
      {loading ? <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500"><LoaderCircle className="animate-spin"/>Loading suppliers...</div> : items.length === 0 ? <div className="p-12 text-center"><p className="font-semibold text-slate-700">No suppliers registered</p><p className="mt-1 text-sm text-slate-500">Add businesses you purchase stock from. Their details will appear in the product form.</p>{canManage && <button type="button" onClick={() => setShowForm(true)} className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">Register your first supplier</button>}</div> : <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Company</th><th className="px-5 py-3">Contact</th><th className="px-5 py-3">Email / Phone</th><th className="px-5 py-3">Address</th><th className="px-5 py-3">Products</th><th className="px-5 py-3">Status</th>{canManage && <th className="px-5 py-3 text-right">Action</th>}</tr></thead><tbody className="divide-y">{items.map(item => <tr key={item.id}><td className="px-5 py-4 font-semibold">{item.companyName}</td><td className="px-5 py-4">{item.contactName || '—'}</td><td className="px-5 py-4"><div>{item.email || '—'}</div><div className="text-xs text-slate-400">{item.phone || '—'}</div></td><td className="max-w-xs px-5 py-4 text-slate-500">{item.address || '—'}</td><td className="px-5 py-4">{item.productCount}</td><td className="px-5 py-4"><span className={item.isActive ? 'rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700' : 'rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500'}>{item.isActive ? 'Active' : 'Inactive'}</span></td>{canManage && <td className="px-5 py-4 text-right">{item.isActive && <button type="button" onClick={() => void deactivate(item)} className="rounded-lg border px-3 py-2 text-xs font-semibold text-red-600">Deactivate</button>}</td>}</tr>)}</tbody></table></div>}
    </div>
  </div>
}
