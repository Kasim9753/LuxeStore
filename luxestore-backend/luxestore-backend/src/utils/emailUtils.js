const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

// ─── Generic send ─────────────────────────────────────────
const sendEmail = async ({ to, subject, html, text }) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'LuxeStore <noreply@luxestore.com>',
    to,
    subject,
    html,
    text,
  }
  const info = await transporter.sendMail(mailOptions)
  return info
}

// ─── Welcome email ────────────────────────────────────────
const sendWelcomeEmail = async (user) => {
  await sendEmail({
    to: user.email,
    subject: '✦ Welcome to LuxeStore',
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:40px 24px;background:#0a0a14;color:#e8e8ed;border-radius:16px">
        <div style="font-size:28px;font-weight:800;margin-bottom:8px;color:#fbbf24">LuxeStore ✦</div>
        <h1 style="font-size:22px;margin-bottom:12px;color:#e8e8ed">Welcome, ${user.name}!</h1>
        <p style="color:#a8a8bb;line-height:1.7">You've joined a community that believes the objects you surround yourself with shape the life you live.</p>
        <a href="${process.env.CLIENT_URL}/products" style="display:inline-block;margin-top:24px;padding:12px 28px;background:#fbbf24;color:#0a0a14;border-radius:99px;font-weight:700;text-decoration:none">
          Start Shopping →
        </a>
        <p style="margin-top:32px;font-size:12px;color:#5c5c7a">© 2026 LuxeStore. All rights reserved.</p>
      </div>
    `,
  })
}

// ─── Order confirmation email ─────────────────────────────
const sendOrderConfirmationEmail = async (user, order) => {
  const itemsHTML = order.items
    .map(item => `<tr><td style="padding:8px 0;color:#a8a8bb">${item.name}</td><td style="padding:8px 0;text-align:right;color:#e8e8ed">x${item.quantity}</td><td style="padding:8px 0;text-align:right;color:#fbbf24">$${(item.price * item.quantity).toFixed(2)}</td></tr>`)
    .join('')

  await sendEmail({
    to: user.email,
    subject: `✦ Order Confirmed — ${order.orderNumber}`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:40px 24px;background:#0a0a14;color:#e8e8ed;border-radius:16px">
        <div style="font-size:24px;font-weight:800;color:#fbbf24;margin-bottom:16px">LuxeStore ✦</div>
        <h1 style="font-size:20px;margin-bottom:8px">Order Confirmed!</h1>
        <p style="color:#a8a8bb">Order #: <strong style="color:#fbbf24">${order.orderNumber}</strong></p>
        <table style="width:100%;border-collapse:collapse;margin:24px 0">
          <tr style="border-bottom:1px solid #252538"><th style="text-align:left;padding:8px 0;font-size:11px;color:#5c5c7a;text-transform:uppercase">Item</th><th style="text-align:right;font-size:11px;color:#5c5c7a;text-transform:uppercase">Qty</th><th style="text-align:right;font-size:11px;color:#5c5c7a;text-transform:uppercase">Price</th></tr>
          ${itemsHTML}
          <tr style="border-top:1px solid #252538"><td colspan="2" style="padding-top:12px;color:#a8a8bb;font-weight:600">Total</td><td style="padding-top:12px;text-align:right;font-size:18px;font-weight:800;color:#fbbf24">$${order.pricing.total.toFixed(2)}</td></tr>
        </table>
        <p style="font-size:13px;color:#5c5c7a;margin-top:32px">© 2026 LuxeStore</p>
      </div>
    `,
  })
}

// ─── Password reset email ─────────────────────────────────
const sendPasswordResetEmail = async (user, resetToken) => {
  const resetURL = `${process.env.CLIENT_URL}/reset-password/${resetToken}`
  await sendEmail({
    to: user.email,
    subject: 'LuxeStore — Password Reset Request',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:40px 24px;background:#0a0a14;color:#e8e8ed;border-radius:16px">
        <div style="font-size:22px;font-weight:800;color:#fbbf24;margin-bottom:16px">LuxeStore ✦</div>
        <h1 style="font-size:18px;margin-bottom:8px">Reset Your Password</h1>
        <p style="color:#a8a8bb;line-height:1.7">Hi ${user.name}, click below to reset your password. This link expires in 10 minutes.</p>
        <a href="${resetURL}" style="display:inline-block;margin-top:20px;padding:12px 28px;background:#fbbf24;color:#0a0a14;border-radius:99px;font-weight:700;text-decoration:none">
          Reset Password →
        </a>
        <p style="margin-top:24px;font-size:12px;color:#5c5c7a">If you didn't request this, safely ignore this email.</p>
      </div>
    `,
  })
}

module.exports = { sendEmail, sendWelcomeEmail, sendOrderConfirmationEmail, sendPasswordResetEmail }
