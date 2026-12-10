import { useState } from 'react'
import axios from 'axios'
import {
  ArrowRight,
  Boxes,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Package2,
  ShieldCheck,
} from 'lucide-react'
import { login, logout } from './services/authService'
import { getSession } from './utils/authStorage'
import type { AuthSession } from './types/auth'
import Dashboard from './components/dashboard/Dashboard'

function App() {
  const [session, setSession] = useState<AuthSession | null>(getSession)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await login({ email, password })
      setSession(result)
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
          'Unable to sign in. Please check your details and try again.',
        )
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    setSession(null)
    setPassword('')
  }

  if (session) {
    return <Dashboard session={session} onLogout={handleLogout} />
  }
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-slate-950 px-12 py-14 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="rounded-xl bg-emerald-500 p-2.5">
            <Package2 size={25} />
          </div>
          <div>
            <p className="text-lg font-bold">Inventory Management</p>
            <p className="text-xs text-slate-400">Business operations platform</p>
          </div>
        </div>

        <div className="relative max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Smarter inventory control
          </div>
          <h2 className="text-5xl font-bold leading-tight xl:text-6xl">
            Take control of your
            <span className="text-emerald-400"> inventory.</span>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-8 text-slate-400">
            Manage products, monitor stock levels and keep your business
            operations organised from one central platform.
          </p>

          <div className="mt-12 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-5">
              <Boxes className="mb-4 text-emerald-400" size={25} />
              <p className="font-semibold">Stock visibility</p>
              <p className="mt-1 text-sm text-slate-400">Keep track of inventory.</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-5">
              <ShieldCheck className="mb-4 text-emerald-400" size={25} />
              <p className="font-semibold">Secure access</p>
              <p className="mt-1 text-sm text-slate-400">Protected user accounts.</p>
            </div>
          </div>
        </div>

        <p className="relative text-sm text-slate-500">
          Inventory Management System Â· Secure business access
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-emerald-600 p-2.5 text-white">
              <Package2 size={24} />
            </div>
            <span className="font-bold text-slate-900">Inventory Management</span>
          </div>

          <div className="mb-9">
            <div className="mb-5 inline-flex rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <LockKeyhole size={25} />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-2 text-slate-500">
              Sign in to access your inventory dashboard.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-semibold text-slate-700">
                  Password
                </label>
              </div>
              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign in'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck size={15} />
            Your connection is protected by secure authentication.
          </div>
        </div>
      </section>
    </main>
  )
}

export default App

