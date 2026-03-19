const express = require('express')
const router  = express.Router()

const {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
  googleAuth,
  refreshToken,
  logout,
} = require('../controllers/authController')

const { protect } = require('../middleware/authMiddleware')
const {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
} = require('../middleware/validationMiddleware')

// Public
router.post('/register',              validateRegister,        register)
router.post('/login',                 validateLogin,           login)
router.post('/google',                                         googleAuth)
router.post('/refresh-token',                                  refreshToken)
router.post('/forgot-password',       validateForgotPassword,  forgotPassword)
router.post('/reset-password/:token', validateResetPassword,   resetPassword)

// Protected
router.get('/me',                        protect,                         getMe)
router.post('/logout',                   protect,                         logout)
router.put('/change-password', protect,  validateChangePassword,          changePassword)

module.exports = router
