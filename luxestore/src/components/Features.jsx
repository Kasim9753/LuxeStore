import {
  BoltIcon,
  ShieldCheckIcon,
  TruckIcon,
  SparklesIcon,
  ArrowPathIcon,
  HeartIcon,
} from '@heroicons/react/24/outline'

const features = [
  {
    icon: SparklesIcon,
    title: 'Curated Excellence',
    desc: 'Every product is hand-selected by our team of experts to ensure it meets our uncompromising standards for quality and design.',
    gradient: 'from-amber-400/10 to-amber-400/5',
    iconColor: 'text-amber-400',
    iconBg: 'bg-amber-400/10',
  },
  {
    icon: TruckIcon,
    title: 'Lightning Delivery',
    desc: 'Same-day dispatch on all in-stock items. Track your order in real-time and receive it at your doorstep in record time.',
    gradient: 'from-blue-400/10 to-blue-400/5',
    iconColor: 'text-blue-400',
    iconBg: 'bg-blue-400/10',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Lifetime Guarantee',
    desc: 'Shop with absolute confidence. Every product comes with our lifetime guarantee — if it breaks, we replace it. No questions asked.',
    gradient: 'from-emerald-400/10 to-emerald-400/5',
    iconColor: 'text-emerald-400',
    iconBg: 'bg-emerald-400/10',
  },
  {
    icon: BoltIcon,
    title: 'Seamless Experience',
    desc: 'From browsing to unboxing, we obsess over every touchpoint. Checkout in seconds, track in real-time, unbox with delight.',
    gradient: 'from-violet-400/10 to-violet-400/5',
    iconColor: 'text-violet-400',
    iconBg: 'bg-violet-400/10',
  },
  {
    icon: ArrowPathIcon,
    title: 'Hassle-Free Returns',
    desc: '30-day no-hassle returns. Didn\'t fall in love with it? Send it back and we\'ll issue a full refund within 48 hours.',
    gradient: 'from-coral-400/10 to-coral-400/5',
    iconColor: 'text-coral-400',
    iconBg: 'bg-coral-400/10',
  },
  {
    icon: HeartIcon,
    title: 'Loyal Rewards',
    desc: 'Every purchase earns you points. Redeem them for exclusive discounts, early access to drops, and VIP member perks.',
    gradient: 'from-pink-400/10 to-pink-400/5',
    iconColor: 'text-pink-400',
    iconBg: 'bg-pink-400/10',
  },
]

export default function Features() {
  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[400px] bg-obsidian-800/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-8">
        {/* Section Header */}
        <div className="text-center mb-16 md:mb-20">
          <span className="inline-block text-xs font-medium text-amber-400 tracking-widest uppercase mb-4 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20">
            Why LuxeStore
          </span>
          <h2 className="section-title mb-4">
            Built Around <span className="text-amber-400">You</span>
          </h2>
          <p className="section-subtitle mx-auto text-obsidian-400">
            We rethought every aspect of the shopping experience from the ground up.
            The result? Something you'll never want to leave.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, i) => {
            const Icon = feature.icon
            return (
              <div
                key={i}
                className={`card-glass p-7 bg-gradient-to-br ${feature.gradient} group`}
              >
                <div className={`w-11 h-11 rounded-xl ${feature.iconBg} flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110`}>
                  <Icon className={`w-5 h-5 ${feature.iconColor}`} />
                </div>
                <h3 className="font-display text-lg font-semibold text-obsidian-50 mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm text-obsidian-400 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            )
          })}
        </div>

        {/* Bottom Stats Bar */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-px bg-obsidian-800/50 rounded-2xl overflow-hidden border border-obsidian-800/50">
          {[
            { value: '12K+', label: 'Happy Customers' },
            { value: '500+', label: 'Premium Products' },
            { value: '4.9★', label: 'Average Rating' },
            { value: '99%', label: 'Satisfaction Rate' },
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-obsidian-900/60 px-8 py-7 flex flex-col items-center gap-1 hover:bg-obsidian-800/60 transition-colors duration-200"
            >
              <span className="font-display text-3xl font-bold text-amber-400">{stat.value}</span>
              <span className="text-xs text-obsidian-400 text-center">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
