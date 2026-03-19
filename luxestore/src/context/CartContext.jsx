import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export function CartProvider({ children }) {
  const { isLoggedIn, token, openLogin } = useAuth()

  const [items,      setItems]      = useState([])   // [{ product, quantity, price }]
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [loading,    setLoading]    = useState(false)
  const [syncing,    setSyncing]    = useState(false) // individual item loading

  // ─── Load cart on login ─────────────────────────────────
  useEffect(() => {
    if (isLoggedIn && token) {
      fetchCart()
    } else if (!isLoggedIn) {
      // Logged out — localStorage se local cart lo
      const local = localStorage.getItem('luxe_cart')
      if (local) {
        try { setItems(JSON.parse(local)) } catch { setItems([]) }
      } else {
        setItems([])
      }
    }
  }, [isLoggedIn, token])

  // ─── Save local cart to localStorage ───────────────────
  useEffect(() => {
    if (!isLoggedIn) {
      localStorage.setItem('luxe_cart', JSON.stringify(items))
    }
  }, [items, isLoggedIn])

  // ─── Fetch cart from backend ────────────────────────────
  const fetchCart = async () => {
    setLoading(true)
    try {
      const res  = await fetch(`${API}/cart`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        // Backend format: items[].product is populated object
        const normalized = (data.data?.items || []).map(item => ({
          product:  item.product,   // { _id, name, price, images, stock }
          quantity: item.quantity,
          price:    item.price,
        }))
        setItems(normalized)
      }
    } catch {
      // Backend offline — local cart use karo
    } finally {
      setLoading(false)
    }
  }

  // ─── Add to Cart ────────────────────────────────────────
  const addToCart = useCallback(async (product, quantity = 1) => {
    // Login nahi hai to modal dikhao
    if (!isLoggedIn) {
      openLogin()
      return false
    }

    setSyncing(true)
    try {
      // Backend call
      const res = await fetch(`${API}/cart`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ productId: product._id || product.id, quantity }),
      })

      if (res.ok) {
        const data = await res.json()
        const normalized = (data.data?.items || []).map(item => ({
          product:  item.product,
          quantity: item.quantity,
          price:    item.price,
        }))
        setItems(normalized)
      } else {
        throw new Error('backend error')
      }
    } catch {
      // Demo mode — local update
      setItems(prev => {
        const id  = product._id || product.id || product.name
        const idx = prev.findIndex(i =>
          (i.product?._id || i.product?.id || i.product?.name) === id
        )
        if (idx >= 0) {
          const updated = [...prev]
          updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity }
          return updated
        }
        return [...prev, { product, quantity, price: parseFloat(product.price) }]
      })
    } finally {
      setSyncing(false)
    }

    setDrawerOpen(true)  // Cart drawer kholo
    return true
  }, [isLoggedIn, token, openLogin])

  // ─── Update quantity ────────────────────────────────────
  const updateQty = useCallback(async (productId, quantity) => {
    setSyncing(true)
    try {
      if (isLoggedIn && token) {
        const res = await fetch(`${API}/cart/${productId}`, {
          method:  'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body:    JSON.stringify({ quantity }),
        })
        if (res.ok) {
          const data = await res.json()
          const normalized = (data.data?.items || []).map(item => ({
            product:  item.product,
            quantity: item.quantity,
            price:    item.price,
          }))
          setItems(normalized)
          return
        }
      }
      // Local fallback
      if (quantity <= 0) {
        setItems(prev => prev.filter(i => (i.product?._id || i.product?.id) !== productId))
      } else {
        setItems(prev => prev.map(i =>
          (i.product?._id || i.product?.id) === productId ? { ...i, quantity } : i
        ))
      }
    } catch {
      // Local update
      if (quantity <= 0) {
        setItems(prev => prev.filter(i => (i.product?._id || i.product?.id) !== productId))
      } else {
        setItems(prev => prev.map(i =>
          (i.product?._id || i.product?.id) === productId ? { ...i, quantity } : i
        ))
      }
    } finally {
      setSyncing(false)
    }
  }, [isLoggedIn, token])

  // ─── Remove item ────────────────────────────────────────
  const removeItem = useCallback(async (productId) => {
    setSyncing(true)
    try {
      if (isLoggedIn && token) {
        await fetch(`${API}/cart/${productId}`, {
          method:  'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        })
      }
    } catch {} finally {
      setSyncing(false)
    }
    setItems(prev => prev.filter(i => (i.product?._id || i.product?.id) !== productId))
  }, [isLoggedIn, token])

  // ─── Clear cart ─────────────────────────────────────────
  const clearCart = useCallback(async () => {
    try {
      if (isLoggedIn && token) {
        await fetch(`${API}/cart`, {
          method:  'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        })
      }
    } catch {}
    setItems([])
  }, [isLoggedIn, token])

  // ─── Computed values ────────────────────────────────────
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  const subtotal  = items.reduce((sum, i) => {
    const price = i.price || i.product?.price || 0
    return sum + parseFloat(price) * i.quantity
  }, 0)

  const shipping  = subtotal >= 99 ? 0 : 9.99
  const tax       = Math.round(subtotal * 0.08 * 100) / 100
  const total     = Math.round((subtotal + shipping + tax) * 100) / 100

  return (
    <CartContext.Provider value={{
      items, loading, syncing,
      drawerOpen,
      openDrawer:  () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      addToCart, updateQty, removeItem, clearCart,
      itemCount, subtotal, shipping, tax, total,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
