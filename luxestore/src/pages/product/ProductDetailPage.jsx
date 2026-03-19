import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  StarIcon, ShoppingBagIcon, BoltIcon, HeartIcon,
  TruckIcon, ShieldCheckIcon, ArrowPathIcon,
  ChevronRightIcon, CheckCircleIcon, XMarkIcon,
  ChevronLeftIcon, ChevronDownIcon, ChevronUpIcon,
  ShareIcon, FlagIcon,
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolid, StarIcon as StarSolid } from '@heroicons/react/24/solid'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { allProducts } from '../../data/products'
import ProductCard from '../../components/ProductCard'

// ─── Fake reviews generator ──────────────────────────────
const REVIEWER_NAMES = ['Rahul S.','Priya M.','Arjun K.','Sneha T.','Vikram P.','Ananya R.','Karan B.','Pooja G.','Rohit N.','Divya C.','Amit J.','Meera V.','Suresh L.','Kavya H.','Nitin D.']
const REVIEW_TEXTS = {
  5: [
    'Ekdum mast product hai! Paise wasool ho gaye. Delivery bhi fast thi.',
    'Bahut badhiya quality hai. Expected se zyada accha nikla. Packaging bhi achchhi thi.',
    'Best purchase! Highly recommend karta/karti hoon. Sab kuch first class hai.',
    'Superb product. Quality is outstanding. Will buy again definitely.',
    'Amazing! Zero complaints. Exactly as described. 5 stars deserved.',
  ],
  4: [
    'Good product overall. Thoda zyada price hai but quality justifies it.',
    'Accha hai, expected the sa hi hai. Minor improvements ho sakti hain.',
    'Overall satisfied. Delivery time could be better but product is good.',
    'Nice product. Works as expected. Small issue with packaging but product fine.',
    'Good value for money. Performance is solid. Would recommend.',
  ],
  3: [
    'Average product. Kuch features missing hain jo description mein the.',
    'Theek hai, kuch khaas nahi. Expected better for this price range.',
    'Okay product. Works but not exceptional. Could be improved.',
    'Mixed feelings. Some things good, some not so good.',
    'Decent but not great. Expected more from this brand.',
  ],
}

function generateReviews(productId, rating) {
  const seed  = productId * 7
  const count = 8 + (seed % 8) // 8-15 reviews
  const reviews = []
  for (let i = 0; i < count; i++) {
    const r   = Math.max(3, Math.min(5, Math.round(parseFloat(rating) + (((seed + i * 3) % 5) - 2) * 0.5)))
    const texts = REVIEW_TEXTS[r] || REVIEW_TEXTS[4]
    reviews.push({
      id:       i + 1,
      name:     REVIEWER_NAMES[(seed + i) % REVIEWER_NAMES.length],
      rating:   r,
      text:     texts[(seed + i) % texts.length],
      date:     new Date(Date.now() - ((seed + i * 8) % 90) * 86400000).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }),
      helpful:  (seed + i * 4) % 30,
      verified: (seed + i) % 3 !== 0,
    })
  }
  return reviews
}

// ─── Star Rating Component ────────────────────────────────
function Stars({ rating, size = 'sm', showNum = false }) {
  const r   = parseFloat(rating)
  const cls = size === 'lg' ? 'w-5 h-5' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'
  return (
    <div className="flex items-center gap-1">
      {[1,2,3,4,5].map(i => (
        <span key={i}>
          {i <= Math.floor(r)
            ? <StarSolid className={`${cls} text-amber-400`} />
            : i === Math.ceil(r) && r % 1 >= 0.5
            ? <StarSolid className={`${cls} text-amber-400 opacity-50`} />
            : <StarIcon className={`${cls} text-obsidian-600`} />
          }
        </span>
      ))}
      {showNum && <span className="text-sm font-semibold text-obsidian-200 ml-1">{r}</span>}
    </div>
  )
}

