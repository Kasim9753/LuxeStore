const asyncHandler = require('express-async-handler')
const Order        = require('../models/Order')
const Product      = require('../models/Product')
const { sendOrderConfirmationEmail } = require('../utils/emailUtils')

// @POST /api/orders
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body

  if (!items || items.length === 0) {
    res.status(400); throw new Error('Koi item nahi diya')
  }

  const orderItems = []
  let subtotal = 0

  for (const item of items) {
    let product = null
    try { product = await Product.findById(item.product || item.productId) } catch {}

    if (!product) {
      // Product nahi mila — item data se hi use karo
      const price = parseFloat(item.price || 0)
      orderItems.push({
        product:  item.product || item.productId,
        name:     item.name || 'Product',
        image:    item.image || '',
        price,
        quantity: item.quantity || 1,
      })
      subtotal += price * (item.quantity || 1)
      continue
    }

    if (product.stock < (item.quantity || 1)) {
      res.status(400); throw new Error(`${product.name} ka stock kam hai`)
    }

    orderItems.push({
      product:  product._id,
      name:     product.name,
      image:    product.images?.[0]?.url || '',
      price:    product.price,
      quantity: item.quantity || 1,
    })
    subtotal += product.price * (item.quantity || 1)
  }

  const shippingCost = subtotal >= 499 ? 0 : 49
  const taxAmount    = Math.round(subtotal * 0.18 * 100) / 100
  const total        = Math.round((subtotal + shippingCost + taxAmount) * 100) / 100

  const isCod = paymentMethod === 'cod'

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod: paymentMethod || 'cod',
    couponCode,
    pricing: { subtotal, shippingCost, taxAmount, discount: 0, total },
    // COD orders are confirmed immediately
    status:    isCod ? 'confirmed' : 'pending',
    isPaid:    false,
    statusHistory: [{
      status:  isCod ? 'confirmed' : 'pending',
      message: isCod ? 'COD order confirmed — delivery pe payment karein' : 'Order place hua',
    }],
  })

  // Stock deduct karo
  for (const item of items) {
    const pid = item.product || item.productId
    if (pid) {
      await Product.findByIdAndUpdate(pid, { $inc: { stock: -(item.quantity || 1) } }).catch(() => {})
    }
  }

  // Email bhejo (non-blocking)
  Order.findById(order._id).populate('user', 'name email').then(populated => {
    if (populated?.user) sendOrderConfirmationEmail(populated.user, populated).catch(() => {})
  }).catch(() => {})

  res.status(201).json({ success: true, message: 'Order place ho gaya!', data: order })
})

// @GET /api/orders/my-orders
const getMyOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, status } = req.query
  const skip   = (Number(page) - 1) * Number(limit)
  const filter = { user: req.user._id }
  if (status) filter.status = status

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('items.product', 'name images price'),
    Order.countDocuments(filter),
  ])

  res.json({
    success: true,
    data:    orders,
    pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) },
  })
})

// @GET /api/orders/:id
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('items.product', 'name images price')

  if (!order) { res.status(404); throw new Error('Order nahi mila') }

  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Is order ko dekhne ka haq nahi hai')
  }

  res.json({ success: true, data: order })
})

// @PUT /api/orders/:id/pay
const markOrderPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
  if (!order) { res.status(404); throw new Error('Order nahi mila') }

  order.isPaid  = true
  order.paidAt  = new Date()
  order.status  = 'confirmed'
  order.paymentResult = req.body.paymentResult || {}
  order.statusHistory.push({ status: 'confirmed', message: 'Payment receive hua' })
  const updated = await order.save()

  res.json({ success: true, message: 'Order paid mark ho gaya', data: updated })
})

// @PUT /api/orders/:id/status  (admin only)
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, message, trackingNumber } = req.body
  const order = await Order.findById(req.params.id)
  if (!order) { res.status(404); throw new Error('Order nahi mila') }

  order.status = status
  if (trackingNumber) order.trackingNumber = trackingNumber
  if (status === 'delivered') {
    order.isDelivered = true
    order.deliveredAt = new Date()
    // COD delivered — mark as paid bhi karo
    if (order.paymentMethod === 'cod') {
      order.isPaid = true
      order.paidAt = new Date()
    }
  }
  order.statusHistory.push({ status, message: message || `Order ${status} ho gaya` })
  const updated = await order.save()

  res.json({ success: true, message: 'Order status update ho gaya', data: updated })
})

// @DELETE /api/orders/:id/cancel  (user can cancel pending/confirmed only)
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
  if (!order) { res.status(404); throw new Error('Order nahi mila') }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Authorized nahi hai')
  }

  if (!['pending', 'confirmed'].includes(order.status)) {
    res.status(400); throw new Error('Order ship ho gaya — ab cancel nahi ho sakta')
  }

  order.status = 'cancelled'
  order.statusHistory.push({ status: 'cancelled', message: 'User ne cancel kiya' })

  // Stock wapas karo
  for (const item of order.items) {
    if (item.product) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } }).catch(() => {})
    }
  }

  await order.save()
  res.json({ success: true, message: 'Order cancel ho gaya', data: order })
})

// @GET /api/orders  (admin only)
const getAllOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query
  const filter = status ? { status } : {}
  const skip   = (Number(page) - 1) * Number(limit)

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('user', 'name email'),
    Order.countDocuments(filter),
  ])

  res.json({
    success: true,
    data:    orders,
    pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) },
  })
})

module.exports = { createOrder, getMyOrders, getOrder, markOrderPaid, updateOrderStatus, cancelOrder, getAllOrders }
