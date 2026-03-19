import { useNavigate } from 'react-router-dom'
import { ArrowRightIcon, PlayIcon, StarIcon } from '@heroicons/react/24/solid'
import { useAuth } from '../context/AuthContext'

export default function Hero() {
  const { isLoggedIn, openLogin } = useAuth()
  const navigate = useNavigate()

  const handleExplore = () => {
    if (isLoggedIn) {
      navigate('/products')
    } else {
      openLogin()
    }
  }
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden noise-overlay">
      {/* Background Mesh */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-amber-400/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-coral-500/6 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-obsidian-800/30 rounded-full blur-[160px] pointer-events-none" />
      </div>

      {/* Grid pattern */}
      <div
        className="absolute inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(251,191,36,0.4) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(251,191,36,0.4) 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-8 text-center pt-28 pb-20">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-obsidian-800/80 border border-obsidian-700/60 text-xs text-obsidian-300 mb-8 animate-fade-in backdrop-blur-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          New Collection 2026 — Just Dropped
          <ArrowRightIcon className="w-3 h-3 text-amber-400" />
        </div>

        {/* Headline */}
        <h1
          className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-obsidian-50 leading-[1.05] tracking-tight mb-6"
          style={{ animationDelay: '0.1s', opacity: 0, animation: 'fadeUp 0.7s ease-out 0.1s forwards' }}
        >
          Crafted for
          <br />
          <span className="relative inline-block">
            <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-coral-400 bg-clip-text text-transparent">
              Those Who
            </span>
          </span>
          <br />
          <span className="text-obsidian-200">Demand More.</span>
        </h1>

        {/* Subtitle */}
        <p
          className="section-subtitle mx-auto mb-10 text-obsidian-400"
          style={{ opacity: 0, animation: 'fadeUp 0.7s ease-out 0.25s forwards' }}
        >
          Curated premium products at the intersection of design and function.
          Experience the future of shopping — elegant, effortless, extraordinary.
        </p>

        {/* CTAs */}
        <div
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
          style={{ opacity: 0, animation: 'fadeUp 0.7s ease-out 0.4s forwards' }}
        >
          <button onClick={handleExplore} className="btn-primary text-base px-8 py-4">
            Explore Collection
            <ArrowRightIcon className="w-4 h-4" />
          </button>
          <button className="btn-outline text-base px-8 py-4">
            <div className="w-8 h-8 -ml-2 rounded-full bg-obsidian-700 flex items-center justify-center">
              <PlayIcon className="w-3 h-3 text-amber-400 ml-0.5" />
            </div>
            Watch Story
          </button>
        </div>

        {/* Social proof */}
        <div
          className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-8 text-obsidian-400"
          style={{ opacity: 0, animation: 'fadeUp 0.7s ease-out 0.55s forwards' }}
        >
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {['E', 'M', 'J', 'A', 'R'].map((letter, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-obsidian-700 to-obsidian-600 border-2 border-obsidian-950 flex items-center justify-center text-xs font-semibold text-obsidian-200"
                >
                  {letter}
                </div>
              ))}
            </div>
            <div className="text-left">
              <div className="text-obsidian-200 text-sm font-medium">12,000+ customers</div>
              <div className="text-xs text-obsidian-500">trust LuxeStore</div>
            </div>
          </div>

          <div className="w-px h-8 bg-obsidian-800 hidden sm:block" />

          <div className="flex items-center gap-2">
            <div className="flex">
              {[1,2,3,4,5].map(i => (
                <StarIcon key={i} className="w-4 h-4 text-amber-400" />
              ))}
            </div>
            <span className="text-sm"><span className="text-obsidian-200 font-medium">4.9</span> / 5 rating</span>
          </div>

          <div className="w-px h-8 bg-obsidian-800 hidden sm:block" />

          <div className="text-sm">
            <span className="text-obsidian-200 font-medium">Free shipping</span> on orders over $99
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-obsidian-600">
        <span className="text-xs tracking-widest uppercase">Scroll</span>
        <div className="w-px h-12 bg-gradient-to-b from-obsidian-600 to-transparent" />
      </div>
    </section>
  )
}
