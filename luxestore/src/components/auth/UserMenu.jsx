import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  UserCircleIcon,
  ShoppingBagIcon,
  HeartIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline'
import { useAuth } from '../../context/AuthContext'

export default function UserMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen]  = useState(false)
  const ref              = useRef(null)

  // Bahar click karne pe band karo
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const menuItems = [
    { icon: UserCircleIcon,            label: 'Mera Profile',   to: '/profile' },
    { icon: ShoppingBagIcon,           label: 'Mere Orders',    to: '/orders' },
    { icon: HeartIcon,                 label: 'Wishlist',       to: '/wishlist' },
    { icon: Cog6ToothIcon,             label: 'Settings',       to: '/settings' },
  ]

  return (
    <div className="relative" ref={ref}>
      {/* Avatar Button */}
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 group"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-coral-500 flex items-center justify-center text-xs font-bold text-obsidian-950 flex-shrink-0">
          {initials}
        </div>
        <span className="hidden md:block text-sm font-medium text-obsidian-200 group-hover:text-obsidian-50 transition-colors max-w-[100px] truncate">
          {user?.name?.split(' ')[0]}
        </span>
        <ChevronDownIcon className={`hidden md:block w-3.5 h-3.5 text-obsidian-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-obsidian-900 border border-obsidian-700/60 rounded-2xl overflow-hidden shadow-2xl z-50 animate-fade-up">
          {/* User Info */}
          <div className="px-4 py-3.5 border-b border-obsidian-800">
            <p className="text-sm font-semibold text-obsidian-100 truncate">{user?.name}</p>
            <p className="text-xs text-obsidian-500 truncate mt-0.5">{user?.email}</p>
            {user?.role === 'admin' && (
              <span className="inline-block mt-1.5 text-[10px] font-semibold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Admin
              </span>
            )}
          </div>

          {/* Menu Items */}
          <div className="py-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-obsidian-300 hover:text-obsidian-50 hover:bg-obsidian-800/60 transition-all duration-150"
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {item.label}
                </Link>
              )
            })}
          </div>

          {/* Logout */}
          <div className="border-t border-obsidian-800 py-1.5">
            <button
              onClick={() => { logout(); setOpen(false) }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-coral-400 hover:text-coral-300 hover:bg-coral-500/5 transition-all duration-150"
            >
              <ArrowRightOnRectangleIcon className="w-4 h-4 flex-shrink-0" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
