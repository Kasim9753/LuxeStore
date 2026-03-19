import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HeartIcon, ShoppingBagIcon, StarIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolid, BoltIcon } from '@heroicons/react/24/solid'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function ProductCard({ product }) {
  const { addToCart }              = useCart()
  const { isLoggedIn, openLogin }  = useAuth()
  const navigate                   = useNavigate()

  const [wishlisted, setWishlisted] = useState(false)
  const [adding,     setAdding]     = useState(false)
  const [justAdded,  setJustAdded]  = useState(false)

  // Add to Cart
  const handleAdd = async (e) => {
    e.preventDefault(); e.stopPropagation()
    if (!product.inStock || adding) return
    setAdding(true)
    const ok = await addToCart(product, 1)
    setAdding(false)
    if (ok) { setJustAdded(true); setTimeout(() => setJustAdded(false), 2000) }
  }

  // Buy Now — seedha checkout pe
  const handleBuyNow = (e) => {
    e.preventDefault(); e.stopPropagation()
    if (!product.inStock) return
    if (!isLoggedIn) { openLogin(); return }
    navigate('/checkout', {
      state: {
        buyNow: {
          product,
          quantity: 1,
          price:    parseFloat(product.price),
          name:     product.name,
          emoji:    product.emoji,
        }
      }
    })
  }

  const handleCardClick = () => {
    if (product.id) navigate(`/product/${product.id}`)
  }

  return (
    <div className="group relative card-glass overflow-hidden cursor-pointer" onClick={handleCardClick}>
      {/* Image */}
      <div className={`relative aspect-square overflow-hidden ${product.bg ? `bg-gradient-to-br ${product.bg}` : 'bg-obsidian-800'}`}>

        {/* Badge */}
        {product.badge && (
          <span className={`absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
            product.badge === 'New'     ? 'bg-amber-400 text-obsidian-950' :
            product.badge === 'Sale'    ? 'bg-coral-500 text-white' :
            product.badge === 'Limited' ? 'bg-violet-500 text-white' :
                                          'bg-obsidian-700 text-obsidian-200'
          }`}>{product.badge}</span>
        )}

        {/* Wishlist */}
        <button
          onClick={(e) => { e.preventDefault(); setWishlisted(!wishlisted) }}
          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
            wishlisted ? 'bg-coral-500/20 text-coral-400' : 'bg-obsidian-900/60 text-obsidian-400 opacity-0 group-hover:opacity-100'
          }`}
        >
          {wishlisted ? <HeartSolid className="w-4 h-4" /> : <HeartIcon className="w-4 h-4" />}
        </button>

        {/* Emoji / Image */}
        <div className="absolute inset-0 flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
          {(product.image || product.images?.[0]?.url)
            ? <img
                src={product.image || product.images[0].url}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }}
              />
            : null
          }
          <span className={`text-7xl ${(product.image || product.images?.[0]?.url) ? 'hidden' : 'flex'} items-center justify-center w-full h-full`}>
            {product.emoji || '🛍️'}
          </span>
        </div>

        {/* Hover overlay — Buy Now + Add to Cart */}
        <div className="absolute bottom-0 left-0 right-0 p-3 flex flex-col gap-1.5 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          {/* Buy Now */}
          <button
            onClick={handleBuyNow}
            disabled={!product.inStock}
            className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-200 ${
              !product.inStock
                ? 'bg-obsidian-700/50 text-obsidian-600 cursor-not-allowed'
                : 'bg-amber-400 text-obsidian-950 hover:bg-amber-300 active:scale-95'
            }`}
          >
            <BoltIcon className="w-3.5 h-3.5" />
            Buy Now
          </button>
          {/* Add to Cart */}
          <button
            onClick={handleAdd}
            disabled={!product.inStock || adding}
            className={`w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ${
              justAdded  ? 'bg-emerald-500 text-white' :
              !product.inStock ? 'bg-obsidian-700/50 text-obsidian-600 cursor-not-allowed' :
              adding     ? 'bg-obsidian-900/80 text-obsidian-400' :
                           'bg-obsidian-900/90 backdrop-blur-sm text-obsidian-100 hover:bg-obsidian-800 active:scale-95'
            }`}
          >
            {adding
              ? <div className="w-3.5 h-3.5 border-2 border-obsidian-500 border-t-white rounded-full animate-spin" />
              : <ShoppingBagIcon className="w-3.5 h-3.5" />
            }
            {justAdded ? '✓ Cart mein add ho gaya!' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className="text-[10px] text-obsidian-500 uppercase tracking-widest font-medium">{product.category}</span>
          <div className="flex items-center gap-1 flex-shrink-0">
            <StarIcon className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span className="text-[10px] text-obsidian-400">{product.rating}</span>
          </div>
        </div>
        <h3 className="font-display font-semibold text-obsidian-100 text-base leading-tight mb-3 group-hover:text-amber-400 transition-colors duration-200">
          {product.name}
        </h3>
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold text-obsidian-50">₹{product.price}</span>
            {product.originalPrice && (
              <span className="text-xs text-obsidian-600 line-through">₹{product.originalPrice}</span>
            )}
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            product.inStock ? 'text-emerald-400 bg-emerald-400/10' : 'text-obsidian-500 bg-obsidian-800'
          }`}>
            {product.inStock ? 'In Stock' : 'Sold Out'}
          </span>
        </div>
      </div>
    </div>
  )
}
