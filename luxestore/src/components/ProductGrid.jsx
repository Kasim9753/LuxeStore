import { Link } from 'react-router-dom'
import { ArrowRightIcon } from '@heroicons/react/24/outline'
import ProductCard from './ProductCard'

const featuredProducts = [
  {
    id: 1,
    name: 'Aura Wireless Headphones',
    category: 'Audio',
    price: '299',
    originalPrice: '399',
    rating: '4.9',
    badge: 'Sale',
    emoji: '🎧',
    bg: 'from-obsidian-800 to-obsidian-700',
    inStock: true,
  },
  {
    id: 2,
    name: 'Nomad Smart Watch Ultra',
    category: 'Wearables',
    price: '549',
    rating: '4.8',
    badge: 'New',
    emoji: '⌚',
    bg: 'from-slate-800 to-slate-700',
    inStock: true,
  },
  {
    id: 3,
    name: 'Prism 4K Projector',
    category: 'Visual',
    price: '899',
    rating: '4.7',
    badge: null,
    emoji: '📽️',
    bg: 'from-indigo-950 to-indigo-900',
    inStock: true,
  },
  {
    id: 4,
    name: 'Lunar Desk Lamp',
    category: 'Lighting',
    price: '149',
    originalPrice: '199',
    rating: '4.9',
    badge: 'Sale',
    emoji: '🔦',
    bg: 'from-amber-950 to-amber-900',
    inStock: false,
  },
]

export default function ProductGrid() {
  return (
    <section className="py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <span className="inline-block text-xs font-medium text-amber-400 tracking-widest uppercase mb-4 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20">
              Featured
            </span>
            <h2 className="section-title">
              Trending <span className="text-amber-400">Right Now</span>
            </h2>
          </div>
          <Link
            to="/products"
            className="btn-outline self-start sm:self-auto text-sm py-3 px-6 flex-shrink-0"
          >
            All Products
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
