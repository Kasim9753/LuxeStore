const asyncHandler = require('express-async-handler')
const { verifyToken } = require('../utils/jwtUtils')
const User = require('../models/User')

// ─── Protect routes (must be logged in) ──────────────────
const protect = asyncHandler(async (req, res, next) => {
  let token

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    res.status(401)
    throw new Error('Not authorized — no token provided')
  }

  const decoded = verifyToken(token)
  const user = await User.findById(decoded.id).select('-password')

  if (!user) {
    res.status(401)
    throw new Error('User no longer exists')
  }

  req.user = user
  next()
})

// ─── Admin only ───────────────────────────────────────────
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next()
  }
  res.status(403)
  throw new Error('Access denied — admins only')
}

// ─── Optional auth (public routes that benefit from user context) ──
const optionalAuth = asyncHandler(async (req, res, next) => {
  let token
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1]
  }
  if (token) {
    try {
      const decoded = verifyToken(token)
      req.user = await User.findById(decoded.id).select('-password')
    } catch {
      // ignore invalid token on optional routes
    }
  }
  next()
})

module.exports = { protect, adminOnly, optionalAuth }
