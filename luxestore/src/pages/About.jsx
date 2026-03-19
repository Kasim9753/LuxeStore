import { ArrowRightIcon, SparklesIcon } from '@heroicons/react/24/outline'
import { Link } from 'react-router-dom'

const team = [
  { name: 'Sofia Andreou', role: 'Founder & CEO', avatar: 'S', color: 'from-amber-400 to-orange-500', bio: 'Former head of design at Apple. Founded LuxeStore to democratize access to premium products.' },
  { name: 'James Okafor', role: 'Head of Curation', avatar: 'J', color: 'from-violet-500 to-purple-600', bio: 'Spent 10 years as a product critic. Believes every object you own should bring you joy.' },
  { name: 'Lin Wei', role: 'Chief Technology Officer', avatar: 'L', color: 'from-emerald-400 to-teal-500', bio: 'Ex-Google engineer. Built LuxeStore\'s platform from the ground up with a focus on delight.' },
  { name: 'Priya Nair', role: 'Head of Customer Experience', avatar: 'P', color: 'from-rose-400 to-pink-500', bio: 'Obsessed with making every touchpoint perfect, from first click to unboxing.' },
]

const values = [
  { title: 'Uncompromising Quality', desc: 'We reject 92% of products submitted to us. Only the truly exceptional makes it to our shelves.', emoji: '⚡' },
  { title: 'Radical Transparency', desc: 'Honest descriptions, real reviews, and no dark patterns. We\'re allergic to marketing fluff.', emoji: '🔍' },
  { title: 'Sustainable Sourcing', desc: 'We partner with brands that care about their supply chains, workers, and the environment.', emoji: '🌿' },
  { title: 'Community First', desc: 'Our customers aren\'t just shoppers — they\'re the soul of LuxeStore. We build with them, not for them.', emoji: '🤝' },
]

const milestones = [
  { year: '2020', event: 'LuxeStore founded in a Berlin apartment with 12 products.' },
  { year: '2021', event: 'Reached 1,000 customers. Featured in Monocle Magazine.' },
  { year: '2022', event: 'Launched mobile app. Expanded to 40+ countries.' },
  { year: '2023', event: 'Series A funding. 500+ curated products in catalog.' },
  { year: '2024', event: '10,000 five-star reviews. Won Best E-Commerce UX Award.' },
  { year: '2026', event: 'Today — 12,000+ customers and growing every day.' },
]

export default function About() {
  return (
    <div className="pt-24 pb-20">
      {/* Hero */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-amber-400/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-5 md:px-8 text-center relative z-10">
          <span className="inline-block text-xs font-medium text-amber-400 tracking-widest uppercase mb-6 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20">
            Our Story
          </span>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-obsidian-50 leading-tight mb-6">
            We Believe <span className="text-amber-400">Objects Matter</span>
          </h1>
          <p className="text-obsidian-400 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto">
            LuxeStore was born from a simple frustration: too many mediocre products,
            too much noise, and too little curation. We set out to fix that.
          </p>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="py-16 bg-obsidian-900/40 border-y border-obsidian-800/50">
        <div className="max-w-5xl mx-auto px-5 md:px-8 text-center">
          <p className="font-display text-2xl md:text-3xl text-obsidian-200 leading-relaxed font-medium">
            "Our mission is to be the most <span className="text-amber-400">trusted</span> destination
            for people who believe that the objects you surround yourself with
            shape the <span className="text-amber-400">life you live</span>."
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-sm font-bold text-obsidian-950">S</div>
            <div className="text-left">
              <div className="text-sm font-semibold text-obsidian-200">Sofia Andreou</div>
              <div className="text-xs text-obsidian-500">Founder & CEO, LuxeStore</div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-medium text-amber-400 tracking-widest uppercase mb-4 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20">
              Our Values
            </span>
            <h2 className="section-title">What We Stand For</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((v, i) => (
              <div key={i} className="card-glass p-7 text-center group hover:scale-[1.02] transition-transform duration-300">
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300 inline-block">{v.emoji}</div>
                <h3 className="font-display font-semibold text-obsidian-100 mb-3 text-base">{v.title}</h3>
                <p className="text-sm text-obsidian-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16 md:py-24 bg-obsidian-900/30 border-y border-obsidian-800/50">
        <div className="max-w-4xl mx-auto px-5 md:px-8">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-medium text-amber-400 tracking-widest uppercase mb-4 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20">
              Journey
            </span>
            <h2 className="section-title">Our Story So Far</h2>
          </div>
          <div className="relative">
            <div className="absolute left-[72px] top-0 bottom-0 w-px bg-obsidian-800 hidden sm:block" />
            <div className="flex flex-col gap-8">
              {milestones.map((m, i) => (
                <div key={i} className="flex items-start gap-6 sm:gap-8 group">
                  <div className="flex-shrink-0 w-16 text-right">
                    <span className="text-sm font-bold text-amber-400">{m.year}</span>
                  </div>
                  <div className="hidden sm:flex flex-shrink-0 w-5 h-5 rounded-full bg-obsidian-800 border-2 border-obsidian-700 group-hover:border-amber-400 mt-0.5 transition-colors duration-200 items-center justify-center z-10">
                    <span className="w-1.5 h-1.5 rounded-full bg-obsidian-600 group-hover:bg-amber-400 transition-colors duration-200" />
                  </div>
                  <p className="text-sm text-obsidian-400 leading-relaxed pt-0.5 group-hover:text-obsidian-200 transition-colors duration-200">{m.event}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-medium text-amber-400 tracking-widest uppercase mb-4 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20">
              The Team
            </span>
            <h2 className="section-title">Meet the <span className="text-amber-400">Makers</span></h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {team.map((member, i) => (
              <div key={i} className="card-glass p-7 group text-center">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${member.color} flex items-center justify-center text-2xl font-bold text-white mx-auto mb-5 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  {member.avatar}
                </div>
                <h3 className="font-display font-semibold text-obsidian-100 mb-1">{member.name}</h3>
                <div className="text-xs text-amber-400/80 mb-3 font-medium">{member.role}</div>
                <p className="text-xs text-obsidian-500 leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-16">
        <div className="max-w-2xl mx-auto px-5 md:px-8 text-center">
          <h2 className="section-title mb-4">Ready to Experience It?</h2>
          <p className="text-obsidian-400 mb-8">Browse our curated collection and find something you'll love for life.</p>
          <Link to="/products" className="btn-primary text-base px-8 py-4">
            Shop the Collection
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
