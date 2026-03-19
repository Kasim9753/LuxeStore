const mongoose = require('mongoose')
const Product = require('./Product')

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      required: [true, 'Review title is required'],
      trim: true,
      maxlength: 100,
    },
    body: {
      type: String,
      required: [true, 'Review body is required'],
      maxlength: 1000,
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: false,
    },
    helpfulVotes: { type: Number, default: 0 },
    images: [String],
  },
  { timestamps: true }
)

// ─── One review per user per product ──────────────────────
reviewSchema.index({ user: 1, product: 1 }, { unique: true })

// ─── Update product rating after review save ──────────────
reviewSchema.statics.calcAverageRating = async function (productId) {
  const stats = await this.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: '$product',
        avgRating:  { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ])
  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating:     Math.round(stats[0].avgRating * 10) / 10,
      numReviews: stats[0].numReviews,
    })
  } else {
    await Product.findByIdAndUpdate(productId, { rating: 0, numReviews: 0 })
  }
}

reviewSchema.post('save', function () {
  this.constructor.calcAverageRating(this.product)
})

reviewSchema.post('remove', function () {
  this.constructor.calcAverageRating(this.product)
})

module.exports = mongoose.model('Review', reviewSchema)
