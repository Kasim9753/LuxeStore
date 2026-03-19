const express = require('express')
const router = express.Router()
const { upload, uploadProductImage, uploadAvatar, deleteImage } = require('../controllers/uploadController')
const { protect, adminOnly } = require('../middleware/authMiddleware')

router.post('/product', protect, adminOnly, upload.single('image'), uploadProductImage)
router.post('/avatar',  protect,            upload.single('image'), uploadAvatar)
router.delete('/',      protect, adminOnly,                          deleteImage)

module.exports = router
