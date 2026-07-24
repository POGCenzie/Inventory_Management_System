import { useState } from 'react'
import { Edit3, MoreHorizontal, Search, ShieldCheck, UserPlus, UsersRound } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ManagedUser, UserCreateInput, UserUpdateInput } from '@stock-ledgerable/contracts'
import { PageHeader } from '../../components/ui/PageHeader'
import { Modal } from '../../components/ui/Modal'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { apiClient } from '../../lib/api-client'

export function UserManagementPage() {
  const queryClient = useQueryClient()
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ManagedUser>()
  const usersQuery = useQuery({ queryKey: ['users'], queryFn: () => apiClient<{ users: ManagedUser[] }>('/api/v1/users') })
  const users = (usersQuery.data?.users ?? []).filter(user => `${user.name} ${user.username} ${user.email}`.toLowerCase().includes(query.toLowerCase()))
  const createUser = useMutation({
    mutationFn: (input: UserCreateInput) => apiClient('/api/v1/users', { method: 'POST', body: JSON.stringify(input) }),
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ['users'] }); setModalOpen(false) },
  })
  const updateUser = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UserUpdateInput }) => apiClient(`/api/v1/users/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ['users'] }); setModalOpen(false); setEditing(undefined) },
  })

  const openCreate = () => { setEditing(undefined); setModalOpen(true) }
  const openEdit = (user: ManagedUser) => { setEditing(user); setModalOpen(true) }
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (editing) {
      updateUser.mutate({ id: editing.id, input: { name: String(data.get('name')), email: String(data.get('email')), role: String(data.get('role')) as 'Admin' | 'User', isActive: data.get('isActive') === 'on' } })
    } else {
      createUser.mutate({ name: String(data.get('name')), username: String(data.get('username')), email: String(data.get('email')), password: String(data.get('password')), role: String(data.get('role')) as 'Admin' | 'User' })
    }
  }

  return (
    <>
      <PageHeader eyebrow="ADMINISTRATION" title="User management" description="Create accounts, assign Admin or User access, and disable former users without deleting their movement history." actions={<button className="btn-primary" onClick={openCreate}><UserPlus size={16} /> Add user</button>} />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <UserStat icon={UsersRound} label="Total users" value={String(usersQuery.data?.users.length ?? 0)} />
        <UserStat icon={ShieldCheck} label="Administrators" value={String(usersQuery.data?.users.filter(user => user.role === 'Admin').length ?? 0)} />
        <UserStat icon={UsersRound} label="Active accounts" value={String(usersQuery.data?.users.filter(user => user.isActive).length ?? 0)} />
      </div>
      <section className="panel overflow-hidden">
        <div className="p-4"><label className="relative block max-w-sm"><Search size={15} className="absolute left-3 top-2.5 text-slate-400" /><input className="field pl-9" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name, username or email…" /></label></div>
        <div className="scrollbar-thin overflow-x-auto">
          <table className="w-full min-w-[850px]"><thead><tr className="border-y bg-slate-50 text-left text-[8px] font-bold uppercase tracking-wider text-slate-400"><th className="px-5 py-3">User</th><th>Username</th><th>Role</th><th>Status</th><th>Last login</th><th>Created</th><th /></tr></thead>
            <tbody>{users.map(user => <tr onDoubleClick={() => openEdit(user)} className="cursor-pointer border-b last:border-0 hover:bg-emerald-50/30" key={user.id}><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-[9px] font-bold text-brand">{user.name.split(' ').map(part => part[0]).join('').slice(0, 2)}</span><div><strong className="block text-[10px]">{user.name}</strong><small className="mt-1 block text-[8px] text-slate-400">{user.email}</small></div></div></td><td><code className="font-mono text-[9px]">{user.username}</code></td><td><StatusBadge>{user.role}</StatusBadge></td><td><span className={`inline-flex items-center gap-1.5 text-[9px] font-bold ${user.isActive ? 'text-emerald-700' : 'text-slate-400'}`}><i className="size-1.5 rounded-full bg-current" />{user.isActive ? 'Active' : 'Disabled'}</span></td><td className="text-[9px] text-slate-500">{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never'}</td><td className="text-[9px] text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</td><td><button className="icon-button" onClick={() => openEdit(user)} title="Edit user"><Edit3 size={15} /></button></td></tr>)}</tbody>
          </table>
          {usersQuery.isLoading && <div className="p-12 text-center text-[10px] text-slate-400">Loading users…</div>}
          {usersQuery.error && <div className="m-4 rounded-lg bg-rose-50 p-3 text-[10px] text-rose-700">{usersQuery.error.message}</div>}
        </div>
      </section>
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(undefined) }} title={editing ? 'Edit user' : 'Add user'} description={editing ? 'Change account access without affecting historical logs.' : 'Create a new person who can access this workspace.'} width="max-w-lg">
        <form className="p-6" onSubmit={submit}>
          <div className="space-y-4">
            <label><span className="field-label">Display name</span><input name="name" className="field" defaultValue={editing?.name} required /></label>
            {!editing && <label><span className="field-label">Username</span><input name="username" className="field font-mono" required /></label>}
            <label><span className="field-label">Email address</span><input name="email" type="email" className="field" defaultValue={editing?.email} required /></label>
            {!editing && <label><span className="field-label">Temporary password</span><input name="password" type="password" className="field" minLength={8} required /></label>}
            <label><span className="field-label">Role</span><select name="role" className="field" defaultValue={editing?.role ?? 'User'}><option>User</option><option>Admin</option></select></label>
            {editing && <label className="flex items-center gap-2 rounded-lg border p-3"><input name="isActive" type="checkbox" defaultChecked={editing.isActive} className="accent-brand" /><span><strong className="block text-[10px]">Active account</strong><small className="text-[8px] text-slate-400">Disabled users cannot sign in, but their logs remain.</small></span></label>}
          </div>
          {(createUser.error || updateUser.error) && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-[10px] text-rose-700">{(createUser.error ?? updateUser.error)?.message}</p>}
          <footer className="mt-6 flex justify-end gap-2 border-t pt-5"><button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button><button className="btn-primary" disabled={createUser.isPending || updateUser.isPending}>{editing ? 'Save user' : 'Create user'}</button></footer>
        </form>
      </Modal>
    </>
  )
}

function UserStat({ icon: Icon, label, value }: { icon: typeof UsersRound; label: string; value: string }) {
  return <section className="panel flex items-center gap-3 p-4"><span className="grid size-10 place-items-center rounded-lg bg-brand-soft text-brand"><Icon size={18} /></span><div><small className="text-[8px] font-bold uppercase tracking-wider text-slate-400">{label}</small><strong className="mt-1 block text-xl">{value}</strong></div></section>
}
