import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  XMarkIcon,
  TrashIcon,
  ShoppingBagIcon,
  MinusIcon,
  PlusIcon,
  TruckIcon,
} from '@heroicons/react/24/outline'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'

function CartItem({ item }) {
  const { updateQty, removeItem } = useCart()

  const product   = item.product
  const productId = product?._id || product?.id || product?.name
  const name      = product?.name  || 'Product'
  const price     = item.price || product?.price || 0
  const emoji     = product?.emoji || '🛍️'
  const image     = product?.images?.[0]?.url || null

  return (
    <div className="flex gap-3 py-4 border-b border-obsidian-800/60">
      {/* Image */}
      <div className="w-16 h-16 rounded-xl bg-obsidian-800 flex items-center justify-center text-3xl flex-shrink-0 overflow-hidden">
        {image
          ? <img src={image} alt={name} className="w-full h-full object-cover" />
          : emoji
        }
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-obsidian-100 leading-tight truncate pr-2">{name}</h4>
        <p className="text-xs text-obsidian-500 mt-0.5">${parseFloat(price).toFixed(2)} each</p>

        {/* Qty controls */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() => updateQty(productId, item.quantity - 1)}
            className="w-6 h-6 rounded-full border border-obsidian-700 flex items-center justify-center text-obsidian-400 hover:border-amber-400 hover:text-amber-400 transition-all"
          >
            <MinusIcon className="w-3 h-3" />
          </button>
          <span className="text-sm font-semibold text-obsidian-200 w-5 text-center">
            {item.quantity}
          </span>
          <button
            onClick={() => updateQty(productId, item.quantity + 1)}
            className="w-6 h-6 rounded-full border border-obsidian-700 flex items-center justify-center text-obsidian-400 hover:border-amber-400 hover:text-amber-400 transition-all"
          >
            <PlusIcon className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Price + Remove */}
      <div className="flex flex-col items-end justify-between flex-shrink-0">
        <button
          onClick={() => removeItem(productId)}
          className="text-obsidian-600 hover:text-coral-400 transition-colors"
        >
          <TrashIcon className="w-4 h-4" />
        </button>
        <p className="text-sm font-bold text-obsidian-100">
          ${(parseFloat(price) * item.quantity).toFixed(2)}
        </p>
      </div>
    </div>
  )
}

export default function CartDrawer() {
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()
  const {
    items, drawerOpen, closeDrawer,
    clearCart, syncing,
    itemCount, subtotal, shipping, tax, total,
  } = useCart()

  // ESC se close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') closeDrawer() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Body scroll lock
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [drawerOpen])

  const handleCheckout = () => {
    closeDrawer()
    navigate('/checkout')
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[90] bg-obsidian-950/70 backdrop-blur-sm transition-opacity duration-300 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeDrawer}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-[91] w-full max-w-md bg-obsidian-950 border-l border-obsidian-800/60 flex flex-col transition-transform duration-300 ease-out ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-obsidian-800">
          <div className="flex items-center gap-3">
            <ShoppingBagIcon className="w-5 h-5 text-amber-400" />
            <h2 className="font-display text-lg font-bold text-obsidian-50">
              Cart
              {itemCount > 0 && (
                <span className="ml-2 text-xs font-semibold bg-amber-400 text-obsidian-950 px-2 py-0.5 rounded-full">
                  {itemCount}
                </span>
              )}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-obsidian-600 hover:text-coral-400 transition-colors"
              >
                Sab hatao
              </button>
            )}
            <button
              onClick={closeDrawer}
              className="w-8 h-8 rounded-full border border-obsidian-700 flex items-center justify-center text-obsidian-400 hover:text-obsidian-100 transition-colors"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Syncing indicator */}
        {syncing && (
          <div className="px-5 py-2 bg-amber-400/10 border-b border-amber-400/20">
            <p className="text-xs text-amber-400 flex items-center gap-2">
              <span className="w-3 h-3 border border-amber-400 border-t-transparent rounded-full animate-spin" />
              Cart update ho raha hai...
            </p>
          </div>
        )}

        {/* Free shipping bar */}
        {subtotal > 0 && subtotal < 99 && (
          <div className="px-5 py-3 bg-obsidian-900/60 border-b border-obsidian-800">
            <div className="flex items-center gap-2 mb-1.5">
              <TruckIcon className="w-3.5 h-3.5 text-obsidian-400" />
              <p className="text-xs text-obsidian-400">
                Free shipping ke liye
                <span className="text-amber-400 font-semibold"> ${(99 - subtotal).toFixed(2)} </span>
                aur chahiye
              </p>
            </div>
            <div className="h-1.5 bg-obsidian-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-amber-300 rounded-full transition-all duration-500"
                style={{ width: `${Math.min((subtotal / 99) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}
        {subtotal >= 99 && (
          <div className="px-5 py-2.5 bg-emerald-500/10 border-b border-emerald-500/20">
            <p className="text-xs text-emerald-400 flex items-center gap-1.5">
              <TruckIcon className="w-3.5 h-3.5" />
              Aapko free shipping mil rahi hai!
            </p>
          </div>
        )}

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-5">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-obsidian-900 flex items-center justify-center mb-4">
                <ShoppingBagIcon className="w-7 h-7 text-obsidian-600" />
              </div>
              <h3 className="font-display text-lg font-bold text-obsidian-400 mb-2">Cart khaali hai</h3>
              <p className="text-obsidian-600 text-sm mb-6">Koi product add karo!</p>
              <button
                onClick={() => { closeDrawer(); navigate('/products') }}
                className="btn-primary text-sm py-2.5 px-6"
              >
                Products Dekho →
              </button>
            </div>
          ) : (
            <div>
              {items.map((item, i) => (
                <CartItem key={item.product?._id || item.product?.id || i} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Footer — pricing + checkout */}
        {items.length > 0 && (
          <div className="border-t border-obsidian-800 px-5 py-5 bg-obsidian-900/60">
            {/* Pricing breakdown */}
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between text-obsidian-400">
                <span>Subtotal ({itemCount} items)</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-obsidian-400">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-emerald-400' : ''}>
                  {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-obsidian-400">
                <span>Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-obsidian-50 pt-2 border-t border-obsidian-800 text-base">
                <span>Total</span>
                <span className="text-amber-400">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout button */}
            <button
              onClick={handleCheckout}
              className="btn-primary w-full justify-center py-3.5 text-sm"
            >
              Checkout Karo — ${total.toFixed(2)}
            </button>
            <button
              onClick={closeDrawer}
              className="w-full text-center text-xs text-obsidian-600 hover:text-obsidian-400 mt-3 transition-colors"
            >
              Shopping jaari rakho
            </button>
          </div>
        )}
      </div>
    </>
  )
}
