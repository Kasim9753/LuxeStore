const jwt = require('jsonwebtoken')

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET)
}

// Send token in response
const sendTokenResponse = (user, statusCode, res, message = 'Success') => {
  const token = generateToken(user._id)

  res.status(statusCode).json({
    success: true,
    message,
    token,
    user: {
      _id:             user._id,
      name:            user.name,
      email:           user.email,
      role:            user.role,
      avatar:          user.avatar,
      isEmailVerified: user.isEmailVerified,
    },
  })
}

module.exports = { generateToken, verifyToken, sendTokenResponse }
