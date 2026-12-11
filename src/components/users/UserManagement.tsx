import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  AlertCircle,
  Check,
  LoaderCircle,
  Plus,
  RefreshCw,
  Search,
  Shield,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import type { AuthSession } from '../../types/auth'
import type { CreateUserRequest, UserRecord } from '../../types/users'
import {
  createUser,
  getUsers,
  updateUserRole,
  updateUserStatus,
} from '../../services/userService'

interface UserManagementProps {
  session: AuthSession
}

const emptyForm: CreateUserRequest = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'Staff',
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data

    if (typeof data === 'string') return data

    const message =
      typeof data?.message === 'string' ? data.message : ''

    const details: string[] = Array.isArray(data?.errors)
      ? data.errors.filter((item: unknown): item is string => typeof item === 'string')
      : data?.errors && typeof data.errors === 'object'
        ? Object.values(data.errors)
            .flatMap((value) => Array.isArray(value) ? value : [value])
            .filter((value): value is string => typeof value === 'string')
        : []

    if (message && details.length > 0) {
      return `${message} ${details.join(' ')}`
    }

    if (message) return message
    if (details.length > 0) return details.join(' ')
    if (error.message) return error.message
  }

  return 'The request could not be completed. Please try again.'
}

function UserManagement({ session }: UserManagementProps) {
  const [users, setUsers] = useState<UserRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState<CreateUserRequest>(emptyForm)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await getUsers()
      setUsers(result)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadUsers()
  }, [loadUsers])

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return users

    return users.filter((user) =>
      `${user.firstName} ${user.lastName} ${user.email} ${user.roles.join(' ')}`
        .toLowerCase()
        .includes(term),
    )
  }, [users, search])

  const activeCount = users.filter((user) => user.isActive).length
  const adminCount = users.filter((user) => user.roles.includes('Admin')).length

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await createUser({
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
      })

      setForm(emptyForm)
      setShowCreate(false)
      setSuccess('The account was created successfully.')
      await loadUsers()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleRoleChange = async (user: UserRecord, role: string) => {
    setError('')
    setSuccess('')

    try {
      await updateUserRole(user.id, role)
      setSuccess(`The role for ${user.firstName} ${user.lastName} was updated.`)
      await loadUsers()
    } catch (err) {
      setError(getErrorMessage(err))
      await loadUsers()
    }
  }

  const handleStatusChange = async (user: UserRecord) => {
    setError('')
    setSuccess('')

    try {
      await updateUserStatus(user.id, !user.isActive)
      setSuccess(`${user.firstName} ${user.lastName}'s account was ${user.isActive ? 'deactivated' : 'activated'}.`)
      await loadUsers()
    } catch (err) {
      setError(getErrorMessage(err))
      await loadUsers()
    }
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10'

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-700">
            <Users size={19} />
            <p className="text-sm font-semibold">Administration</p>
          </div>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">User Management</h2>
          <p className="mt-1 text-sm text-slate-500">
            Create accounts and manage user roles and access.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadUsers()}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setError('')
              setSuccess('')
              setShowCreate(!showCreate)
            }}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            {showCreate ? <X size={17} /> : <Plus size={17} />}
            {showCreate ? 'Close' : 'Add user'}
          </button>
        </div>
      </section>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div role="status" className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <Check size={18} />
          {success}
        </div>
      )}

      {showCreate && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h3 className="font-bold text-slate-900">Create user account</h3>
            <p className="mt-1 text-sm text-slate-500">
              The new user will be able to sign in with these details.
            </p>
          </div>

          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="new-first-name" className="mb-1.5 block text-sm font-medium text-slate-700">First name</label>
              <input id="new-first-name" required maxLength={100} className={inputClass} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div>
              <label htmlFor="new-last-name" className="mb-1.5 block text-sm font-medium text-slate-700">Last name</label>
              <input id="new-last-name" required maxLength={100} className={inputClass} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
            <div>
              <label htmlFor="new-email" className="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
              <input id="new-email" type="email" required maxLength={256} className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label htmlFor="new-password" className="mb-1.5 block text-sm font-medium text-slate-700">Temporary password</label>
              <input id="new-password" type="password" required minLength={8} pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}" title="Use at least 8 characters, including an uppercase letter, a lowercase letter, a number and a special character." autoComplete="new-password" className={inputClass} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <p className="mt-1 text-xs text-slate-400">At least 8 characters, including uppercase, lowercase, a number and a special character.</p>
            </div>
            <div>
              <label htmlFor="new-role" className="mb-1.5 block text-sm font-medium text-slate-700">Account role</label>
              <select id="new-role" className={inputClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="Staff">Staff</option>
                <option value="Manager">Manager</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div className="flex items-end justify-end">
              <button type="submit" disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 sm:w-auto">
                {saving && <LoaderCircle size={17} className="animate-spin" />}
                {saving ? 'Creating account...' : 'Create account'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total users</p>
            <UserRound className="text-blue-600" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{users.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Active accounts</p>
            <Check className="text-emerald-600" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Administrators</p>
            <Shield className="text-violet-600" size={20} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{adminCount}</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h3 className="font-bold text-slate-900">System users</h3>
            <p className="mt-1 text-sm text-slate-500">{filteredUsers.length} account(s) shown</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              aria-label="Search users"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-400">
            <LoaderCircle size={18} className="animate-spin" />
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center">
            <Users size={35} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-600">No users found</p>
            <p className="mt-1 text-xs text-slate-400">Try another search or create a user account.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 text-right font-semibold">Account access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const isSelf = user.id === session.userId

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">{user.firstName} {user.lastName}</p>
                        <p className="mt-1 text-xs text-slate-500">{user.email}</p>
                        {isSelf && <span className="mt-1 inline-block text-xs font-medium text-emerald-700">Your account</span>}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          aria-label={`Role for ${user.firstName} ${user.lastName}`}
                          value={user.roles[0] ?? 'Staff'}
                          disabled={isSelf}
                          onChange={(e) => void handleRoleChange(user, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                        >
                          <option value="Staff">Staff</option>
                          <option value="Manager">Manager</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${user.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {new Date(user.createdAtUtc).toLocaleDateString('en-ZA', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => void handleStatusChange(user)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${user.isActive ? 'border border-red-200 text-red-700 hover:bg-red-50' : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'}`}
                        >
                          {user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default UserManagement
