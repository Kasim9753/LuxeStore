const asyncHandler = require('express-async-handler')
const cloudinary = require('cloudinary').v2
const multer = require('multer')

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

// Multer — store file in memory buffer before uploading to Cloudinary
const storage = multer.memoryStorage()
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true)
  } else {
    cb(new Error('Only image files are allowed'), false)
  }
}
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
})

// Helper: upload buffer to Cloudinary
const uploadToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', quality: 'auto', fetch_format: 'auto' },
      (error, result) => {
        if (error) reject(error)
        else resolve(result)
      }
    ).end(buffer)
  })
}

// ─── @POST /api/upload/product ────────────────────────────
const uploadProductImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400)
    throw new Error('No file uploaded')
  }
  const result = await uploadToCloudinary(req.file.buffer, 'luxestore/products')
  res.json({
    success: true,
    url:      result.secure_url,
    publicId: result.public_id,
    width:    result.width,
    height:   result.height,
  })
})

// ─── @POST /api/upload/avatar ─────────────────────────────
const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400)
    throw new Error('No file uploaded')
  }
  const result = await uploadToCloudinary(req.file.buffer, 'luxestore/avatars')
  res.json({
    success: true,
    url:      result.secure_url,
    publicId: result.public_id,
  })
})

// ─── @DELETE /api/upload ──────────────────────────────────
const deleteImage = asyncHandler(async (req, res) => {
  const { publicId } = req.body
  if (!publicId) {
    res.status(400)
    throw new Error('publicId is required')
  }
  await cloudinary.uploader.destroy(publicId)
  res.json({ success: true, message: 'Image deleted' })
})

module.exports = { upload, uploadProductImage, uploadAvatar, deleteImage }
