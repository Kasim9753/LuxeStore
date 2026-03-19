// src/utils/envCheck.js
// Server start hone pe run hota hai — missing variables warn karta hai

const required = [
  { key: 'MONGO_URI',   desc: 'MongoDB connection string' },
  { key: 'JWT_SECRET',  desc: 'JWT secret key' },
]

const optional = [
  { key: 'EMAIL_USER',             desc: 'Email (nodemailer) — forgot password ke liye' },
  { key: 'CLOUDINARY_CLOUD_NAME',  desc: 'Cloudinary — image upload ke liye' },
  { key: 'STRIPE_SECRET_KEY',      desc: 'Stripe — payment ke liye' },
]

function checkEnv() {
  const missing  = []
  const warnings = []

  for (const { key, desc } of required) {
    if (!process.env[key]) missing.push(`  ❌ ${key} — ${desc}`)
  }

  for (const { key, desc } of optional) {
    if (!process.env[key]) warnings.push(`  ⚠️  ${key} — ${desc}`)
  }

  if (missing.length > 0) {
    console.error('\n🚨 REQUIRED environment variables missing:')
    missing.forEach(m => console.error(m))
    console.error('\n👉 .env.example se .env banao aur fill karo\n')
    process.exit(1)
  }

  if (warnings.length > 0) {
    console.warn('\n⚠️  Optional variables set nahi hain (kuch features kaam nahi karenge):')
    warnings.forEach(w => console.warn(w))
    console.warn('')
  }
}

module.exports = checkEnv
