import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HeartIcon, TrashIcon, ShoppingBagIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid'
import { useAuth } from '../../context/AuthContext'

// Demo wishlist items
const DEMO_WISHLIST = [
  { _id: 'w1', name: 'Aura Wireless Headphones', price: 299, originalPrice: 399, category: 'Audio',    rating: 4.9, badge: 'Sale',  emoji: '🎧', inStock: true  },
  { _id: 'w2', name: 'Nova Drone Camera',         price: 799, originalPrice: null, category: 'Camera',  rating: 4.9, badge: 'New',  emoji: '🚁', inStock: true  },
  { _id: 'w3', name: 'Cloud Ergonomic Chair',     price: 1299,originalPrice: 1599,category: 'Furniture',rating: 4.9, badge: 'Sale', emoji: '🪑', inStock: false },
]

function WishlistCard({ item, onRemove }) {
  const [added, setAdded] = useState(false)

  const handleAddToCart = () => {
    if (!item.inStock) return
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="card-glass overflow-hidden group">
      {/* Image Area */}
      <div className="aspect-square bg-obsidian-800 flex items-center justify-center text-6xl relative">
        {item.badge && (
          <span className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
            item.badge === 'Sale' ? 'bg-coral-500 text-white' : 'bg-amber-400 text-obsidian-950'
          }`}>
            {item.badge}
          </span>
        )}
        <button
          onClick={() => onRemove(item._id)}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-obsidian-900/80 flex items-center justify-center text-coral-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-coral-500/20"
          title="Wishlist se hatao"
        >
          <TrashIcon className="w-4 h-4" />
        </button>
        <span className="group-hover:scale-110 transition-transform duration-300 inline-block">
          {item.emoji}
        </span>
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-[10px] text-obsidian-500 uppercase tracking-widest mb-1">{item.category}</p>
        <h3 className="font-display font-semibold text-obsidian-100 text-sm mb-3 leading-tight">{item.name}</h3>

        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-lg font-bold text-obsidian-50">${item.price}</span>
            {item.originalPrice && (
              <span className="text-xs text-obsidian-600 line-through ml-2">${item.originalPrice}</span>
            )}
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            item.inStock ? 'text-emerald-400 bg-emerald-400/10' : 'text-obsidian-500 bg-obsidian-800'
          }`}>
            {item.inStock ? 'In Stock' : 'Sold Out'}
          </span>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={!item.inStock}
          className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
            added
              ? 'bg-emerald-500 text-white'
              : item.inStock
              ? 'bg-obsidian-800 text-obsidian-200 hover:bg-amber-400 hover:text-obsidian-950'
              : 'bg-obsidian-800/50 text-obsidian-600 cursor-not-allowed'
          }`}
        >
          <ShoppingBagIcon className="w-4 h-4" />
          {added ? 'Cart mein add ho gaya!' : item.inStock ? 'Cart mein Daalo' : 'Out of Stock'}
        </button>
      </div>
    </div>
  )
}

export default function WishlistPage() {
  const { user } = useAuth()
  const [items, setItems] = useState(
    user?.wishlist?.length > 0 ? user.wishlist : DEMO_WISHLIST
  )

  const removeItem = (id) => {
    setItems(prev => prev.filter(item => item._id !== id))
  }

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="max-w-5xl mx-auto px-5 md:px-8">

        <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-obsidian-50">Wishlist</h1>
            <p className="text-obsidian-400 mt-1 text-sm">{items.length} items saved</p>
          </div>
          {items.length > 0 && (
            <button
              onClick={() => setItems([])}
              className="text-xs text-obsidian-500 hover:text-coral-400 transition-colors flex items-center gap-1.5"
            >
              <TrashIcon className="w-4 h-4" />
              Sab Hatao
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="card-glass p-16 text-center">
            <HeartIcon className="w-12 h-12 text-obsidian-700 mx-auto mb-4" />
            <h3 className="font-display text-xl font-bold text-obsidian-300 mb-2">Wishlist khaali hai</h3>
            <p className="text-obsidian-600 text-sm mb-6">Pasand aayi cheez pe dil ka button dabaao</p>
            <Link to="/products" className="btn-primary text-sm py-2.5 px-6 inline-flex">
              Products Dekho →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map(item => (
              <WishlistCard key={item._id} item={item} onRemove={removeItem} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
