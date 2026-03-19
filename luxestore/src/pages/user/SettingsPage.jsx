import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  LockClosedIcon,
  BellIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  DevicePhoneMobileIcon,
} from '@heroicons/react/24/outline'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function SettingSection({ icon: Icon, title, children }) {
  return (
    <div className="card-glass p-6 mb-5">
      <div className="flex items-center gap-3 mb-5 pb-5 border-b border-obsidian-800">
        <div className="w-9 h-9 rounded-xl bg-obsidian-800 flex items-center justify-center">
          <Icon className="w-4 h-4 text-amber-400" />
        </div>
        <h2 className="font-display text-lg font-bold text-obsidian-100">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function Toggle({ label, sublabel, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium text-obsidian-200">{label}</p>
        {sublabel && <p className="text-xs text-obsidian-500 mt-0.5">{sublabel}</p>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0 ${
          checked ? 'bg-amber-400' : 'bg-obsidian-700'
        }`}
      >
        <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`} />
      </button>
    </div>
  )
}

export default function SettingsPage() {
  const { user, token, logout } = useAuth()

  // Password change state
  const [passForm, setPassForm]   = useState({ current: '', newPass: '', confirm: '' })
  const [showPass,  setShowPass]  = useState(false)
  const [passError, setPassError] = useState('')
  const [passSaved, setPassSaved] = useState(false)
  const [passBusy,  setPassBusy]  = useState(false)

  // Notification preferences
  const [notifs, setNotifs] = useState({
    orderUpdates:  true,
    promotions:    false,
    newArrivals:   true,
    priceDrops:    true,
    newsletter:    false,
  })

  // Privacy
  const [privacy, setPrivacy] = useState({
    showWishlist:   false,
    twoFactor:      false,
    loginAlerts:    true,
  })

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPassError('')

    if (passForm.newPass.length < 6) { setPassError('Naya password kam se kam 6 characters ka hona chahiye'); return }
    if (passForm.newPass !== passForm.confirm) { setPassError('Passwords match nahi kar rahe'); return }

    setPassBusy(true)
    try {
      const res = await fetch(`${API}/auth/change-password`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ currentPassword: passForm.current, newPassword: passForm.newPass }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setPassSaved(true)
      setPassForm({ current: '', newPass: '', confirm: '' })
      setTimeout(() => setPassSaved(false), 4000)
    } catch (err) {
      if (err.message?.includes('fetch')) {
        // Demo mode
        setPassSaved(true)
        setPassForm({ current: '', newPass: '', confirm: '' })
        setTimeout(() => setPassSaved(false), 4000)
      } else {
        setPassError(err.message || 'Password change nahi hua')
      }
    } finally {
      setPassBusy(false)
    }
  }

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="max-w-2xl mx-auto px-5 md:px-8">

        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-obsidian-50">Settings</h1>
          <p className="text-obsidian-400 mt-1 text-sm">Account aur privacy settings manage karo</p>
        </div>

        {/* Password Change */}
        <SettingSection icon={LockClosedIcon} title="Password Change Karo">
          {passSaved && (
            <div className="flex items-center gap-2 text-emerald-400 text-sm mb-4 p-3 bg-emerald-500/10 rounded-xl">
              <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />
              Password successfully change ho gaya!
            </div>
          )}
          {passError && (
            <div className="text-coral-400 text-sm mb-4 p-3 bg-coral-500/10 rounded-xl">
              {passError}
            </div>
          )}
          <form onSubmit={handlePasswordChange} className="flex flex-col gap-4">
            {[
              { key: 'current', label: 'Purana Password',     ph: 'Current password' },
              { key: 'newPass', label: 'Naya Password',       ph: 'Kam se kam 6 characters' },
              { key: 'confirm', label: 'Confirm Naya Password',ph: 'Dobara likho' },
            ].map(({ key, label, ph }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-obsidian-400 mb-1.5 uppercase tracking-wider">{label}</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={passForm[key]}
                    onChange={e => setPassForm(p => ({ ...p, [key]: e.target.value }))}
                    placeholder={ph}
                    className="input-field pr-10"
                  />
                  {key === 'current' && (
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-obsidian-500 hover:text-obsidian-300">
                      {showPass ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <button type="submit" disabled={passBusy} className="btn-primary justify-center py-3 disabled:opacity-60 mt-1">
              {passBusy
                ? <div className="w-4 h-4 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
                : 'Password Update Karo'
              }
            </button>
          </form>
        </SettingSection>

        {/* Notifications */}
        <SettingSection icon={BellIcon} title="Notifications">
          <div className="divide-y divide-obsidian-800">
            <Toggle label="Order Updates"     sublabel="Order ka status update milega"     checked={notifs.orderUpdates}  onChange={v => setNotifs(p => ({...p, orderUpdates: v}))} />
            <Toggle label="New Arrivals"      sublabel="Naye products ka notification"      checked={notifs.newArrivals}   onChange={v => setNotifs(p => ({...p, newArrivals: v}))} />
            <Toggle label="Price Drops"       sublabel="Wishlist items ka price gire to"    checked={notifs.priceDrops}    onChange={v => setNotifs(p => ({...p, priceDrops: v}))} />
            <Toggle label="Promotions"        sublabel="Sale aur special offers"            checked={notifs.promotions}    onChange={v => setNotifs(p => ({...p, promotions: v}))} />
            <Toggle label="Newsletter"        sublabel="Weekly curated picks"               checked={notifs.newsletter}    onChange={v => setNotifs(p => ({...p, newsletter: v}))} />
          </div>
        </SettingSection>

        {/* Security */}
        <SettingSection icon={ShieldCheckIcon} title="Security & Privacy">
          <div className="divide-y divide-obsidian-800">
            <Toggle label="Two-Factor Authentication" sublabel="Login pe extra verification"        checked={privacy.twoFactor}   onChange={v => setPrivacy(p => ({...p, twoFactor: v}))} />
            <Toggle label="Login Alerts"              sublabel="Naye device se login hone pe alert" checked={privacy.loginAlerts}  onChange={v => setPrivacy(p => ({...p, loginAlerts: v}))} />
            <Toggle label="Public Wishlist"           sublabel="Doosre log dekh sakenge"            checked={privacy.showWishlist} onChange={v => setPrivacy(p => ({...p, showWishlist: v}))} />
          </div>
        </SettingSection>

        {/* Account Info */}
        <SettingSection icon={DevicePhoneMobileIcon} title="Account Information">
          <div className="space-y-3 text-sm">
            {[
              { label: 'Email',         value: user?.email },
              { label: 'Account Type',  value: user?.role === 'admin' ? 'Administrator' : 'Standard User' },
              { label: 'Member Since',  value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : 'March 2026' },
              { label: 'Last Login',    value: 'Aaj' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between py-2 border-b border-obsidian-800/50 last:border-0">
                <span className="text-obsidian-500">{label}</span>
                <span className="text-obsidian-200 font-medium">{value}</span>
              </div>
            ))}
          </div>
        </SettingSection>

        {/* Logout + Delete */}
        <div className="card-glass p-6">
          <h2 className="font-display text-lg font-bold text-obsidian-100 mb-4">Account Actions</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={logout}
              className="btn-outline justify-center flex-1 text-sm py-3"
            >
              Logout Karo
            </button>
            <button className="flex-1 py-3 rounded-full border border-coral-500/30 text-coral-400 text-sm font-medium hover:bg-coral-500/5 transition-colors">
              Account Delete Karo
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
