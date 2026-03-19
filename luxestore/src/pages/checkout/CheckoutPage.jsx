import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  TruckIcon, ShoppingBagIcon, ChevronRightIcon,
  CheckCircleIcon, MapPinIcon,
} from '@heroicons/react/24/outline'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import PaymentSelector from '../../components/checkout/PaymentSelector'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const STEPS = ['Delivery', 'Payment', 'Done']

export default function CheckoutPage() {
  const navigate    = useNavigate()
  const location    = useLocation()
  const { user, token } = useAuth()
  const { items, subtotal, shipping: cartShipping, tax: cartTax, total: cartTotal, clearCart } = useCart()

  const buyNowItem    = location.state?.buyNow || null
  const checkoutItems = buyNowItem ? [buyNowItem] : items

  const [step,        setStep]        = useState(0)
  const [orderId,     setOrderId]     = useState(null)
  const [orderNumber, setOrderNumber] = useState(null)
  const [payMethod,   setPayMethod]   = useState('cod') // default COD

  const [address, setAddress] = useState({
    name:    user?.name  || '',
    street:  '',
    city:    '',
    state:   '',
    zip:     '',
    country: 'India',
    phone:   user?.phone || '',
  })
  const [addrErrors, setAddrErrors] = useState({})

  // Pricing
  const sub      = buyNowItem
    ? parseFloat(buyNowItem.price) * (buyNowItem.quantity || 1)
    : subtotal
  const shipCost  = sub >= 499 ? 0 : 49        // Free shipping above ₹499
  const taxAmt    = Math.round(sub * 0.18 * 100) / 100  // 18% GST
  const grandTotal = Math.round((sub + shipCost + taxAmt) * 100) / 100

  useEffect(() => {
    if (checkoutItems.length === 0) navigate('/products')
  }, [])

  const validate = () => {
    const e = {}
    if (!address.name.trim())   e.name   = 'Naam zaroori hai'
    if (!address.street.trim()) e.street = 'Address zaroori hai'
    if (!address.city.trim())   e.city   = 'City zaroori hai'
    if (!address.state.trim())  e.state  = 'State zaroori hai'
    if (!address.zip.trim())    e.zip    = 'PIN code zaroori hai'
    else if (!/^\d{6}$/.test(address.zip)) e.zip = '6 digit PIN code likho'
    if (!address.phone.trim())  e.phone  = 'Phone number zaroori hai'
    setAddrErrors(e)
    return Object.keys(e).length === 0
  }

  const handleAddressNext = () => {
    if (validate()) setStep(1)
  }

  // Called by PaymentSelector when payment is done
  const handlePaymentSuccess = ({ paymentIntentId, oid, onum, method }) => {
    setOrderId(oid)
    setOrderNumber(onum)
    if (!buyNowItem) clearCart()
    setStep(2)
  }

  const update = (field, val) => {
    setAddress(p => ({ ...p, [field]: val }))
    if (addrErrors[field]) setAddrErrors(p => ({ ...p, [field]: '' }))
  }

  // ─── ORDER SUMMARY SIDEBAR ─────────────────────────────
  const OrderSummary = () => (
    <div className="card-glass p-6 sticky top-28">
      <h3 className="font-display text-lg font-bold text-obsidian-100 mb-5 flex items-center gap-2">
        <ShoppingBagIcon className="w-4 h-4 text-amber-400" />
        Order Summary
      </h3>

      <div className="flex flex-col gap-3 mb-5 max-h-56 overflow-y-auto pr-1">
        {checkoutItems.map((item, i) => {
          const p     = item.product || item
          const name  = p?.name  || item.name  || 'Product'
          const price = parseFloat(item.price || p?.price || 0)
          const emoji = p?.emoji || item.emoji || '🛍️'
          const qty   = item.quantity || 1
          return (
            <div key={i} className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-obsidian-800 flex items-center justify-center text-2xl flex-shrink-0">
                {p?.images?.[0]?.url
                  ? <img src={p.images[0].url} alt={name} className="w-full h-full object-cover rounded-xl" />
                  : emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-obsidian-200 truncate">{name}</p>
                <p className="text-xs text-obsidian-500">Qty: {qty}</p>
              </div>
              <p className="text-sm font-bold text-obsidian-100 flex-shrink-0">
                ₹{(price * qty).toFixed(0)}
              </p>
            </div>
          )
        })}
      </div>

      <div className="border-t border-obsidian-800 pt-4 space-y-2.5 text-sm">
        <div className="flex justify-between text-obsidian-400">
          <span>Subtotal</span><span>₹{sub.toFixed(0)}</span>
        </div>
        <div className="flex justify-between text-obsidian-400">
          <span>Delivery</span>
          <span className={shipCost === 0 ? 'text-emerald-400 font-medium' : ''}>
            {shipCost === 0 ? 'Free 🎉' : `₹${shipCost}`}
          </span>
        </div>
        <div className="flex justify-between text-obsidian-400">
          <span>GST (18%)</span><span>₹{taxAmt.toFixed(0)}</span>
        </div>
        <div className="flex justify-between font-bold text-obsidian-50 text-base pt-2.5 border-t border-obsidian-800">
          <span>Total</span>
          <span className="text-amber-400">₹{grandTotal.toFixed(0)}</span>
        </div>
      </div>

      {sub < 499 && (
        <div className="mt-4 p-3 rounded-xl bg-amber-400/5 border border-amber-400/20">
          <p className="text-xs text-amber-400">
            ₹{(499 - sub).toFixed(0)} aur add karo — free delivery milegi!
          </p>
          <div className="mt-1.5 h-1 bg-obsidian-800 rounded-full overflow-hidden">
            <div className="h-full bg-amber-400 rounded-full" style={{ width: `${Math.min(sub / 499 * 100, 100)}%` }} />
          </div>
        </div>
      )}

      <div className="mt-5 space-y-2">
        {['🔒 100% Secure Payments', '📦 Easy 30-day Returns', '🚚 Fast Delivery'].map(b => (
          <p key={b} className="text-xs text-obsidian-600">{b}</p>
        ))}
      </div>
    </div>
  )

  // ─── SUCCESS SCREEN ────────────────────────────────────
  if (step === 2) return (
    <div className="pt-24 pb-20 min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-5 text-center">
        <div className="w-24 h-24 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center mx-auto mb-6">
          <CheckCircleIcon className="w-12 h-12 text-emerald-400" />
        </div>
        <h1 className="font-display text-3xl font-bold text-obsidian-50 mb-3">
          {payMethod === 'cod' ? 'Order Place Ho Gaya! 🎉' : 'Payment Success! 🎉'}
        </h1>
        <div className="card-glass p-5 mb-6 text-left space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-obsidian-400">Order Number</span>
            <span className="text-amber-400 font-bold font-mono">{orderNumber || 'LX-000001'}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-obsidian-400">Payment</span>
            <span className="text-obsidian-200 font-medium">
              {payMethod === 'cod' ? '💵 Cash on Delivery' : payMethod === 'upi' ? '📱 UPI / PhonePe' : '💳 Card'}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-obsidian-400">Total</span>
            <span className="text-obsidian-200 font-bold">₹{grandTotal.toFixed(0)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-obsidian-400">Delivery to</span>
            <span className="text-obsidian-200">{address.city}, {address.state}</span>
          </div>
        </div>
        <p className="text-obsidian-500 text-sm mb-8">
          {payMethod === 'cod'
            ? 'Delivery ke waqt cash ready rakhna. 3-5 working days mein aayega.'
            : 'Confirmation email bhej diya gaya hai aapke inbox mein.'}
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <button onClick={() => navigate('/orders')} className="btn-primary py-3 px-7">
            Track Order →
          </button>
          <button onClick={() => navigate('/products')} className="btn-outline py-3 px-7">
            Aur Shopping Karo
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="max-w-6xl mx-auto px-5 md:px-8">

        {/* Steps */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 text-sm font-medium ${
                i === step ? 'text-amber-400' : i < step ? 'text-emerald-400' : 'text-obsidian-600'
              }`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                  i === step  ? 'border-amber-400 bg-amber-400/10 text-amber-400' :
                  i < step    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' :
                                'border-obsidian-700 text-obsidian-600'
                }`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className="hidden sm:block">{s}</span>
              </div>
              {i < STEPS.length - 1 && <ChevronRightIcon className="w-4 h-4 text-obsidian-700" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3">

            {/* ── STEP 0: DELIVERY ADDRESS ── */}
            {step === 0 && (
              <div className="card-glass p-7">
                <h2 className="font-display text-xl font-bold text-obsidian-50 mb-6 flex items-center gap-2">
                  <MapPinIcon className="w-5 h-5 text-amber-400" />
                  Delivery Address
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: 'name',   label: 'Poora Naam',        ph: 'Kasim Sheikh',       col: 2 },
                    { key: 'phone',  label: 'Mobile Number',      ph: '+91 9876543210',     col: 2 },
                    { key: 'street', label: 'Gali / Mohalla / Flat No.', ph: 'House No. 12, Main Street', col: 2 },
                    { key: 'city',   label: 'Shehar (City)',      ph: 'Mumbai',             col: 1 },
                    { key: 'state',  label: 'Rajya (State)',      ph: 'Maharashtra',        col: 1 },
                    { key: 'zip',    label: 'PIN Code',           ph: '400001',             col: 1 },
                    { key: 'country',label: 'Desh (Country)',     ph: 'India',              col: 1 },
                  ].map(({ key, label, ph, col }) => (
                    <div key={key} className={col === 2 ? 'sm:col-span-2' : ''}>
                      <label className="block text-xs font-medium text-obsidian-400 mb-1.5 uppercase tracking-wider">{label}</label>
                      {key === 'country' ? (
                        <select value={address.country} onChange={e => update('country', e.target.value)} className="input-field">
                          {['India','United Arab Emirates','United States','United Kingdom','Canada','Australia','Germany','Singapore'].map(c => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={key === 'phone' ? 'tel' : 'text'}
                          value={address[key]}
                          onChange={e => update(key, e.target.value)}
                          placeholder={ph}
                          className={`input-field ${addrErrors[key] ? 'border-coral-500/60' : ''}`}
                        />
                      )}
                      {addrErrors[key] && <p className="text-xs text-coral-400 mt-1">{addrErrors[key]}</p>}
                    </div>
                  ))}
                </div>
                <button onClick={handleAddressNext} className="btn-primary w-full justify-center py-4 mt-6 text-sm">
                  Payment Options Dekho →
                </button>
              </div>
            )}

            {/* ── STEP 1: PAYMENT ── */}
            {step === 1 && (
              <PaymentSelector
                amount={grandTotal}
                items={checkoutItems}
                shippingAddress={address}
                selectedMethod={payMethod}
                onMethodChange={setPayMethod}
                onSuccess={handlePaymentSuccess}
                onBack={() => setStep(0)}
              />
            )}
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-2">
            <OrderSummary />
          </div>
        </div>
      </div>
    </div>
  )
}
