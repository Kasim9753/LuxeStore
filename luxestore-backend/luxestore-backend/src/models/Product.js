const mongoose = require('mongoose')

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    shortDescription: {
      type: String,
      maxlength: [300, 'Short description cannot exceed 300 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    originalPrice: {
      type: Number,
      default: null,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Audio', 'Wearables', 'Visual', 'Computing', 'Camera', 'Lifestyle', 'Lighting', 'Furniture', 'Kitchen', 'Sports'],
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
    },
    images: [
      {
        url:       { type: String, required: true },
        publicId:  { type: String, default: '' }, // Cloudinary public_id
        alt:       { type: String, default: '' },
      },
    ],
    stock: {
      type: Number,
      required: [true, 'Stock is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    sku: {
      type: String,
      unique: true,
      sparse: true,
    },
    tags: [{ type: String, lowercase: true }],
    badge: {
      type: String,
      enum: ['New', 'Sale', 'Limited', 'Hot', null],
      default: null,
    },
    specifications: [
      {
        key:   { type: String },
        value: { type: String },
      },
    ],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    weight: Number,   // in grams
    dimensions: {
      length: Number,
      width:  Number,
      height: Number,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

// ─── Virtual: discount percentage ─────────────────────────
productSchema.virtual('discountPercent').get(function () {
  if (!this.originalPrice || this.originalPrice <= this.price) return 0
  return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100)
})

// ─── Virtual: in stock ────────────────────────────────────
productSchema.virtual('inStock').get(function () {
  return this.stock > 0
})

// ─── Auto-generate slug ───────────────────────────────────
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  }
  next()
})

// ─── Indexes ──────────────────────────────────────────────
productSchema.index({ name: 'text', description: 'text', tags: 'text' })
productSchema.index({ category: 1, price: 1 })
productSchema.index({ rating: -1 })
productSchema.index({ isFeatured: 1 })

module.exports = mongoose.model('Product', productSchema)
