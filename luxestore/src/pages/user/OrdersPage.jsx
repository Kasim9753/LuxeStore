import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  ShoppingBagIcon,
  TruckIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const STATUS_CONFIG = {
  pending:    { label: 'Pending',    color: 'text-amber-400',   bg: 'bg-amber-400/10',   icon: ClockIcon },
  confirmed:  { label: 'Confirmed',  color: 'text-blue-400',    bg: 'bg-blue-400/10',    icon: CheckCircleIcon },
  processing: { label: 'Processing', color: 'text-violet-400',  bg: 'bg-violet-400/10',  icon: ClockIcon },
  shipped:    { label: 'Shipped',    color: 'text-teal-400',    bg: 'bg-teal-400/10',    icon: TruckIcon },
  delivered:  { label: 'Delivered',  color: 'text-emerald-400', bg: 'bg-emerald-400/10', icon: CheckCircleIcon },
  cancelled:  { label: 'Cancelled',  color: 'text-coral-400',   bg: 'bg-coral-400/10',   icon: XCircleIcon },
}

// Demo orders — backend connect hone tak
const DEMO_ORDERS = [
  {
    _id: 'demo1',
    orderNumber: 'LX-000001',
    status: 'delivered',
    isPaid: true,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    items: [
      { name: 'Aura Wireless Headphones', quantity: 1, price: 299, image: '' },
    ],
    pricing: { total: 322.92, shippingCost: 0, taxAmount: 23.92 },
  },
  {
    _id: 'demo2',
    orderNumber: 'LX-000002',
    status: 'shipped',
    isPaid: true,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    items: [
      { name: 'Nomad Smart Watch Ultra', quantity: 1, price: 549, image: '' },
      { name: 'Orbit Wireless Mouse',    quantity: 2, price: 89,  image: '' },
    ],
    pricing: { total: 727, shippingCost: 0, taxAmount: 0 },
  },
]

function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false)
  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
  const Icon   = status.icon

  return (
    <div className="card-glass overflow-hidden">
      {/* Header */}
      <div
        className="p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-obsidian-800/30 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-obsidian-800 flex items-center justify-center flex-shrink-0">
            <ShoppingBagIcon className="w-5 h-5 text-obsidian-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-semibold text-obsidian-100 text-sm">{order.orderNumber}</span>
              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${status.bg} ${status.color}`}>
                <Icon className="w-3 h-3" />
                {status.label}
              </span>
            </div>
            <p className="text-xs text-obsidian-500 mt-0.5">
              {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              {' · '}{order.items.length} item{order.items.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="text-right hidden sm:block">
            <p className="font-bold text-obsidian-50">${order.pricing.total.toFixed(2)}</p>
            <p className="text-xs text-obsidian-600">{order.isPaid ? 'Paid' : 'Unpaid'}</p>
          </div>
          {expanded
            ? <ChevronUpIcon className="w-4 h-4 text-obsidian-500" />
            : <ChevronDownIcon className="w-4 h-4 text-obsidian-500" />
          }
        </div>
      </div>

      {/* Expanded Items */}
      {expanded && (
        <div className="border-t border-obsidian-800 px-5 pb-5 pt-4">
          <div className="flex flex-col gap-3 mb-4">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-obsidian-800 flex items-center justify-center text-xl flex-shrink-0">
                  🛍️
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-obsidian-100 truncate">{item.name}</p>
                  <p className="text-xs text-obsidian-500">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold text-obsidian-200 flex-shrink-0">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Pricing breakdown */}
          <div className="bg-obsidian-800/40 rounded-xl p-4 text-xs space-y-1.5">
            <div className="flex justify-between text-obsidian-400">
              <span>Subtotal</span>
              <span>${(order.pricing.total - order.pricing.shippingCost - order.pricing.taxAmount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-obsidian-400">
              <span>Shipping</span>
              <span>{order.pricing.shippingCost === 0 ? 'Free' : `$${order.pricing.shippingCost}`}</span>
            </div>
            <div className="flex justify-between text-obsidian-400">
              <span>Tax</span>
              <span>${order.pricing.taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-obsidian-100 pt-1.5 border-t border-obsidian-700">
              <span>Total</span>
              <span>${order.pricing.total.toFixed(2)}</span>
            </div>
          </div>

          {order.trackingNumber && (
            <p className="text-xs text-obsidian-500 mt-3">
              Tracking: <span className="text-amber-400 font-mono">{order.trackingNumber}</span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default function OrdersPage() {
  const { token } = useAuth()
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch(`${API}/orders/my-orders`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (res.ok) {
          const data = await res.json()
          setOrders(data.data || [])
        } else {
          setOrders(DEMO_ORDERS)
        }
      } catch {
        setOrders(DEMO_ORDERS)
      } finally {
        setLoading(false)
      }
    }
    fetchOrders()
  }, [token])

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="max-w-3xl mx-auto px-5 md:px-8">

        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-obsidian-50">Mere Orders</h1>
          <p className="text-obsidian-400 mt-1 text-sm">Apne saare orders track karo</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-obsidian-700 border-t-amber-400 rounded-full animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="card-glass p-16 text-center">
            <ShoppingBagIcon className="w-12 h-12 text-obsidian-700 mx-auto mb-4" />
            <h3 className="font-display text-xl font-bold text-obsidian-300 mb-2">Abhi koi order nahi</h3>
            <p className="text-obsidian-600 text-sm mb-6">Kuch kharidoge to yahan dikhega</p>
            <a href="/products" className="btn-primary text-sm py-2.5 px-6 inline-flex">
              Shopping Shuru Karo →
            </a>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.map(order => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
