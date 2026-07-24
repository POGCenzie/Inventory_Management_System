import { useState } from 'react'
import { Boxes, Eye, EyeOff, Layers3, LockKeyhole, ShieldCheck } from 'lucide-react'
import { apiClient } from '../../lib/api-client'
import { useAuthStore } from '../../store/auth-store'
import type { AuthUser } from '@stock-ledgerable/contracts'
import { ThemeToggle } from '../../components/ui/ThemeToggle'

interface LoginResponse { token: string; user: AuthUser }

export function LoginPage() {
  const setSession = useAuthStore(state => state.setSession)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    const data = new FormData(event.currentTarget)
    try {
      const result = await apiClient<LoginResponse>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: data.get('username'), password: data.get('password') }),
      })
      setSession(result.user, result.token)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to sign in')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-canvas lg:grid-cols-[1.05fr_.95fr]">
      <ThemeToggle className="fixed right-5 top-5 z-20 border bg-white shadow-sm" />
      <section className="relative hidden overflow-hidden bg-brand-dark p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 opacity-[.13]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.14) 1px, transparent 1px)', backgroundSize: '48px 48px', maskImage: 'linear-gradient(90deg, black, transparent)' }} />
        <div className="relative z-10 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-emerald-800 bg-emerald-950 text-brand-bright"><Layers3 size={21} /></span><div><strong className="block">Stock-Ledgerable</strong><small className="text-[9px] uppercase tracking-[.16em] text-slate-500">Inventory system</small></div></div>
        <div className="relative z-10 max-w-xl"><span className="eyebrow !text-brand-bright">BUILDING-BASED INVENTORY</span><h1 className="mt-4 text-5xl font-bold leading-[1.02] tracking-[-.055em]">Every item.<br />Every batch.<br /><span className="font-medium text-brand-bright">Every movement.</span></h1><p className="mt-6 max-w-lg text-xs leading-6 text-slate-400">Track stock by room, preserve batch quantities, and keep an accountable history of every receipt, use, sale and move.</p></div>
        <div className="relative z-10 flex gap-7 text-[9px] text-slate-500"><span className="flex items-center gap-2"><ShieldCheck size={14} className="text-brand-bright" /> Role-based access</span><span className="flex items-center gap-2"><Boxes size={14} className="text-brand-bright" /> Batch-aware ledger</span></div>
      </section>
      <section className="flex items-center justify-center p-5">
        <form className="w-full max-w-sm" onSubmit={submit}>
          <div className="mb-8 lg:hidden"><span className="grid size-10 place-items-center rounded-xl bg-brand-dark text-brand-bright"><Layers3 size={21} /></span></div>
          <span className="eyebrow">SECURE ACCESS</span><h2 className="mt-2 text-3xl font-bold tracking-[-.04em]">Welcome back.</h2><p className="mt-2 text-xs text-slate-500">Sign in to your inventory workspace.</p>
          <div className="mt-8 space-y-4">
            <label><span className="field-label">Username</span><input name="username" className="field" defaultValue="admin" autoComplete="username" required /></label>
            <label><span className="field-label">Password</span><span className="relative block"><input name="password" className="field pr-10" type={showPassword ? 'text' : 'password'} defaultValue="admin123" autoComplete="current-password" required /><button type="button" className="absolute right-1 top-0.5 grid size-9 place-items-center text-slate-400" onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button></span></label>
          </div>
          {error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-[10px] text-rose-700">{error}</p>}
          <button className="btn-primary mt-6 w-full" disabled={loading}><LockKeyhole size={15} /> {loading ? 'Signing in…' : 'Sign in'}</button>
          <div className="mt-6 rounded-xl border bg-white p-4 text-[9px] leading-5 text-slate-500"><strong className="block text-ink">Initial local accounts</strong>Admin: <code>admin / admin123</code><br />User: <code>user / user123</code></div>
        </form>
      </section>
    </main>
  )
}
