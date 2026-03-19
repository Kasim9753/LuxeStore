const express = require('express')
const router = express.Router()
const {
  getProducts,
  getProduct,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getCategories,
  getRelatedProducts,
} = require('../controllers/productController')
const { protect, adminOnly } = require('../middleware/authMiddleware')

router.get('/',                                          getProducts)
router.get('/featured',                                  getFeaturedProducts)
router.get('/categories',                                getCategories)
router.get('/slug/:slug',                                getProductBySlug)
router.get('/:id',                                       getProduct)
router.get('/:id/related',                               getRelatedProducts)

router.post('/',      protect, adminOnly,                createProduct)
router.put('/:id',    protect, adminOnly,                updateProduct)
router.delete('/:id', protect, adminOnly,                deleteProduct)

module.exports = router
