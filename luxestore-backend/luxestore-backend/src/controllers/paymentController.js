const asyncHandler = require('express-async-handler')
const Order        = require('../models/Order')
const Product      = require('../models/Product')

// Stripe optional — nahi hai to demo mode
let stripe = null
try {
  if (process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('demo')) {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
  }
} catch {}

// @GET /api/payment/config
const getStripeConfig = asyncHandler(async (req, res) => {
  res.json({
    success:        true,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || 'pk_test_demo',
    methods:        ['upi', 'card', 'cod'],  // supported methods
  })
})

// ─── Helper: build order from items ──────────────────────
async function buildOrderFromItems(items, userId, shippingAddress, paymentMethod) {
  const orderItems = []
  let subtotal = 0

  for (const item of items) {
    let product = null
    try { product = await Product.findById(item.productId) } catch {}

    const price = product?.price || item.price || 0
    const name  = product?.name  || item.name  || 'Product'
    const image = product?.images?.[0]?.url || ''

    orderItems.push({
      product:  product?._id || item.productId,
      name, image, price,
      quantity: item.quantity || 1,
    })
    subtotal += price * (item.quantity || 1)
  }

  const shippingCost = subtotal >= 499 ? 0 : 49
  const taxAmount    = Math.round(subtotal * 0.18 * 100) / 100
  const total        = Math.round((subtotal + shippingCost + taxAmount) * 100) / 100

  const order = await Order.create({
    user: userId,
    items: orderItems,
    shippingAddress: shippingAddress || {
      name: 'Customer', street: 'TBD', city: 'TBD',
      state: 'TBD', zip: '000000', country: 'India',
    },
    paymentMethod: paymentMethod || 'cod',
    pricing: { subtotal, shippingCost, taxAmount, discount: 0, total },
    statusHistory: [{ status: 'pending', message: `Order placed via ${paymentMethod || 'cod'}` }],
  })

  return { order, total }
}

// @POST /api/payment/create-intent
// Works for: Card (Stripe), UPI, COD — sab ke liye order create karta hai
const createPaymentIntent = asyncHandler(async (req, res) => {
  const { orderId, items, shippingAddress, paymentMethod } = req.body

  let order, total

  if (orderId) {
    order = await Order.findById(orderId)
    if (!order) { res.status(404); throw new Error('Order nahi mila') }
    if (order.user.toString() !== req.user._id.toString()) {
      res.status(403); throw new Error('Authorized nahi hai')
    }
    total = order.pricing.total
  } else if (items?.length > 0) {
    const result = await buildOrderFromItems(items, req.user._id, shippingAddress, paymentMethod)
    order = result.order
    total = result.total
  } else {
    res.status(400); throw new Error('items ya orderId zaroori hai')
  }

  const response = {
    success:     true,
    orderId:     order._id,
    orderNumber: order.orderNumber,
    amount:      total,
    method:      paymentMethod || 'cod',
  }

  // Card payment → Stripe PaymentIntent create karo
  if ((paymentMethod === 'card') && stripe) {
    const intent = await stripe.paymentIntents.create({
      amount:   Math.round(total * 100),
      currency: 'inr',
      automatic_payment_methods: { enabled: true },
      metadata: { orderId: order._id.toString(), userId: req.user._id.toString() },
    })
    response.clientSecret    = intent.client_secret
    response.paymentIntentId = intent.id
  }

  // UPI payment → Razorpay/PayU se integrate karo (abhi demo)
  if (paymentMethod === 'upi') {
    response.upiIntent = `upi://pay?pa=luxestore@paytm&pn=LuxeStore&am=${total}&cu=INR&tn=Order${order.orderNumber}`
    response.qrData    = `upi://pay?pa=luxestore@paytm&pn=LuxeStore&am=${total}&cu=INR`
  }

  // COD → sirf order create, payment baad mein
  if (paymentMethod === 'cod') {
    order.status = 'confirmed'
    order.statusHistory.push({ status: 'confirmed', message: 'COD order confirmed' })
    await order.save()
    response.message = 'COD order confirm ho gaya!'
  }

  res.json(response)
})

// @POST /api/payment/confirm
// Payment complete hone ke baad call karo
const confirmPayment = asyncHandler(async (req, res) => {
  const { orderId, paymentIntentId, method } = req.body

  const order = await Order.findById(orderId)
  if (!order) { res.status(404); throw new Error('Order nahi mila') }
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Authorized nahi hai')
  }

  // COD already confirmed — skip
  if (order.status === 'confirmed' && method === 'cod') {
    return res.json({ success: true, message: 'COD order already confirmed', data: order })
  }

  // Stripe verify (agar real key hai)
  if (stripe && paymentIntentId && method === 'card') {
    try {
      const intent = await stripe.paymentIntents.retrieve(paymentIntentId)
      if (intent.status !== 'succeeded') {
        res.status(400); throw new Error('Payment abhi complete nahi hua')
      }
      order.paymentResult = { id: intent.id, status: intent.status }
    } catch (err) {
      if (!err.message.includes('abhi')) console.warn('Stripe verify skip:', err.message)
      else throw err
    }
  }

  order.isPaid  = method !== 'cod'
  order.paidAt  = method !== 'cod' ? new Date() : undefined
  order.status  = 'confirmed'
  order.statusHistory.push({ status: 'confirmed', message: `${method?.toUpperCase()} payment confirmed` })
  await order.save()

  res.json({ success: true, message: 'Payment confirm ho gaya!', data: order })
})

// @POST /api/payment/webhook (Stripe)
const stripeWebhook = async (req, res) => {
  if (!stripe) return res.json({ received: true })

  const sig = req.headers['stripe-signature']
  let event
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object
    const order  = await Order.findById(intent.metadata.orderId)
    if (order && !order.isPaid) {
      order.isPaid  = true
      order.paidAt  = new Date()
      order.status  = 'confirmed'
      order.paymentResult = { id: intent.id, status: intent.status }
      order.statusHistory.push({ status: 'confirmed', message: 'Stripe webhook: payment confirmed' })
      await order.save()
    }
  }
  res.json({ received: true })
}

module.exports = { getStripeConfig, createPaymentIntent, confirmPayment, stripeWebhook }
