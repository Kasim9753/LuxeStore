const asyncHandler = require('express-async-handler')
const Cart = require('../models/Cart')
const Product = require('../models/Product')

// ─── @GET /api/cart ───────────────────────────────────────
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id })
    .populate('items.product', 'name price images stock isActive')

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] })
  }

  // Remove items for deleted/inactive products
  cart.items = cart.items.filter(item => item.product && item.product.isActive)
  await cart.save()

  res.json({ success: true, data: cart })
})

// ─── @POST /api/cart ──────────────────────────────────────
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body

  const product = await Product.findById(productId)
  if (!product || !product.isActive) {
    res.status(404)
    throw new Error('Product not found')
  }
  if (product.stock < quantity) {
    res.status(400)
    throw new Error('Not enough stock available')
  }

  let cart = await Cart.findOne({ user: req.user._id })
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] })
  }

  const existingIndex = cart.items.findIndex(
    item => item.product.toString() === productId
  )

  if (existingIndex >= 0) {
    const newQty = cart.items[existingIndex].quantity + quantity
    if (newQty > product.stock) {
      res.status(400)
      throw new Error('Cannot exceed available stock')
    }
    cart.items[existingIndex].quantity = newQty
  } else {
    cart.items.push({ product: productId, quantity, price: product.price })
  }

  await cart.save()
  await cart.populate('items.product', 'name price images stock')

  res.json({ success: true, message: 'Item added to cart', data: cart })
})

// ─── @PUT /api/cart/:productId ────────────────────────────
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body
  const cart = await Cart.findOne({ user: req.user._id })
  if (!cart) {
    res.status(404)
    throw new Error('Cart not found')
  }

  const itemIndex = cart.items.findIndex(
    item => item.product.toString() === req.params.productId
  )
  if (itemIndex < 0) {
    res.status(404)
    throw new Error('Item not in cart')
  }

  if (quantity <= 0) {
    cart.items.splice(itemIndex, 1)
  } else {
    cart.items[itemIndex].quantity = quantity
  }

  await cart.save()
  await cart.populate('items.product', 'name price images stock')
  res.json({ success: true, message: 'Cart updated', data: cart })
})

// ─── @DELETE /api/cart/:productId ────────────────────────
const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id })
  if (!cart) {
    res.status(404)
    throw new Error('Cart not found')
  }
  cart.items = cart.items.filter(item => item.product.toString() !== req.params.productId)
  await cart.save()
  res.json({ success: true, message: 'Item removed from cart', data: cart })
})

// ─── @DELETE /api/cart ────────────────────────────────────
const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: null, couponDiscount: 0 })
  res.json({ success: true, message: 'Cart cleared' })
})

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart }
