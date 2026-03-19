import { useState } from 'react'
import { EnvelopeIcon, ArrowRightIcon, CheckCircleIcon } from '@heroicons/react/24/outline'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSubmitted(true)
    }, 1200)
  }

  return (
    <section className="py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-obsidian-800 via-obsidian-900 to-obsidian-950 border border-obsidian-700/50 p-10 md:p-16 text-center">
          {/* Decorative glows */}
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-amber-400/8 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-coral-500/8 rounded-full blur-[80px] pointer-events-none" />

          {/* Grid texture */}
          <div
            className="absolute inset-0 opacity-[0.02] pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle, rgba(251,191,36,0.6) 1px, transparent 1px)`,
              backgroundSize: '28px 28px',
            }}
          />

          <div className="relative z-10">
            {/* Icon */}
            <div className="w-14 h-14 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center mx-auto mb-6">
              <EnvelopeIcon className="w-6 h-6 text-amber-400" />
            </div>

            <h2 className="section-title mb-4 text-center">
              Be the First to Know
            </h2>
            <p className="section-subtitle mx-auto mb-10 text-obsidian-400 text-center">
              Subscribe to our newsletter and get exclusive access to new arrivals,
              secret sales, and curated picks before anyone else.
            </p>

            {submitted ? (
              <div className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <CheckCircleIcon className="w-5 h-5" />
                <span className="font-medium">You're in! Welcome to the inner circle.</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
              >
                <div className="flex-1 relative">
                  <EnvelopeIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-obsidian-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="input-field pl-10"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex-shrink-0 justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
                  ) : (
                    <>
                      Subscribe
                      <ArrowRightIcon className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            <p className="mt-4 text-xs text-obsidian-600">
              No spam, ever. Unsubscribe at any time. We respect your privacy.
            </p>

            {/* Perk pills */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
              {['Early Access Drops', 'Exclusive Deals', 'Style Guides', 'VIP Events'].map((perk, i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1.5 rounded-full border border-obsidian-700 text-obsidian-400"
                >
                  ✦ {perk}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
