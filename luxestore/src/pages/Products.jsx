import { useState } from 'react'
import { MagnifyingGlassIcon, AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline'
import ProductCard from '../components/ProductCard'
import { allProducts } from '../data/products'

// Products ab data/products.js se aate hain (shared with detail page)
// Format: image field added to each product
const categories = ['All', 'Audio', 'Wearables', 'Visual', 'Computing', 'Camera', 'Lifestyle', 'Lighting', 'Furniture', 'Kitchen', 'Sports']
const sortOptions = ['Featured', 'Price: Low to High', 'Price: High to Low', 'Top Rated']

export default function Products() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [sortBy, setSortBy]                 = useState('Featured')
  const [search, setSearch]                 = useState('')

  const filtered = allProducts
    .filter(p => activeCategory === 'All' || p.category === activeCategory)
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'Price: Low to High')  return parseFloat(a.price) - parseFloat(b.price)
      if (sortBy === 'Price: High to Low')  return parseFloat(b.price) - parseFloat(a.price)
      if (sortBy === 'Top Rated')           return parseFloat(b.rating) - parseFloat(a.rating)
      return 0
    })

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <section className="relative py-16 md:py-20 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-amber-400/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-5 md:px-8 relative z-10">
          <span className="inline-block text-xs font-medium text-amber-400 tracking-widest uppercase mb-4 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20">Our Catalog</span>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-5xl md:text-6xl font-bold text-obsidian-50 leading-tight">
                All <span className="text-amber-400">Products</span>
              </h1>
              <p className="text-obsidian-400 mt-3">{filtered.length} products found</p>
            </div>
            <div className="flex items-center gap-3">
              <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input-field py-2.5 text-sm w-auto cursor-pointer">
                {sortOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="mb-8 flex flex-col gap-4">
          <div className="relative max-w-sm">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-obsidian-500" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="input-field pl-10" />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  activeCategory === cat
                    ? 'bg-amber-400 text-obsidian-950 shadow-[0_0_20px_rgba(251,191,36,0.3)]'
                    : 'bg-obsidian-800/60 text-obsidian-400 border border-obsidian-700 hover:border-obsidian-500 hover:text-obsidian-200'
                }`}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="text-center py-24 text-obsidian-500">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg font-medium text-obsidian-300 mb-2">Koi product nahi mila</p>
            <p className="text-sm">Search ya filter change karo</p>
          </div>
        )}
      </div>
    </div>
  )
}
