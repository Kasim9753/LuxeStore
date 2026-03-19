const { body, validationResult } = require('express-validator')

// ─── Validation error handler ─────────────────────────────
const handleValidation = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,   // pehli error dikhao
      errors:  errors.array().map(e => ({ field: e.path, message: e.msg })),
    })
  }
  next()
}

// ─── Register validation ──────────────────────────────────
const validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Naam zaroori hai')
    .isLength({ min: 2, max: 50 }).withMessage('Naam 2 se 50 characters ka hona chahiye'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email zaroori hai')
    .isEmail().withMessage('Valid email address likho')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password zaroori hai')
    .isLength({ min: 6 }).withMessage('Password kam se kam 6 characters ka hona chahiye')
    .matches(/\d/).withMessage('Password mein kam se kam ek number hona chahiye'),

  handleValidation,
]

// ─── Login validation ─────────────────────────────────────
const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email zaroori hai')
    .isEmail().withMessage('Valid email likho')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password zaroori hai'),

  handleValidation,
]

// ─── Forgot password validation ───────────────────────────
const validateForgotPassword = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email zaroori hai')
    .isEmail().withMessage('Valid email likho')
    .normalizeEmail(),

  handleValidation,
]

// ─── Reset password validation ────────────────────────────
const validateResetPassword = [
  body('password')
    .notEmpty().withMessage('Naya password zaroori hai')
    .isLength({ min: 6 }).withMessage('Password kam se kam 6 characters ka hona chahiye')
    .matches(/\d/).withMessage('Password mein ek number zaroori hai'),

  handleValidation,
]

// ─── Change password validation ───────────────────────────
const validateChangePassword = [
  body('currentPassword')
    .notEmpty().withMessage('Current password zaroori hai'),

  body('newPassword')
    .notEmpty().withMessage('Naya password zaroori hai')
    .isLength({ min: 6 }).withMessage('Password kam se kam 6 characters')
    .matches(/\d/).withMessage('Password mein ek number zaroori hai'),

  handleValidation,
]

module.exports = {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
}
