import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import logo from "../assets/logo.png";
import {
  MagnifyingGlassIcon,
  Bars3Icon,
  XMarkIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'
import UserMenu from './auth/UserMenu'
import CartIcon from './cart/CartIcon'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const { isLoggedIn, openLogin } = useAuth()
  const navigate                  = useNavigate()

  const [scrolled,    setScrolled]    = useState(false)
  const [mobileOpen,  setMobileOpen]  = useState(false)
  const [searchOpen,  setSearchOpen]  = useState(false)
  const [searchValue, setSearchValue] = useState('')

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleShopNow = () => {
    if (isLoggedIn) {
      navigate('/products')
    } else {
      openLogin()
    }
    setMobileOpen(false)
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-obsidian-950/90 backdrop-blur-lg border-b border-obsidian-800/60 py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-5 md:px-8 flex items-center justify-between gap-6">
       <Link to="/" className="flex items-center group">
  
  {/* Logo Wrapper (height control) */}
  <div className="h-12 flex items-center">
    <img
      src={logo}
      alt="LuxeStore Logo"
      className="h-full w-auto object-contain scale-125 transition-transform duration-300 group-hover:scale-110"
    />
  </div>


  {/* Optional Text (premium look) */}
  <span className="font-display font-bold text-xl tracking-tight text-obsidian-50">
    Luxe<span className="text-amber-400">Store</span>
  </span>

</Link>
        <ul className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `nav-link pb-1 ${isActive ? 'text-amber-400 after:w-full' : ''}`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <div className={`hidden md:flex items-center gap-2 overflow-hidden transition-all duration-300 ${searchOpen ? 'w-52' : 'w-9'}`}>
            {searchOpen && (
              <input
                autoFocus
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search products..."
                className="input-field py-2 text-xs"
                onBlur={() => { setSearchOpen(false); setSearchValue('') }}
              />
            )}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-full border border-obsidian-700 text-obsidian-400 hover:text-amber-400 hover:border-amber-400/50 transition-all duration-200"
            >
              <MagnifyingGlassIcon className="w-4 h-4" />
            </button>
          </div>

          {isLoggedIn ? (
            <div className="hidden md:flex items-center gap-2">
              <CartIcon />
              <UserMenu />
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <button onClick={openLogin} className="btn-outline text-xs py-2 px-4">
                Login
              </button>
              <button onClick={handleShopNow} className="btn-primary text-xs py-2.5 px-5">
                Shop Now
              </button>
            </div>
          )}

          <button
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-full border border-obsidian-700 text-obsidian-400 hover:text-amber-400 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <XMarkIcon className="w-5 h-5" /> : <Bars3Icon className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      <div className={`md:hidden overflow-hidden transition-all duration-400 ${mobileOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="bg-obsidian-950/95 backdrop-blur-lg border-t border-obsidian-800/50 px-5 py-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 input-field">
            <MagnifyingGlassIcon className="w-4 h-4 text-obsidian-500 flex-shrink-0" />
            <input type="text" placeholder="Search products..." className="bg-transparent text-sm text-obsidian-100 placeholder-obsidian-500 outline-none flex-1" />
          </div>
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `text-sm font-medium py-2 transition-colors duration-200 ${isActive ? 'text-amber-400' : 'text-obsidian-300 hover:text-obsidian-50'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {isLoggedIn ? (
            <div className="border-t border-obsidian-800 pt-4 mt-1">
              <UserMenu />
            </div>
          ) : (
            <div className="flex flex-col gap-2 mt-1">
              <button onClick={() => { openLogin(); setMobileOpen(false) }} className="btn-outline justify-center">Login</button>
              <button onClick={handleShopNow} className="btn-primary justify-center">Shop Now</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
