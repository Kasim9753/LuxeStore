const express = require('express')
const router  = express.Router()
const {
  getStripeConfig,
  createPaymentIntent,
  stripeWebhook,
  confirmPayment,
} = require('../controllers/paymentController')
const { protect } = require('../middleware/authMiddleware')

router.get('/config',                            getStripeConfig)
router.post('/create-intent', protect,           createPaymentIntent)
router.post('/confirm',       protect,           confirmPayment)

// Stripe webhook — raw body chahiye signature verify ke liye
router.post('/webhook',
  express.raw({ type: 'application/json' }),
  stripeWebhook
)

module.exports = router
