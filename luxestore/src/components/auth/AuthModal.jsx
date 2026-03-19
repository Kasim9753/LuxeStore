import { useState, useEffect } from 'react'
import { XMarkIcon, EyeIcon, EyeSlashIcon, SparklesIcon } from '@heroicons/react/24/outline'
import { CheckCircleIcon } from '@heroicons/react/24/solid'
import { useAuth } from '../../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function AuthModal() {
  const { authModal, closeModal, openLogin, openSignup, login } = useAuth()

  const isLogin  = authModal === 'login'
  const isSignup = authModal === 'signup'
  const isOpen   = isLogin || isSignup

  const [form, setForm]         = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors]     = useState({})
  const [loading, setLoading]   = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [success, setSuccess]   = useState(false)

  // Modal khulne pe body scroll band karo
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      setForm({ name: '', email: '', password: '', confirm: '' })
      setErrors({})
      setSuccess(false)
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen, authModal])

  // ESC se close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') closeModal() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!isOpen) return null

  const update = (field, val) => {
    setForm(prev => ({ ...prev, [field]: val }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const validate = () => {
    const e = {}
    if (isSignup && !form.name.trim())           e.name     = 'Naam zaroori hai'
    if (!form.email.trim())                       e.email    = 'Email zaroori hai'
    else if (!/\S+@\S+\.\S+/.test(form.email))   e.email    = 'Valid email likho'
    if (!form.password)                           e.password = 'Password zaroori hai'
    else if (form.password.length < 6)            e.password = 'Kam se kam 6 characters'
    if (isSignup && form.password !== form.confirm) e.confirm = 'Password match nahi kiya'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setLoading(true)
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register'
      const body     = isLogin
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password }

      const res  = await fetch(API + endpoint, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.message || 'Kuch galat hua')

      if (isSignup) {
        // Signup success — success screen dikhao
        setSuccess(true)
        setTimeout(() => {
          login(data.user, data.token)
        }, 1800)
      } else {
        login(data.user, data.token)
      }
    } catch (err) {
      // Backend nahi chal raha — demo mode
      if (err.message.includes('fetch') || err.message.includes('Failed')) {
        const mockUser = {
          _id:   'demo-' + Date.now(),
          name:  isSignup ? form.name : 'Demo User',
          email: form.email,
          role:  'user',
        }
        if (isSignup) {
          setSuccess(true)
          setTimeout(() => login(mockUser, 'demo-token'), 1800)
        } else {
          login(mockUser, 'demo-token')
        }
      } else {
        setErrors({ general: err.message })
      }
    } finally {
      setLoading(false)
    }
  }

  // ─── Success Screen ──────────────────────────────────────
  if (success) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-obsidian-950/80 backdrop-blur-md" />
        <div className="relative z-10 bg-obsidian-900 border border-obsidian-700 rounded-3xl p-10 text-center max-w-sm w-full animate-fade-up">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-5">
            <CheckCircleIcon className="w-8 h-8 text-emerald-400" />
          </div>
          <h3 className="font-display text-2xl font-bold text-obsidian-50 mb-2">Welcome aboard!</h3>
          <p className="text-obsidian-400 text-sm">Account ban gaya. Ab aap LuxeStore explore kar sakte hain.</p>
          <div className="mt-5 flex gap-1 justify-center">
            {[0,1,2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  // ─── Main Modal ──────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-obsidian-950/80 backdrop-blur-md"
        onClick={closeModal}
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-md animate-fade-up">
        <div className="bg-obsidian-900 border border-obsidian-700/60 rounded-3xl overflow-hidden shadow-2xl">

          {/* Top gradient bar */}
          <div className="h-1 bg-gradient-to-r from-amber-400 via-amber-300 to-coral-400" />

          <div className="p-8">
            {/* Close button */}
            <button
              onClick={closeModal}
              className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-full border border-obsidian-700 text-obsidian-400 hover:text-obsidian-100 hover:border-obsidian-500 transition-all duration-200"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>

            {/* Logo */}
            <div className="flex items-center gap-2 mb-7">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-coral-500 flex items-center justify-center">
                <SparklesIcon className="w-4 h-4 text-obsidian-950" />
              </div>
              <span className="font-display font-bold text-lg text-obsidian-50">
                Luxe<span className="text-amber-400">Store</span>
              </span>
            </div>

            {/* Tab Switcher */}
            <div className="flex bg-obsidian-800 rounded-xl p-1 mb-7">
              <button
                onClick={openLogin}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isLogin
                    ? 'bg-obsidian-700 text-obsidian-50 shadow-sm'
                    : 'text-obsidian-400 hover:text-obsidian-200'
                }`}
              >
                Login
              </button>
              <button
                onClick={openSignup}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isSignup
                    ? 'bg-obsidian-700 text-obsidian-50 shadow-sm'
                    : 'text-obsidian-400 hover:text-obsidian-200'
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Heading */}
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-obsidian-50 mb-1">
                {isLogin ? 'Wapas aaye!' : 'Account banao'}
              </h2>
              <p className="text-sm text-obsidian-400">
                {isLogin
                  ? 'Apni details likho aur shop karo'
                  : 'Free mein join karo — koi credit card nahi'}
              </p>
            </div>

            {/* General Error */}
            {errors.general && (
              <div className="mb-5 px-4 py-3 rounded-xl bg-coral-500/10 border border-coral-500/30 text-coral-400 text-sm">
                {errors.general}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">

              {/* Name — only signup */}
              {isSignup && (
                <div>
                  <label className="block text-xs font-medium text-obsidian-400 mb-1.5 uppercase tracking-wider">
                    Poora Naam
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => update('name', e.target.value)}
                    placeholder="Sofia Andreou"
                    className={`input-field ${errors.name ? 'border-coral-500/60' : ''}`}
                    autoFocus
                  />
                  {errors.name && <p className="text-xs text-coral-400 mt-1">{errors.name}</p>}
                </div>
              )}

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-obsidian-400 mb-1.5 uppercase tracking-wider">
                  Email
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => update('email', e.target.value)}
                  placeholder="aap@example.com"
                  className={`input-field ${errors.email ? 'border-coral-500/60' : ''}`}
                  autoFocus={isLogin}
                />
                {errors.email && <p className="text-xs text-coral-400 mt-1">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-medium text-obsidian-400 mb-1.5 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => update('password', e.target.value)}
                    placeholder="Kam se kam 6 characters"
                    className={`input-field pr-10 ${errors.password ? 'border-coral-500/60' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-obsidian-500 hover:text-obsidian-300 transition-colors"
                  >
                    {showPass
                      ? <EyeSlashIcon className="w-4 h-4" />
                      : <EyeIcon className="w-4 h-4" />
                    }
                  </button>
                </div>
                {errors.password && <p className="text-xs text-coral-400 mt-1">{errors.password}</p>}
              </div>

              {/* Confirm Password — only signup */}
              {isSignup && (
                <div>
                  <label className="block text-xs font-medium text-obsidian-400 mb-1.5 uppercase tracking-wider">
                    Password Confirm Karo
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.confirm}
                    onChange={e => update('confirm', e.target.value)}
                    placeholder="Wahi password dobara likho"
                    className={`input-field ${errors.confirm ? 'border-coral-500/60' : ''}`}
                  />
                  {errors.confirm && <p className="text-xs text-coral-400 mt-1">{errors.confirm}</p>}
                </div>
              )}

              {/* Forgot Password link */}
              {isLogin && (
                <div className="text-right -mt-1">
                  <button type="button" className="text-xs text-obsidian-500 hover:text-amber-400 transition-colors">
                    Password bhool gaye?
                  </button>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary justify-center py-3.5 mt-1 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
                ) : (
                  isLogin ? 'Login Karo →' : 'Account Banao →'
                )}
              </button>
            </form>

            {/* Switch link */}
            <p className="text-center text-xs text-obsidian-500 mt-5">
              {isLogin ? (
                <>Naya account chahiye?{' '}
                  <button onClick={openSignup} className="text-amber-400 hover:text-amber-300 font-medium transition-colors">
                    Sign up karo
                  </button>
                </>
              ) : (
                <>Pehle se account hai?{' '}
                  <button onClick={openLogin} className="text-amber-400 hover:text-amber-300 font-medium transition-colors">
                    Login karo
                  </button>
                </>
              )}
            </p>

            {/* Demo note */}
            <p className="text-center text-xs text-obsidian-700 mt-3">
              Demo mode mein koi bhi email/password kaam karega
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
