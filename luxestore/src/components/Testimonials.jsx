import { StarIcon } from '@heroicons/react/24/solid'
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline'

const testimonials = [
  {
    name: 'Elena Marchetti',
    role: 'Creative Director',
    location: 'Milan, Italy',
    avatar: 'E',
    color: 'from-amber-500 to-orange-500',
    rating: 5,
    quote: 'LuxeStore completely changed how I think about online shopping. The curation is impeccable — every product feels like it was selected just for me. The unboxing experience alone is worth it.',
    product: 'Aura Wireless Headphones',
  },
  {
    name: 'Marcus Chen',
    role: 'Software Engineer',
    location: 'San Francisco, USA',
    avatar: 'M',
    color: 'from-violet-500 to-purple-600',
    rating: 5,
    quote: 'I\'ve tried dozens of online stores, but nothing compares. The product quality is exceptional, delivery was insanely fast, and when I had a tiny issue, customer support resolved it in 10 minutes.',
    product: 'Nomad Smart Watch Ultra',
  },
  {
    name: 'Aisha Okonkwo',
    role: 'Interior Designer',
    location: 'Lagos, Nigeria',
    avatar: 'A',
    color: 'from-emerald-500 to-teal-600',
    rating: 5,
    quote: 'The Lunar Desk Lamp transformed my workspace. But honestly, it\'s the entire LuxeStore experience — beautiful website, thoughtful packaging, and products that actually exceed their descriptions.',
    product: 'Lunar Desk Lamp',
  },
]

export default function Testimonials() {
  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-obsidian-900/40" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-obsidian-700 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-obsidian-700 to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-400 tracking-widest uppercase mb-4 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20">
            <ChatBubbleLeftRightIcon className="w-3.5 h-3.5" />
            Testimonials
          </div>
          <h2 className="section-title mb-4">
            Loved by <span className="text-amber-400">Thousands</span>
          </h2>
          <p className="section-subtitle mx-auto text-obsidian-400">
            Don't take our word for it. Here's what our community has to say
            about the LuxeStore experience.
          </p>
        </div>

        {/* Testimonial Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="card-glass p-7 flex flex-col gap-5 group"
            >
              {/* Stars */}
              <div className="flex gap-0.5">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <StarIcon key={j} className="w-4 h-4 text-amber-400" />
                ))}
              </div>

              {/* Quote */}
              <blockquote className="text-obsidian-300 text-sm leading-relaxed flex-1">
                "{t.quote}"
              </blockquote>

              {/* Purchased */}
              <div className="text-xs text-obsidian-600 border-t border-obsidian-800 pt-4">
                Purchased: <span className="text-obsidian-400">{t.product}</span>
              </div>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-sm font-bold text-white flex-shrink-0`}>
                  {t.avatar}
                </div>
                <div>
                  <div className="text-sm font-semibold text-obsidian-100">{t.name}</div>
                  <div className="text-xs text-obsidian-500">{t.role} · {t.location}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust badges */}
        <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-obsidian-600">
          {['Verified Reviews', 'Secure Checkout', 'SSL Encrypted', 'GDPR Compliant', 'ISO Certified'].map((badge, i) => (
            <div key={i} className="flex items-center gap-2 text-xs font-medium text-obsidian-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {badge}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
