const express = require('express')
const router = express.Router()
const {
  updateProfile,
  addAddress,
  deleteAddress,
  toggleWishlist,
  getAllUsers,
  deleteUser,
  updateUserRole,
} = require('../controllers/userController')
const { protect, adminOnly } = require('../middleware/authMiddleware')

router.put('/profile',                    protect,              updateProfile)
router.post('/address',                   protect,              addAddress)
router.delete('/address/:addressId',      protect,              deleteAddress)
router.post('/wishlist/:productId',       protect,              toggleWishlist)

// Admin only
router.get('/',                           protect, adminOnly,   getAllUsers)
router.delete('/:id',                     protect, adminOnly,   deleteUser)
router.put('/:id/role',                   protect, adminOnly,   updateUserRole)

module.exports = router
