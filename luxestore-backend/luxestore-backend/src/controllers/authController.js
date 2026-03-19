const asyncHandler = require('express-async-handler')
const crypto       = require('crypto')
const jwt          = require('jsonwebtoken')
const User         = require('../models/User')
const { sendTokenResponse, generateToken } = require('../utils/jwtUtils')
const { sendWelcomeEmail, sendPasswordResetEmail } = require('../utils/emailUtils')

// @POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body

  const existing = await User.findOne({ email })
  if (existing) {
    res.status(400)
    throw new Error('Yeh email pehle se registered hai')
  }

  const user = await User.create({ name, email, password })
  sendWelcomeEmail(user).catch(() => {})
  sendTokenResponse(user, 201, res, 'Account ban gaya! LuxeStore mein welcome hai.')
})

// @POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email }).select('+password')

  if (!user || !(await user.matchPassword(password))) {
    res.status(401)
    throw new Error('Email ya password galat hai')
  }

  user.lastLogin = new Date()
  await user.save({ validateBeforeSave: false })
  sendTokenResponse(user, 200, res, 'Login successful')
})

// @GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist', 'name price images rating badge')
  if (!user) { res.status(404); throw new Error('User nahi mila') }
  res.json({ success: true, user })
})

// @POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Logout successful' })
})

// @POST /api/auth/google
const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body
  if (!credential) { res.status(400); throw new Error('Google credential required') }

  let payload
  try {
    const base64Payload = credential.split('.')[1]
    payload = JSON.parse(Buffer.from(base64Payload, 'base64').toString())
  } catch {
    res.status(400); throw new Error('Invalid Google credential')
  }

  const { email, name, picture, sub: googleId } = payload
  if (!email) { res.status(400); throw new Error('Google account mein email nahi mili') }

  let user = await User.findOne({ email })
  if (!user) {
    const randomPassword = crypto.randomBytes(20).toString('hex')
    user = await User.create({
      name: name || email.split('@')[0],
      email,
      password: randomPassword,
      avatar: picture || '',
      isEmailVerified: true,
      googleId,
    })
    sendWelcomeEmail(user).catch(() => {})
  } else if (!user.googleId) {
    user.googleId = googleId
    if (picture && !user.avatar) user.avatar = picture
    await user.save({ validateBeforeSave: false })
  }

  sendTokenResponse(user, 200, res, 'Google login successful')
})

// @POST /api/auth/refresh-token
const refreshToken = asyncHandler(async (req, res) => {
  const { token } = req.body
  if (!token) { res.status(401); throw new Error('Token required') }

  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { ignoreExpiration: true })
  } catch {
    res.status(401); throw new Error('Invalid token')
  }

  const tokenAge = (Date.now() / 1000) - decoded.iat
  if (tokenAge > 30 * 24 * 60 * 60) {
    res.status(401); throw new Error('Token bahut purana hai — dobara login karo')
  }

  const user = await User.findById(decoded.id)
  if (!user) { res.status(401); throw new Error('User nahi mila') }

  const newToken = generateToken(user._id)
  res.json({ success: true, token: newToken, message: 'Token refresh ho gaya' })
})

// @POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email })
  if (!user) {
    return res.json({
      success: true,
      message: 'Agar yeh email registered hai to reset link bhej diya gaya hai',
    })
  }

  const resetToken = crypto.randomBytes(32).toString('hex')
  user.passwordResetToken   = crypto.createHash('sha256').update(resetToken).digest('hex')
  user.passwordResetExpires = Date.now() + 10 * 60 * 1000
  await user.save({ validateBeforeSave: false })

  try {
    await sendPasswordResetEmail(user, resetToken)
    res.json({ success: true, message: 'Password reset link email pe bhej diya gaya hai' })
  } catch {
    user.passwordResetToken   = undefined
    user.passwordResetExpires = undefined
    await user.save({ validateBeforeSave: false })
    res.status(500); throw new Error('Email nahi ja saka. Thodi der mein try karo.')
  }
})

// @POST /api/auth/reset-password/:token
const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex')
  const user = await User.findOne({
    passwordResetToken:   hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  })
  if (!user) { res.status(400); throw new Error('Reset link invalid ya expire ho gaya hai') }

  user.password             = req.body.password
  user.passwordResetToken   = undefined
  user.passwordResetExpires = undefined
  await user.save()
  sendTokenResponse(user, 200, res, 'Password reset ho gaya')
})

// @PUT /api/auth/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const user = await User.findById(req.user._id).select('+password')

  if (!(await user.matchPassword(currentPassword))) {
    res.status(401); throw new Error('Purana password galat hai')
  }
  if (currentPassword === newPassword) {
    res.status(400); throw new Error('Naya password purane se alag hona chahiye')
  }

  user.password = newPassword
  await user.save()
  sendTokenResponse(user, 200, res, 'Password change ho gaya')
})

module.exports = {
  register, login, getMe, logout,
  googleAuth, refreshToken,
  forgotPassword, resetPassword, changePassword,
}
