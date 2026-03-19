import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

// Agar login nahi hai to login modal khul jaayega aur home page dikhega
export default function ProtectedRoute({ children }) {
  const { isLoggedIn, loading, openLogin } = useAuth()

  useEffect(() => {
    if (!loading && !isLoggedIn) {
      openLogin()
    }
  }, [loading, isLoggedIn])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-obsidian-700 border-t-amber-400 rounded-full animate-spin" />
          <p className="text-obsidian-500 text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-obsidian-400 text-lg mb-2">Pehle login karo</p>
          <p className="text-obsidian-600 text-sm">Login window khul rahi hai...</p>
        </div>
      </div>
    )
  }

  return children
}
