const asyncHandler = require('express-async-handler')
const Product = require('../models/Product')

// ─── @GET /api/products ───────────────────────────────────
// Query params: page, limit, category, minPrice, maxPrice,
//               search, sort, badge, featured
const getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1, limit = 12, category, minPrice, maxPrice,
    search, sort = '-createdAt', badge, featured,
  } = req.query

  const filter = { isActive: true }

  if (category)  filter.category = category
  if (badge)     filter.badge = badge
  if (featured)  filter.isFeatured = true

  if (minPrice || maxPrice) {
    filter.price = {}
    if (minPrice) filter.price.$gte = Number(minPrice)
    if (maxPrice) filter.price.$lte = Number(maxPrice)
  }

  if (search) {
    filter.$text = { $search: search }
  }

  // Sort mapping
  const sortMap = {
    '-createdAt': { createdAt: -1 },
    'price_asc':  { price: 1 },
    'price_desc': { price: -1 },
    'rating':     { rating: -1 },
    'popular':    { numReviews: -1 },
  }
  const sortQuery = sortMap[sort] || { createdAt: -1 }

  const skip = (Number(page) - 1) * Number(limit)
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortQuery).skip(skip).limit(Number(limit)),
    Product.countDocuments(filter),
  ])

  res.json({
    success: true,
    data: products,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  })
})

// ─── @GET /api/products/:id ───────────────────────────────
const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product || !product.isActive) {
    res.status(404)
    throw new Error('Product not found')
  }
  res.json({ success: true, data: product })
})

// ─── @GET /api/products/slug/:slug ───────────────────────
const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
  if (!product) {
    res.status(404)
    throw new Error('Product not found')
  }
  res.json({ success: true, data: product })
})

// ─── @POST /api/products (admin) ─────────────────────────
const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body)
  res.status(201).json({ success: true, message: 'Product created', data: product })
})

// ─── @PUT /api/products/:id (admin) ──────────────────────
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
  if (!product) {
    res.status(404)
    throw new Error('Product not found')
  }
  res.json({ success: true, message: 'Product updated', data: product })
})

// ─── @DELETE /api/products/:id (admin) ───────────────────
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) {
    res.status(404)
    throw new Error('Product not found')
  }
  // Soft delete
  product.isActive = false
  await product.save()
  res.json({ success: true, message: 'Product deleted' })
})

// ─── @GET /api/products/featured ─────────────────────────
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isFeatured: true, isActive: true }).limit(8)
  res.json({ success: true, data: products })
})

// ─── @GET /api/products/categories ───────────────────────
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct('category', { isActive: true })
  res.json({ success: true, data: categories })
})

// ─── @GET /api/products/:id/related ──────────────────────
const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) {
    res.status(404)
    throw new Error('Product not found')
  }
  const related = await Product.find({
    _id:      { $ne: product._id },
    category: product.category,
    isActive: true,
  }).limit(4)
  res.json({ success: true, data: related })
})

module.exports = {
  getProducts, getProduct, getProductBySlug, createProduct,
  updateProduct, deleteProduct, getFeaturedProducts,
  getCategories, getRelatedProducts,
}