// ─── Rating Bar ───────────────────────────────────────────
function RatingBar({ label, pct }) {
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="text-obsidian-400 w-4 text-right">{label}★</span>
      <div className="flex-1 h-2 bg-obsidian-800 rounded-full overflow-hidden">
        <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-obsidian-500 w-8">{Math.round(pct)}%</span>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────
export default function ProductDetailPage() {
  const { id }         = useParams()
  const navigate       = useNavigate()
  const { addToCart }  = useCart()
  const { isLoggedIn, openLogin } = useAuth()

  const product = allProducts.find(p => p.id === parseInt(id))
  const [qty,        setQty]        = useState(1)
  const [wishlisted, setWishlisted] = useState(false)
  const [adding,     setAdding]     = useState(false)
  const [added,      setAdded]      = useState(false)
  const [showAllRev, setShowAllRev] = useState(false)
  const [specOpen,   setSpecOpen]   = useState(true)
  const [activeTab,  setActiveTab]  = useState('specs') // specs | reviews

  useEffect(() => { window.scrollTo(0, 0) }, [id])

  if (!product) return (
    <div className="pt-32 text-center">
      <p className="text-obsidian-400 text-lg">Product nahi mila</p>
      <Link to="/products" className="btn-primary mt-6 inline-flex">← Products Dekho</Link>
    </div>
  )

  const reviews     = generateReviews(product.id, product.rating)
  const shown       = showAllRev ? reviews : reviews.slice(0, 4)
  const related     = allProducts.filter(p => p.category === product.category && p.id !== product.id).slice(0, 8)
  const discount    = product.originalPrice
    ? Math.round((1 - parseFloat(product.price) / parseFloat(product.originalPrice)) * 100)
    : null

  // Rating distribution
  const dist = { 5:0, 4:0, 3:0, 2:0, 1:0 }
  reviews.forEach(r => dist[r.rating]++)
  const total = reviews.length

  const handleAddCart = async () => {
    setAdding(true)
    await addToCart({ ...product, price: parseFloat(product.price) }, qty)
    setAdding(false); setAdded(true)
    setTimeout(() => setAdded(false), 2500)
  }

  const handleBuyNow = () => {
    if (!isLoggedIn) { openLogin(); return }
    navigate('/checkout', { state: { buyNow: { product, quantity: qty, price: parseFloat(product.price), name: product.name, image: product.image } } })
  }

  return (
    <div className="pt-20 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-8">

        {/* ── Breadcrumb ── */}
        <nav className="flex items-center gap-1.5 text-xs text-obsidian-500 py-4 flex-wrap">
          <Link to="/" className="hover:text-amber-400 transition-colors">Home</Link>
          <ChevronRightIcon className="w-3 h-3" />
          <Link to="/products" className="hover:text-amber-400 transition-colors">Products</Link>
          <ChevronRightIcon className="w-3 h-3" />
          <button onClick={() => navigate('/products')} className="hover:text-amber-400 transition-colors">{product.category}</button>
          <ChevronRightIcon className="w-3 h-3" />
          <span className="text-obsidian-300 truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* ── Main Product Section ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">

          {/* LEFT: Image */}
          <div className="lg:col-span-4 xl:col-span-4">
            <div className="sticky top-24">
              <div className="relative bg-obsidian-800/40 border border-obsidian-700/50 rounded-2xl overflow-hidden aspect-square">
                {/* Badges */}
                {product.badge && (
                  <span className={`absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-xs font-bold ${
                    product.badge === 'Sale'    ? 'bg-red-500 text-white' :
                    product.badge === 'New'     ? 'bg-amber-400 text-obsidian-950' :
                    product.badge === 'Hot'     ? 'bg-orange-500 text-white' :
                    product.badge === 'Limited' ? 'bg-violet-500 text-white' : 'bg-obsidian-700 text-obsidian-200'
                  }`}>{product.badge}</span>
                )}
                {!product.inStock && (
                  <div className="absolute inset-0 bg-obsidian-950/70 z-20 flex items-center justify-center">
                    <span className="text-obsidian-300 font-bold text-xl bg-obsidian-800/80 px-6 py-3 rounded-xl">Out of Stock</span>
                  </div>
                )}
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={e => e.target.src = 'https://placehold.co/600x600/1a1a2e/fbbf24?text=Product'}
                />
                {discount && (
                  <div className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-2.5 py-1.5 rounded-xl">
                    -{discount}% OFF
                  </div>
                )}
              </div>
              {/* Wishlist + Share */}
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => setWishlisted(!wishlisted)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-all ${
                    wishlisted ? 'bg-red-500/10 border-red-500/40 text-red-400' : 'border-obsidian-700 text-obsidian-400 hover:border-obsidian-500'
                  }`}>
                  {wishlisted ? <HeartSolid className="w-4 h-4 text-red-400" /> : <HeartIcon className="w-4 h-4" />}
                  {wishlisted ? 'Wishlisted' : 'Wishlist'}
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-obsidian-700 text-obsidian-400 hover:border-obsidian-500 text-sm font-medium transition-all">
                  <ShareIcon className="w-4 h-4" />
                  Share
                </button>
              </div>
            </div>
          </div>

          {/* MIDDLE: Details */}
          <div className="lg:col-span-5 xl:col-span-5">
            {/* Brand + Name */}
            <p className="text-xs text-amber-400 font-semibold uppercase tracking-widest mb-2">{product.brand}</p>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-obsidian-50 leading-snug mb-3">{product.name}</h1>

            {/* Rating row */}
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <div className="flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/25 px-3 py-1.5 rounded-lg">
                <span className="text-sm font-bold text-emerald-400">{product.rating}</span>
                <StarSolid className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="text-obsidian-500 text-sm">{total} ratings &amp; {Math.floor(total * 0.6)} reviews</span>
              <span className="text-xs bg-obsidian-800 text-obsidian-400 px-2 py-1 rounded-full">{product.category}</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-1 flex-wrap">
              <span className="text-3xl font-bold text-obsidian-50">₹{parseInt(product.price).toLocaleString('en-IN')}</span>
              {product.originalPrice && (
                <>
                  <span className="text-lg text-obsidian-500 line-through">₹{parseInt(product.originalPrice).toLocaleString('en-IN')}</span>
                  <span className="text-sm font-bold text-red-400">{discount}% off</span>
                </>
              )}
            </div>
            {product.inStock && <p className="text-xs text-emerald-400 font-medium mb-4">✓ Inclusive of all taxes</p>}

            {/* Availability */}
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-semibold mb-6 ${
              product.inStock ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
            }`}>
              {product.inStock ? <><CheckCircleIcon className="w-4 h-4" />In Stock — Ready to Ship</> : <><XMarkIcon className="w-4 h-4" />Out of Stock</>}
            </div>

            {/* Description */}
            <p className="text-obsidian-300 leading-relaxed text-sm mb-6">{product.description}</p>

            {/* Highlights (from specs) */}
            {product.specs && (
              <div className="mb-6">
                <p className="text-xs font-semibold text-obsidian-500 uppercase tracking-wider mb-3">Key Highlights</p>
                <div className="grid grid-cols-2 gap-2">
                  {product.specs.slice(0, 4).map((s, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs bg-obsidian-800/40 border border-obsidian-700/50 rounded-xl p-3">
                      <CheckCircleIcon className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span className="text-obsidian-300"><span className="text-obsidian-500">{s.k}:</span> {s.v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Specs + Reviews tabs */}
            <div className="border-t border-obsidian-800 pt-5">
              <div className="flex gap-1 mb-5 bg-obsidian-800/40 p-1 rounded-xl">
                {['specs', 'reviews'].map(t => (
                  <button key={t} onClick={() => setActiveTab(t)}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-semibold capitalize transition-all ${
                      activeTab === t ? 'bg-amber-400 text-obsidian-950' : 'text-obsidian-400 hover:text-obsidian-200'
                    }`}>
                    {t === 'reviews' ? `Reviews (${total})` : 'Specifications'}
                  </button>
                ))}
              </div>

              {/* Specs Tab */}
              {activeTab === 'specs' && product.specs && (
                <div className="space-y-2">
                  {product.specs.map((s, i) => (
                    <div key={i} className="flex items-center justify-between py-2.5 border-b border-obsidian-800/60 last:border-0">
                      <span className="text-sm text-obsidian-500">{s.k}</span>
                      <span className="text-sm font-medium text-obsidian-100">{s.v}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Reviews Tab */}
              {activeTab === 'reviews' && (
                <div>
                  {/* Rating summary */}
                  <div className="flex gap-6 mb-6 p-4 bg-obsidian-800/30 rounded-2xl">
                    <div className="text-center flex-shrink-0">
                      <p className="text-5xl font-bold text-obsidian-50">{product.rating}</p>
                      <Stars rating={product.rating} size="md" />
                      <p className="text-xs text-obsidian-500 mt-1">{total} Ratings</p>
                    </div>
                    <div className="flex-1 space-y-1.5">
                      {[5,4,3,2,1].map(n => (
                        <RatingBar key={n} label={n} pct={(dist[n] / total) * 100} />
                      ))}
                    </div>
                  </div>

                  {/* Individual reviews */}
                  <div className="space-y-4">
                    {shown.map(r => (
                      <div key={r.id} className="p-4 bg-obsidian-800/20 border border-obsidian-700/40 rounded-2xl">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400/30 to-amber-600/30 flex items-center justify-center text-xs font-bold text-amber-400 flex-shrink-0">
                              {r.name[0]}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-obsidian-200">{r.name}</p>
                              <Stars rating={r.rating} size="sm" />
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-xs text-obsidian-600">{r.date}</p>
                            {r.verified && <span className="text-[10px] text-emerald-500 font-medium">✓ Verified Purchase</span>}
                          </div>
                        </div>
                        <p className="text-sm text-obsidian-300 leading-relaxed">{r.text}</p>
                        <div className="flex items-center gap-3 mt-2.5">
                          <button className="text-xs text-obsidian-500 hover:text-obsidian-300 flex items-center gap-1 transition-colors">
                            👍 Helpful ({r.helpful})
                          </button>
                          <button className="text-xs text-obsidian-600 hover:text-obsidian-400 flex items-center gap-1 transition-colors">
                            <FlagIcon className="w-3 h-3" /> Report
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {reviews.length > 4 && (
                    <button onClick={() => setShowAllRev(!showAllRev)}
                      className="w-full mt-4 py-3 rounded-xl border border-obsidian-700 text-sm text-obsidian-400 hover:border-obsidian-500 hover:text-obsidian-200 transition-all flex items-center justify-center gap-2">
                      {showAllRev ? <><ChevronUpIcon className="w-4 h-4" /> Kam Dikhao</> : <><ChevronDownIcon className="w-4 h-4" /> Sab {reviews.length} Reviews Dekho</>}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Buy Box */}
          <div className="lg:col-span-3 xl:col-span-3">
            <div className="sticky top-24 card-glass p-5 space-y-4">
              {/* Price */}
              <div>
                <p className="text-2xl font-bold text-obsidian-50">₹{parseInt(product.price).toLocaleString('en-IN')}</p>
                {product.originalPrice && (
                  <p className="text-sm text-obsidian-500 line-through">₹{parseInt(product.originalPrice).toLocaleString('en-IN')}</p>
                )}
              </div>

              {/* Delivery info */}
              <div className="space-y-2.5 py-3 border-y border-obsidian-800">
                <div className="flex items-start gap-2.5 text-xs">
                  <TruckIcon className="w-4 h-4 text-obsidian-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="text-obsidian-300 font-medium">Free Delivery</span>
                    <span className="text-obsidian-500"> on orders above ₹499</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-xs">
                  <ShieldCheckIcon className="w-4 h-4 text-obsidian-500 flex-shrink-0 mt-0.5" />
                  <span className="text-obsidian-300">1 Year <span className="font-medium">Warranty</span></span>
                </div>
                <div className="flex items-start gap-2.5 text-xs">
                  <ArrowPathIcon className="w-4 h-4 text-obsidian-500 flex-shrink-0 mt-0.5" />
                  <span className="text-obsidian-300">7 Days Easy <span className="font-medium">Returns</span></span>
                </div>
              </div>

              {/* Qty */}
              <div>
                <p className="text-xs text-obsidian-500 uppercase tracking-wider font-medium mb-2">Quantity</p>
                <div className="flex items-center gap-0 border border-obsidian-700 rounded-xl overflow-hidden w-fit">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-obsidian-400 hover:bg-obsidian-800 hover:text-obsidian-100 transition-colors text-lg font-bold">−</button>
                  <span className="w-10 h-10 flex items-center justify-center text-obsidian-100 font-semibold border-x border-obsidian-700">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(10, q + 1))}
                    className="w-10 h-10 flex items-center justify-center text-obsidian-400 hover:bg-obsidian-800 hover:text-obsidian-100 transition-colors text-lg font-bold">+</button>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col gap-3">
                <button onClick={handleAddCart} disabled={!product.inStock || adding}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold transition-all ${
                    added
                      ? 'bg-emerald-500 text-white'
                      : !product.inStock
                      ? 'bg-obsidian-800 text-obsidian-600 cursor-not-allowed'
                      : 'bg-obsidian-700 hover:bg-obsidian-600 text-obsidian-100 border border-obsidian-600'
                  }`}>
                  {adding ? <div className="w-4 h-4 border-2 border-obsidian-400 border-t-white rounded-full animate-spin" />
                    : added ? <><CheckCircleIcon className="w-4 h-4" />Cart mein add ho gaya!</>
                    : <><ShoppingBagIcon className="w-4 h-4" />Add to Cart</>
                  }
                </button>

                <button onClick={handleBuyNow} disabled={!product.inStock}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold bg-amber-400 hover:bg-amber-300 text-obsidian-950 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  <BoltIcon className="w-4 h-4" />
                  Buy Now — {qty > 1 ? `₹${(parseInt(product.price) * qty).toLocaleString('en-IN')}` : `₹${parseInt(product.price).toLocaleString('en-IN')}`}
                </button>
              </div>

              {/* COD note */}
              <p className="text-[11px] text-obsidian-600 text-center">
                💵 Cash on Delivery available &nbsp;·&nbsp; 🔒 Secure Payment
              </p>
            </div>
          </div>
        </div>

        {/* ── Delivery & Services Banner ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-12">
          {[
            { icon: TruckIcon,       label: 'Free Delivery',     sub: 'On orders ₹499+' },
            { icon: ArrowPathIcon,   label: '7-Day Returns',     sub: 'Easy return policy' },
            { icon: ShieldCheckIcon, label: '100% Genuine',      sub: 'Certified products' },
            { icon: CheckCircleIcon, label: 'Secure Payment',    sub: 'UPI / Card / COD' },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="flex items-center gap-3 p-4 card-glass rounded-2xl">
              <div className="w-9 h-9 rounded-xl bg-amber-400/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <p className="text-xs font-semibold text-obsidian-200">{label}</p>
                <p className="text-[10px] text-obsidian-500">{sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Related Products ── */}
        {related.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-obsidian-50">
                  Similar <span className="text-amber-400">{product.category}</span> Products
                </h2>
                <p className="text-obsidian-500 text-sm mt-0.5">Aur bhi options dekho</p>
              </div>
              <Link to="/products" className="text-sm text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors">
                Sab Dekho <ChevronRightIcon className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
