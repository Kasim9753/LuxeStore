const asyncHandler = require('express-async-handler')
const User = require('../models/User')

// ─── @PUT /api/users/profile ──────────────────────────────
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone, avatar },
    { new: true, runValidators: true }
  )
  res.json({ success: true, message: 'Profile updated', user })
})

// ─── @POST /api/users/address ─────────────────────────────
const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  const { isDefault, ...addressData } = req.body

  if (isDefault) {
    user.addresses.forEach(a => (a.isDefault = false))
  }
  user.addresses.push({ ...addressData, isDefault: !!isDefault })
  await user.save()
  res.status(201).json({ success: true, message: 'Address added', addresses: user.addresses })
})

// ─── @DELETE /api/users/address/:addressId ────────────────
const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  user.addresses = user.addresses.filter(a => a._id.toString() !== req.params.addressId)
  await user.save()
  res.json({ success: true, message: 'Address removed', addresses: user.addresses })
})

// ─── @POST /api/users/wishlist/:productId ─────────────────
const toggleWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  const productId = req.params.productId
  const idx = user.wishlist.indexOf(productId)

  let action
  if (idx >= 0) {
    user.wishlist.splice(idx, 1)
    action = 'removed'
  } else {
    user.wishlist.push(productId)
    action = 'added'
  }
  await user.save()
  res.json({ success: true, message: `Product ${action} in wishlist`, wishlist: user.wishlist })
})

// ─── Admin: @GET /api/users ───────────────────────────────
const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query
  const skip = (page - 1) * limit
  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(),
  ])
  res.json({ success: true, data: users, pagination: { page: Number(page), total } })
})

// ─── Admin: @DELETE /api/users/:id ────────────────────────
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }
  if (user.role === 'admin') {
    res.status(400)
    throw new Error('Cannot delete an admin user')
  }
  await user.remove()
  res.json({ success: true, message: 'User deleted' })
})

// ─── Admin: @PUT /api/users/:id/role ──────────────────────
const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true }
  )
  if (!user) {
    res.status(404)
    throw new Error('User not found')
  }
  res.json({ success: true, message: 'Role updated', user })
})

module.exports = { updateProfile, addAddress, deleteAddress, toggleWishlist, getAllUsers, deleteUser, updateUserRole }
