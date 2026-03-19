import { ShoppingBagIcon } from '@heroicons/react/24/outline'
import { useCart } from '../../context/CartContext'

export default function CartIcon() {
  const { itemCount, openDrawer } = useCart()

  return (
    <button
      onClick={openDrawer}
      className="relative w-9 h-9 flex items-center justify-center rounded-full border border-obsidian-700 text-obsidian-400 hover:text-amber-400 hover:border-amber-400/50 transition-all duration-200"
      aria-label={`Cart - ${itemCount} items`}
    >
      <ShoppingBagIcon className="w-4 h-4" />
      {itemCount > 0 && (
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 text-obsidian-950 text-[9px] font-bold rounded-full flex items-center justify-center">
          {itemCount > 99 ? '99+' : itemCount}
        </span>
      )}
    </button>
  )
}
