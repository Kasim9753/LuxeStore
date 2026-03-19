import { Link } from 'react-router-dom'
import { SparklesIcon } from '@heroicons/react/24/outline'

const footerLinks = {
  Shop: [
    { label: 'All Products', to: '/products' },
    { label: 'New Arrivals', to: '/products' },
    { label: 'Best Sellers', to: '/products' },
    { label: 'Sale', to: '/products' },
  ],
  Company: [
    { label: 'About Us', to: '/about' },
    { label: 'Careers', to: '/about' },
    { label: 'Press', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],
  Support: [
    { label: 'Help Center', to: '/contact' },
    { label: 'Shipping Info', to: '/contact' },
    { label: 'Returns', to: '/contact' },
    { label: 'Track Order', to: '/contact' },
  ],
  Legal: [
    { label: 'Privacy Policy', to: '/' },
    { label: 'Terms of Service', to: '/' },
    { label: 'Cookie Policy', to: '/' },
    { label: 'Accessibility', to: '/' },
  ],
}

const socials = [
  { label: 'X', href: '#', icon: 'X' },
  { label: 'IG', href: '#', icon: '◎' },
  { label: 'YT', href: '#', icon: '▷' },
  { label: 'LI', href: '#', icon: 'in' },
]

export default function Footer() {
  return (
    <footer className="border-t border-obsidian-800/60">
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-10 mb-16">
          {/* Brand Column */}
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-coral-500 flex items-center justify-center">
                <SparklesIcon className="w-4 h-4 text-obsidian-950" />
              </div>
              <span className="font-display font-bold text-xl text-obsidian-50">
                Luxe<span className="text-amber-400">Store</span>
              </span>
            </Link>
            <p className="text-sm text-obsidian-500 leading-relaxed mb-6 max-w-xs">
              Curated premium products at the intersection of design and function.
              Elevating everyday life, one object at a time.
            </p>
            {/* Social Icons */}
            <div className="flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  className="w-9 h-9 rounded-full border border-obsidian-700 flex items-center justify-center text-xs font-bold text-obsidian-400 hover:text-amber-400 hover:border-amber-400/50 transition-all duration-200"
                  aria-label={s.label}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-xs font-semibold text-obsidian-300 tracking-widest uppercase mb-5">
                {category}
              </h4>
              <ul className="flex flex-col gap-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-obsidian-500 hover:text-obsidian-200 transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-obsidian-800/50 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-obsidian-600">
          <span>© 2026 LuxeStore. All rights reserved.</span>
          <div className="flex items-center gap-6">
            <span>Made with ♥ for premium seekers</span>
            <div className="flex items-center gap-2">
              {['Visa', 'MC', 'PayPal', 'Apple Pay'].map((p) => (
                <span key={p} className="px-2 py-1 rounded border border-obsidian-800 text-obsidian-600 text-[10px]">
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
