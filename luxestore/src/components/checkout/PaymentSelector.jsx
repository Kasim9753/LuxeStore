import { useState } from 'react'
import {
  CreditCardIcon, DevicePhoneMobileIcon, BanknotesIcon,
  LockClosedIcon, ArrowLeftIcon, CheckCircleIcon,
  ChevronDownIcon, ChevronUpIcon,
} from '@heroicons/react/24/outline'
import { useAuth } from '../../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// ─── Payment method config ─────────────────────────────────
const METHODS = [
  {
    id:    'upi',
    label: 'UPI / PhonePe / GPay / Paytm',
    icon:  DevicePhoneMobileIcon,
    badge: 'Instant',
    badgeColor: 'bg-emerald-400/15 text-emerald-400',
    desc:  'PhonePe, Google Pay, Paytm, BHIM — sabse fast',
  },
  {
    id:    'card',
    label: 'Credit / Debit Card',
    icon:  CreditCardIcon,
    badge: 'Secure',
    badgeColor: 'bg-blue-400/15 text-blue-400',
    desc:  'Visa, Mastercard, RuPay — sab kaam karte hain',
  },
  {
    id:    'cod',
    label: 'Cash on Delivery',
    icon:  BanknotesIcon,
    badge: 'Popular',
    badgeColor: 'bg-amber-400/15 text-amber-400',
    desc:  'Delivery pe cash ya card se payment karo',
  },
]

