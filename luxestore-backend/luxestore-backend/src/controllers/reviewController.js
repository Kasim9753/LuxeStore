const asyncHandler = require('express-async-handler')
const Review  = require('../models/Review')
const Product = require('../models/Product')
const Order   = require('../models/Order')

// @GET /api/reviews/product/:productId
const getProductReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query
  const skip = (Number(page) - 1) * Number(limit)

  const [reviews, total] = await Promise.all([
    Review.find({ product: req.params.productId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('user', 'name avatar'),
    Review.countDocuments({ product: req.params.productId }),
  ])

  res.json({ success: true, data: reviews, pagination: { page: Number(page), total } })
})

// @POST /api/reviews
const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, title, body } = req.body

  const product = await Product.findById(productId)
  if (!product) { res.status(404); throw new Error('Product nahi mila') }

  // Duplicate check
  const existing = await Review.findOne({ user: req.user._id, product: productId })
  if (existing) { res.status(400); throw new Error('Aapne pehle se review de diya hai') }

  // Verified purchase check
  const purchased = await Order.findOne({
    user: req.user._id,
    'items.product': productId,
    status: 'delivered',
  })

  const review = await Review.create({
    user:               req.user._id,
    product:            productId,
    rating:             Number(rating),
    title:              title || `${rating} star review`,
    body,
    isVerifiedPurchase: !!purchased,
  })

  // Update product rating average
  const allReviews = await Review.find({ product: productId })
  const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length
  await Product.findByIdAndUpdate(productId, {
    rating:     Math.round(avg * 10) / 10,
    numReviews: allReviews.length,
  })

  await review.populate('user', 'name avatar')
  res.status(201).json({ success: true, message: 'Review submit ho gaya! Shukriya!', data: review })
})

// @POST /api/reviews/:id/helpful
const markHelpful = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { $inc: { helpfulVotes: 1 } },
    { new: true }
  )
  if (!review) { res.status(404); throw new Error('Review nahi mila') }
  res.json({ success: true, data: review })
})

// @PUT /api/reviews/:id
const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id)
  if (!review) { res.status(404); throw new Error('Review nahi mila') }
  if (review.user.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Authorized nahi hai')
  }
  const { rating, title, body } = req.body
  if (rating) review.rating = Number(rating)
  if (title)  review.title  = title
  if (body)   review.body   = body
  await review.save()
  res.json({ success: true, message: 'Review update ho gaya', data: review })
})

// @DELETE /api/reviews/:id
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id)
  if (!review) { res.status(404); throw new Error('Review nahi mila') }
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Authorized nahi hai')
  }
  await Review.findByIdAndDelete(req.params.id)
  res.json({ success: true, message: 'Review delete ho gaya' })
})

module.exports = { getProductReviews, createReview, markHelpful, updateReview, deleteReview }
