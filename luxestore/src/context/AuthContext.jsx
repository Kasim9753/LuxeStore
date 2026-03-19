import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AuthContext = createContext(null)
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export function AuthProvider({ children }) {
  const [user,      setUser]      = useState(null)
  const [token,     setToken]     = useState(() => localStorage.getItem('luxe_token'))
  const [loading,   setLoading]   = useState(true)
  const [authModal, setAuthModal] = useState(null) // 'login' | 'signup' | null

  // Token se user load karo
  useEffect(() => {
    if (token) {
      fetchMe(token)
    } else {
      setLoading(false)
    }
  }, [])

  // Token expire hone pe auto-refresh
  useEffect(() => {
    if (!token) return
    // Har 6 ghante mein token refresh karo
    const interval = setInterval(() => {
      refreshTokenSilently(token)
    }, 6 * 60 * 60 * 1000)
    return () => clearInterval(interval)
  }, [token])

  const fetchMe = async (t) => {
    try {
      const res = await fetch(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${t}` }
      })
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
      } else if (res.status === 401) {
        // Token expire — refresh try karo
        await refreshTokenSilently(t)
      }
    } catch {
      // Offline mode — localStorage se user lo
      const saved = localStorage.getItem('luxe_user')
      if (saved) {
        try { setUser(JSON.parse(saved)) } catch {}
      }
    } finally {
      setLoading(false)
    }
  }

  const refreshTokenSilently = async (oldToken) => {
    try {
      const res  = await fetch(`${API}/auth/refresh-token`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token: oldToken }),
      })
      if (res.ok) {
        const data = await res.json()
        setToken(data.token)
        localStorage.setItem('luxe_token', data.token)
      } else {
        logout()
      }
    } catch {
      // Network issue — logout mat karo, silently fail karo
    }
  }

  const login = useCallback((userData, userToken) => {
    setUser(userData)
    setToken(userToken)
    localStorage.setItem('luxe_token', userToken)
    localStorage.setItem('luxe_user', JSON.stringify(userData))
    setAuthModal(null)
  }, [])

  const logout = useCallback(async () => {
    // Backend ko bhi batao (future mein token blacklist ke liye)
    if (token) {
      fetch(`${API}/auth/logout`, {
        method:  'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
    }
    setUser(null)
    setToken(null)
    localStorage.removeItem('luxe_token')
    localStorage.removeItem('luxe_user')
  }, [token])

  // Google login
  const loginWithGoogle = useCallback(async (credential) => {
    const res  = await fetch(`${API}/auth/google`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ credential }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Google login failed')
    login(data.user, data.token)
    return data
  }, [login])

  const openLogin  = useCallback(() => setAuthModal('login'),  [])
  const openSignup = useCallback(() => setAuthModal('signup'), [])
  const closeModal = useCallback(() => setAuthModal(null),     [])

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      authModal,
      isLoggedIn:    !!user,
      isAdmin:       user?.role === 'admin',
      login, logout,
      loginWithGoogle,
      openLogin, openSignup, closeModal,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