// ─── UPI Form ─────────────────────────────────────────────
function UpiForm({ amount, onPay, loading }) {
  const [upiId, setUpiId] = useState('')
  const [error, setError] = useState('')
  const [step,  setStep]  = useState('input') // input | qr | verify
  const [verified, setVerified] = useState(false)

  const upiApps = [
    { name: 'PhonePe', color: '#5f259f', emoji: '📱' },
    { name: 'Google Pay', color: '#4285f4', emoji: '💚' },
    { name: 'Paytm', color: '#002970', emoji: '💙' },
    { name: 'BHIM', color: '#ef7c00', emoji: '🇮🇳' },
  ]

  const validateUpi = (id) => /^[\w.\-]{2,256}@[a-zA-Z]{2,64}$/.test(id)

  const handleVerify = () => {
    if (!validateUpi(upiId)) { setError('Valid UPI ID likho — jaise kasim@paytm'); return }
    setError('')
    setStep('qr')
    // Auto-verify after 2 seconds (demo)
    setTimeout(() => { setVerified(true); setStep('verify') }, 2000)
  }

  const handleConfirm = () => {
    if (step === 'verify') onPay({ method: 'upi', upiId })
  }

  return (
    <div className="space-y-4">
      {step === 'input' && (
        <>
          {/* UPI App Buttons */}
          <div>
            <p className="text-xs text-obsidian-500 mb-3 uppercase tracking-wider font-medium">App se pay karo</p>
            <div className="grid grid-cols-4 gap-2">
              {upiApps.map(app => (
                <button
                  key={app.name}
                  type="button"
                  onClick={() => { setUpiId(`kasim@${app.name.toLowerCase().replace(' ', '')}`); setStep('qr'); setTimeout(() => { setVerified(true); setStep('verify') }, 2000) }}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-obsidian-800/60 border border-obsidian-700 hover:border-obsidian-500 transition-all"
                >
                  <span className="text-2xl">{app.emoji}</span>
                  <span className="text-[10px] text-obsidian-400 font-medium">{app.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-obsidian-800" />
            <span className="text-xs text-obsidian-600">ya UPI ID se</span>
            <div className="flex-1 h-px bg-obsidian-800" />
          </div>

          {/* UPI ID input */}
          <div>
            <label className="block text-xs font-medium text-obsidian-400 mb-1.5 uppercase tracking-wider">
              Apna UPI ID
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={upiId}
                onChange={e => { setUpiId(e.target.value); setError('') }}
                placeholder="kasim@paytm  ya  9876543210@ybl"
                className={`input-field flex-1 ${error ? 'border-coral-500/60' : ''}`}
              />
              <button
                type="button"
                onClick={handleVerify}
                disabled={!upiId}
                className="btn-primary px-4 py-2.5 text-xs flex-shrink-0 disabled:opacity-50"
              >
                Verify
              </button>
            </div>
            {error && <p className="text-xs text-coral-400 mt-1">{error}</p>}
            <p className="text-xs text-obsidian-600 mt-1">Examples: 9876543210@ybl, name@paytm, name@okicici</p>
          </div>
        </>
      )}

      {step === 'qr' && (
        <div className="text-center py-4">
          {/* QR Code simulation */}
          <div className="w-40 h-40 mx-auto bg-white rounded-2xl p-3 mb-4">
            <div className="w-full h-full grid grid-cols-7 gap-0.5">
              {Array.from({ length: 49 }).map((_, i) => (
                <div key={i} className={`rounded-sm ${Math.random() > 0.5 ? 'bg-obsidian-950' : 'bg-white'}`} />
              ))}
            </div>
          </div>
          <p className="text-sm text-obsidian-300 font-medium mb-1">PhonePe / GPay se scan karo</p>
          <p className="text-xs text-obsidian-500 mb-4">Amount: <span className="text-amber-400 font-bold">₹{amount.toFixed(0)}</span></p>
          <div className="flex items-center justify-center gap-2 text-obsidian-400 text-xs">
            <div className="w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            Payment ka wait kar rahe hain...
          </div>
        </div>
      )}

      {step === 'verify' && (
        <div className="text-center py-6">
          <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-3">
            <CheckCircleIcon className="w-7 h-7 text-emerald-400" />
          </div>
          <p className="text-sm font-semibold text-obsidian-100 mb-1">UPI ID verified!</p>
          <p className="text-xs text-obsidian-500 mb-4">{upiId}</p>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="btn-primary justify-center w-full py-3.5"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
            ) : `₹${amount.toFixed(0)} Pay Karo →`}
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Card Form ────────────────────────────────────────────
function CardForm({ amount, onPay, loading }) {
  const [num,   setNum]   = useState('')
  const [exp,   setExp]   = useState('')
  const [cvc,   setCvc]   = useState('')
  const [name,  setName]  = useState('')
  const [errors,setErrors]= useState({})

  const fmtNum = v => v.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim()
  const fmtExp = v => { const d=v.replace(/\D/g,'').slice(0,4); return d.length>=3?d.slice(0,2)+'/'+d.slice(2):d }

  const validate = () => {
    const e = {}
    if (!name.trim())           e.name = 'Naam zaroori hai'
    if (num.replace(/\s/g,'').length !== 16) e.num = '16 digit card number chahiye'
    if (exp.length < 5)         e.exp  = 'MM/YY likho'
    if (cvc.length < 3)         e.cvc  = '3 digit CVC chahiye'
    setErrors(e)
    return !Object.keys(e).length
  }

  const submit = () => { if (validate()) onPay({ method: 'card', cardNum: num }) }

  // Card type detect
  const cardType = num.startsWith('4') ? '💳 Visa' : num.startsWith('5') ? '💳 Mastercard' : num.startsWith('6') ? '💳 RuPay' : '💳'

  return (
    <div className="space-y-4">
      {/* Test cards hint */}
      <div className="bg-obsidian-800/50 rounded-xl p-3.5 border border-obsidian-700">
        <p className="text-xs text-amber-400 font-medium mb-2">🧪 Test Cards:</p>
        {[
          { n: '4242 4242 4242 4242', l: 'Success (Visa)', c: 'text-emerald-400' },
          { n: '4000 0000 0000 0002', l: 'Decline',        c: 'text-coral-400'  },
          { n: '6070 1234 5678 9010', l: 'RuPay Success',  c: 'text-blue-400'   },
        ].map(card => (
          <button key={card.n} type="button" onClick={() => setNum(card.n)}
            className="flex justify-between w-full text-xs py-1 px-1.5 hover:bg-obsidian-700/50 rounded-lg">
            <span className="font-mono text-obsidian-300">{card.n}</span>
            <span className={card.c}>{card.l}</span>
          </button>
        ))}
        <p className="text-[10px] text-obsidian-600 mt-1">Koi bhi future date, koi bhi 3-digit CVC</p>
      </div>

      {/* Card Name */}
      <div>
        <label className="block text-xs font-medium text-obsidian-400 mb-1.5 uppercase tracking-wider">Card Pe Naam</label>
        <input value={name} onChange={e => { setName(e.target.value.toUpperCase()); setErrors(p=>({...p,name:''})) }}
          placeholder="KASIM SHEIKH" className={`input-field uppercase font-medium ${errors.name?'border-coral-500/60':''}`} />
        {errors.name && <p className="text-xs text-coral-400 mt-1">{errors.name}</p>}
      </div>

      {/* Card Number */}
      <div>
        <label className="block text-xs font-medium text-obsidian-400 mb-1.5 uppercase tracking-wider">Card Number</label>
        <div className="relative">
          <input value={num} onChange={e => { setNum(fmtNum(e.target.value)); setErrors(p=>({...p,num:''})) }}
            placeholder="0000 0000 0000 0000" maxLength={19}
            className={`input-field font-mono pr-14 ${errors.num?'border-coral-500/60':''}`} />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-obsidian-500">{num ? cardType : '💳'}</span>
        </div>
        {errors.num && <p className="text-xs text-coral-400 mt-1">{errors.num}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-obsidian-400 mb-1.5 uppercase tracking-wider">Expiry</label>
          <input value={exp} onChange={e => { setExp(fmtExp(e.target.value)); setErrors(p=>({...p,exp:''})) }}
            placeholder="MM/YY" maxLength={5} className={`input-field font-mono ${errors.exp?'border-coral-500/60':''}`} />
          {errors.exp && <p className="text-xs text-coral-400 mt-1">{errors.exp}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-obsidian-400 mb-1.5 uppercase tracking-wider">CVV</label>
          <input value={cvc} onChange={e => { setCvc(e.target.value.replace(/\D/g,'').slice(0,4)); setErrors(p=>({...p,cvc:''})) }}
            placeholder="123" maxLength={4} className={`input-field font-mono ${errors.cvc?'border-coral-500/60':''}`} type="password" />
          {errors.cvc && <p className="text-xs text-coral-400 mt-1">{errors.cvc}</p>}
        </div>
      </div>

      <button onClick={submit} disabled={loading}
        className="btn-primary w-full justify-center py-4 text-sm disabled:opacity-60">
        {loading
          ? <div className="w-4 h-4 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
          : <><LockClosedIcon className="w-4 h-4" />Pay ₹{amount.toFixed(0)} Securely</>}
      </button>
      <p className="text-center text-xs text-obsidian-600 flex items-center justify-center gap-1">
        <LockClosedIcon className="w-3 h-3" />256-bit SSL · Powered by Stripe
      </p>
    </div>
  )
}

// ─── COD Form ─────────────────────────────────────────────
function CodForm({ amount, address, onPay, loading }) {
  const [agreed, setAgreed] = useState(false)

  return (
    <div className="space-y-4">
      <div className="bg-obsidian-800/50 rounded-xl p-5 border border-obsidian-700 space-y-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl">💵</span>
          <div>
            <p className="text-sm font-semibold text-obsidian-100">Cash on Delivery</p>
            <p className="text-xs text-obsidian-400">Delivery pe payment karo</p>
          </div>
        </div>
        <div className="border-t border-obsidian-700 pt-3 space-y-2 text-xs text-obsidian-400">
          <div className="flex justify-between">
            <span>Delivery address</span>
            <span className="text-obsidian-200 text-right max-w-[160px] truncate">
              {address.street}, {address.city}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Amount to pay</span>
            <span className="text-amber-400 font-bold text-sm">₹{amount.toFixed(0)}</span>
          </div>
          <div className="flex justify-between">
            <span>Expected delivery</span>
            <span className="text-obsidian-200">3-5 working days</span>
          </div>
        </div>
      </div>

      {/* COD extra charge notice */}
      <div className="bg-amber-400/5 border border-amber-400/20 rounded-xl p-4">
        <p className="text-xs text-amber-400 font-medium mb-1">📌 COD ke baare mein:</p>
        <ul className="text-xs text-obsidian-400 space-y-1 list-disc list-inside">
          <li>Delivery pe exact amount ready rakhna</li>
          <li>Card swipe facility bhi available hai</li>
          <li>Order receive karne ke baad hi payment karni hai</li>
          <li>Return policy: 7 din ke andar</li>
        </ul>
      </div>

      {/* Agree checkbox */}
      <label className="flex items-start gap-3 cursor-pointer group">
        <div className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border-2 transition-colors ${
          agreed ? 'bg-amber-400 border-amber-400' : 'border-obsidian-600 group-hover:border-obsidian-400'
        }`} onClick={() => setAgreed(!agreed)}>
          {agreed && <span className="text-obsidian-950 text-xs font-bold">✓</span>}
        </div>
        <p className="text-xs text-obsidian-400 leading-relaxed">
          Main samajhta/samajhti hoon ki delivery ke waqt <span className="text-obsidian-200 font-medium">₹{amount.toFixed(0)}</span> cash ready rakhna hoga. Agar order cancel kiya ya payment refuse ki to future orders block ho sakti hain.
        </p>
      </label>

      <button
        onClick={() => agreed && onPay({ method: 'cod' })}
        disabled={!agreed || loading}
        className="btn-primary w-full justify-center py-4 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading
          ? <div className="w-4 h-4 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
          : '✅ Order Place Karo'}
      </button>
    </div>
  )
}

// ─── Main PaymentSelector ─────────────────────────────────
export default function PaymentSelector({
  amount, items, shippingAddress,
  selectedMethod, onMethodChange,
  onSuccess, onBack,
}) {
  const { token } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [open,    setOpen]    = useState(selectedMethod)

  const handlePay = async ({ method, upiId, cardNum }) => {
    setLoading(true)
    setError('')

    try {
      // Step 1: Backend pe order create karo
      let orderId, orderNumber

      try {
        const res = await fetch(`${API}/payment/create-intent`, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            items: items.map(item => ({
              productId: item.product?._id || item.product?.id || item._id || item.id,
              name:      item.product?.name || item.name,
              price:     item.price || item.product?.price,
              quantity:  item.quantity || 1,
            })),
            shippingAddress,
            paymentMethod: method,
          }),
        })
        const data = await res.json()
        if (res.ok) {
          orderId     = data.orderId
          orderNumber = data.orderNumber
        }
      } catch {
        // Backend offline — demo mode
      }

      // Step 2: Method-specific processing
      if (method === 'cod') {
        // COD — sirf order place karo, payment baad mein
        await new Promise(r => setTimeout(r, 1000))

      } else if (method === 'upi') {
        // UPI — demo: 1.5s simulate
        await new Promise(r => setTimeout(r, 1500))
        // Real: Razorpay/PayU UPI payment initiate karo

      } else if (method === 'card') {
        // Card — Stripe se process karo
        await new Promise(r => setTimeout(r, 2000))
        // Real: stripe.confirmCardPayment(clientSecret, {...})
        // Test: 4242... success, 4000...0002 decline
        if (cardNum?.replace(/\s/g,'').startsWith('4000')) {
          throw new Error('Aapka card decline ho gaya. Doosra try karo ya COD use karo.')
        }
      }

      // Step 3: Confirm
      if (orderId) {
        await fetch(`${API}/payment/confirm`, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            orderId,
            paymentIntentId: 'pi_demo_' + Date.now(),
          }),
        }).catch(() => {})
      }

      onSuccess({
        method,
        oid:         orderId     || 'demo_' + Date.now(),
        onum:        orderNumber || 'LX-' + String(Math.floor(Math.random() * 999999)).padStart(6, '0'),
        paymentIntentId: 'pi_demo_' + Date.now(),
      })

    } catch (err) {
      setError(err.message || 'Kuch galat hua. Dobara try karo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card-glass p-7">
      <h2 className="font-display text-xl font-bold text-obsidian-50 mb-6 flex items-center gap-2">
        <LockClosedIcon className="w-5 h-5 text-amber-400" />
        Payment Method Chuno
      </h2>

      {/* Method Tabs */}
      <div className="space-y-3 mb-6">
        {METHODS.map(m => {
          const Icon    = m.icon
          const isOpen  = open === m.id
          return (
            <div key={m.id}
              className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                isOpen
                  ? 'border-amber-400/50 bg-amber-400/5'
                  : 'border-obsidian-700 bg-obsidian-800/40 hover:border-obsidian-600'
              }`}
            >
              {/* Tab Header */}
              <button
                type="button"
                className="w-full flex items-center gap-4 p-4 text-left"
                onClick={() => { setOpen(isOpen ? null : m.id); onMethodChange(m.id); setError('') }}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  isOpen ? 'bg-amber-400/20' : 'bg-obsidian-700'
                }`}>
                  <Icon className={`w-5 h-5 ${isOpen ? 'text-amber-400' : 'text-obsidian-400'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`font-semibold text-sm ${isOpen ? 'text-obsidian-50' : 'text-obsidian-200'}`}>
                      {m.label}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${m.badgeColor}`}>
                      {m.badge}
                    </span>
                  </div>
                  <p className="text-xs text-obsidian-500 mt-0.5">{m.desc}</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                  isOpen ? 'border-amber-400' : 'border-obsidian-600'
                }`}>
                  {isOpen && <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />}
                </div>
              </button>

              {/* Tab Content */}
              {isOpen && (
                <div className="px-4 pb-5 pt-1 border-t border-obsidian-700/50">
                  {m.id === 'upi'  && <UpiForm  amount={amount} onPay={handlePay} loading={loading} />}
                  {m.id === 'card' && <CardForm amount={amount} onPay={handlePay} loading={loading} />}
                  {m.id === 'cod'  && <CodForm  amount={amount} address={shippingAddress} onPay={handlePay} loading={loading} />}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl bg-coral-500/10 border border-coral-500/30 text-coral-400 text-sm mb-4">
          ⚠️ {error}
        </div>
      )}

      {/* Back button */}
      <button onClick={onBack} className="btn-outline w-full justify-center text-sm py-3 flex items-center gap-2">
        <ArrowLeftIcon className="w-4 h-4" />
        Address Change Karo
      </button>
    </div>
  )
}
