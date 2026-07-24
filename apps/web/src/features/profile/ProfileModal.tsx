import { useEffect, useState } from 'react'
import { Check, Save, ShieldCheck } from 'lucide-react'
import type { AuthUser, ProfileUpdateInput } from '@stock-ledgerable/contracts'
import { useMutation } from '@tanstack/react-query'
import { Modal } from '../../components/ui/Modal'
import { useUiStore } from '../../store/ui-store'
import { useAuthStore } from '../../store/auth-store'
import { apiClient } from '../../lib/api-client'

export function ProfileModal() {
  const { profileOpen, setProfileOpen } = useUiStore()
  const { user, updateProfile } = useAuthStore()
  const [saved, setSaved] = useState(false)
  const mutation = useMutation({
    mutationFn: (input: ProfileUpdateInput) => apiClient<{ user: AuthUser }>('/api/v1/profile', { method: 'PATCH', body: JSON.stringify(input) }),
    onSuccess: result => { updateProfile(result.user); setSaved(true); window.setTimeout(() => setSaved(false), 1800) },
  })
  useEffect(() => setSaved(false), [profileOpen])
  if (!user) return null

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    mutation.mutate({ name: String(form.get('name')), email: String(form.get('email')) })
  }

  return (
    <Modal open={profileOpen} onClose={() => setProfileOpen(false)} title="My profile" description="Update your personal details for this account." width="max-w-lg">
      <form className="p-6" onSubmit={submit}>
        <div className="mb-6 flex items-center gap-4 rounded-xl bg-brand-dark p-4 text-white"><span className="grid size-12 place-items-center rounded-xl bg-white/10 text-sm font-bold text-brand-bright">{user.name.split(' ').map(part => part[0]).join('').slice(0, 2)}</span><div><strong className="block text-sm">{user.name}</strong><span className="mt-1 flex items-center gap-1.5 text-[9px] text-slate-400"><ShieldCheck size={12} className="text-brand-bright" /> {user.role} account</span></div></div>
        <div className="space-y-4">
          <label><span className="field-label">Display name</span><input name="name" className="field" defaultValue={user.name} required /></label>
          <label><span className="field-label">Email address</span><input name="email" className="field" type="email" defaultValue={user.email} required /></label>
          <label><span className="field-label">Username</span><input className="field font-mono" value={user.username} disabled /></label>
          <label><span className="field-label">Role</span><input className="field" value={user.role} disabled /></label>
        </div>
        {mutation.error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-[10px] text-rose-700">{mutation.error.message}</p>}
        <footer className="mt-6 flex items-center justify-end gap-2 border-t pt-5"><button type="button" className="btn-secondary" onClick={() => setProfileOpen(false)}>Close</button><button className="btn-primary" disabled={mutation.isPending}>{saved ? <><Check size={15} /> Saved</> : <><Save size={15} /> Save profile</>}</button></footer>
      </form>
    </Modal>
  )
}
