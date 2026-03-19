const asyncHandler = require('express-async-handler')
const { sendEmail } = require('../utils/emailUtils')

// ─── @POST /api/contact ───────────────────────────────────
const sendContactMessage = asyncHandler(async (req, res) => {
  const { name, email, topic, message } = req.body

  if (!name || !email || !message) {
    res.status(400)
    throw new Error('Name, email, and message are required')
  }
  if (message.length < 10) {
    res.status(400)
    throw new Error('Message must be at least 10 characters')
  }

  // Send to support inbox
  await sendEmail({
    to: process.env.EMAIL_USER,
    subject: `[LuxeStore Contact] ${topic || 'General Enquiry'} — from ${name}`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;padding:32px;background:#f5f5f7;border-radius:12px">
        <h2 style="margin-bottom:16px;color:#141420">New Contact Message</h2>
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          <tr><td style="padding:6px 0;color:#5c5c7a;width:80px">Name</td><td style="padding:6px 0;font-weight:600">${name}</td></tr>
          <tr><td style="padding:6px 0;color:#5c5c7a">Email</td><td style="padding:6px 0"><a href="mailto:${email}">${email}</a></td></tr>
          <tr><td style="padding:6px 0;color:#5c5c7a">Topic</td><td style="padding:6px 0">${topic || 'General Enquiry'}</td></tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#fff;border-radius:8px;font-size:14px;line-height:1.7;color:#252538">
          ${message.replace(/\n/g, '<br>')}
        </div>
      </div>
    `,
  })

  // Auto-reply to the user
  await sendEmail({
    to: email,
    subject: '✦ We received your message — LuxeStore',
    html: `
      <div style="font-family:sans-serif;max-width:460px;margin:0 auto;padding:36px 24px;background:#0a0a14;color:#e8e8ed;border-radius:14px">
        <div style="font-size:22px;font-weight:800;color:#fbbf24;margin-bottom:14px">LuxeStore ✦</div>
        <h2 style="font-size:18px;margin-bottom:8px">Got your message, ${name}!</h2>
        <p style="color:#a8a8bb;line-height:1.7">Thanks for reaching out. Our team will get back to you at <strong style="color:#e8e8ed">${email}</strong> within 2 hours during business hours.</p>
        <p style="margin-top:20px;font-size:12px;color:#5c5c7a">© 2026 LuxeStore. All rights reserved.</p>
      </div>
    `,
  })

  res.status(200).json({ success: true, message: 'Message sent! We\'ll reply within 2 hours.' })
})

// ─── @POST /api/contact/newsletter ───────────────────────
const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body
  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    res.status(400)
    throw new Error('Valid email is required')
  }

  // In production: save to a Newsletter model or a service like Mailchimp
  await sendEmail({
    to: email,
    subject: '✦ You\'re in — LuxeStore Newsletter',
    html: `
      <div style="font-family:sans-serif;max-width:460px;margin:0 auto;padding:36px 24px;background:#0a0a14;color:#e8e8ed;border-radius:14px">
        <div style="font-size:22px;font-weight:800;color:#fbbf24;margin-bottom:14px">LuxeStore ✦</div>
        <h2 style="font-size:18px;margin-bottom:8px">Welcome to the inner circle!</h2>
        <p style="color:#a8a8bb;line-height:1.7">You'll be the first to know about new arrivals, exclusive deals, and curated picks. Expect great things in your inbox.</p>
        <p style="margin-top:20px;font-size:12px;color:#5c5c7a">You can unsubscribe at any time. © 2026 LuxeStore.</p>
      </div>
    `,
  })

  res.json({ success: true, message: 'Subscribed successfully!' })
})

module.exports = { sendContactMessage, subscribeNewsletter }
