const express = require('express')
const router  = express.Router()
const {
  createOrder, getMyOrders, getOrder,
  markOrderPaid, updateOrderStatus, cancelOrder, getAllOrders,
} = require('../controllers/orderController')
const { protect, adminOnly } = require('../middleware/authMiddleware')

router.post('/',                protect,              createOrder)
router.get('/my-orders',        protect,              getMyOrders)
router.get('/:id',              protect,              getOrder)
router.put('/:id/pay',          protect,              markOrderPaid)
router.delete('/:id/cancel',    protect,              cancelOrder)

// Admin only
router.get('/',                 protect, adminOnly,   getAllOrders)
router.put('/:id/status',       protect, adminOnly,   updateOrderStatus)

module.exports = router
