import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  UserCircleIcon,
  PencilSquareIcon,
  CheckCircleIcon,
  MapPinIcon,
  PlusIcon,
  TrashIcon,
} from '@heroicons/react/24/outline'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function ProfilePage() {
  const { user, token, login } = useAuth()

  const [editing, setEditing]     = useState(false)
  const [saving,  setSaving]      = useState(false)
  const [saved,   setSaved]       = useState(false)
  const [form,    setForm]        = useState({
    name:  user?.name  || '',
    phone: user?.phone || '',
  })

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch(`${API}/users/profile`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify(form),
      })
      const data = await res.json()
      if (res.ok) {
        login(data.user, token)   // user state update karo
        setSaved(true)
        setEditing(false)
        setTimeout(() => setSaved(false), 3000)
      }
    } catch {
      // Demo mode — sirf local update
      login({ ...user, ...form }, token)
      setSaved(true)
      setEditing(false)
      setTimeout(() => setSaved(false), 3000)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="max-w-3xl mx-auto px-5 md:px-8">

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-obsidian-50">Mera Profile</h1>
          <p className="text-obsidian-400 mt-1 text-sm">Apni personal information manage karo</p>
        </div>

        {/* Profile Card */}
        <div className="card-glass p-8 mb-6">
          {/* Avatar + Name */}
          <div className="flex items-center gap-5 mb-8 pb-8 border-b border-obsidian-800">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-coral-500 flex items-center justify-center text-2xl font-bold text-obsidian-950 flex-shrink-0">
              {initials}
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-obsidian-50">{user?.name}</h2>
              <p className="text-obsidian-400 text-sm mt-1">{user?.email}</p>
              <span className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider ${
                user?.role === 'admin'
                  ? 'bg-amber-400/10 text-amber-400'
                  : 'bg-obsidian-800 text-obsidian-400'
              }`}>
                {user?.role === 'admin' ? 'Admin' : 'Member'}
              </span>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-obsidian-400 mb-2 uppercase tracking-wider">
                Poora Naam
              </label>
              {editing ? (
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="input-field"
                />
              ) : (
                <p className="text-obsidian-100 text-sm py-3 px-4 bg-obsidian-800/40 rounded-xl">{user?.name || '—'}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-obsidian-400 mb-2 uppercase tracking-wider">
                Email
              </label>
              <p className="text-obsidian-400 text-sm py-3 px-4 bg-obsidian-800/40 rounded-xl">
                {user?.email}
                <span className="ml-2 text-xs text-obsidian-600">(change nahi ho sakta)</span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-obsidian-400 mb-2 uppercase tracking-wider">
                Phone Number
              </label>
              {editing ? (
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="input-field"
                />
              ) : (
                <p className="text-obsidian-100 text-sm py-3 px-4 bg-obsidian-800/40 rounded-xl">
                  {user?.phone || <span className="text-obsidian-600">Add nahi kiya</span>}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-obsidian-400 mb-2 uppercase tracking-wider">
                Member Since
              </label>
              <p className="text-obsidian-400 text-sm py-3 px-4 bg-obsidian-800/40 rounded-xl">
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString('hi-IN', { year: 'numeric', month: 'long', day: 'numeric' })
                  : 'March 2026'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 mt-6">
            {saved && (
              <div className="flex items-center gap-2 text-emerald-400 text-sm">
                <CheckCircleIcon className="w-4 h-4" />
                Profile save ho gaya!
              </div>
            )}
            <div className="ml-auto flex gap-3">
              {editing ? (
                <>
                  <button
                    onClick={() => { setEditing(false); setForm({ name: user?.name || '', phone: user?.phone || '' }) }}
                    className="btn-outline text-sm py-2.5 px-5"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="btn-primary text-sm py-2.5 px-5 disabled:opacity-60"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
                    ) : 'Save Karo'}
                  </button>
                </>
              ) : (
                <button onClick={() => setEditing(true)} className="btn-outline text-sm py-2.5 px-5">
                  <PencilSquareIcon className="w-4 h-4" />
                  Edit Karo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Orders',  value: '0' },
            { label: 'Wishlist Items', value: '0' },
            { label: 'Rewards Points', value: '150' },
          ].map((stat, i) => (
            <div key={i} className="card-glass p-5 text-center">
              <div className="font-display text-3xl font-bold text-amber-400">{stat.value}</div>
              <div className="text-xs text-obsidian-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Danger Zone */}
        <div className="card-glass p-6 border border-coral-500/20">
          <h3 className="font-display text-base font-bold text-obsidian-100 mb-1">Danger Zone</h3>
          <p className="text-obsidian-500 text-sm mb-4">Account delete karne se saara data permanently hata jayega.</p>
          <button className="text-coral-400 border border-coral-500/30 rounded-xl px-5 py-2.5 text-sm hover:bg-coral-500/5 transition-colors duration-200">
            Account Delete Karo
          </button>
        </div>
      </div>
    </div>
  )
}
