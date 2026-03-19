const mongoose = require('mongoose')
const dotenv   = require('dotenv')
dotenv.config({ path: require('path').resolve(__dirname, '../../.env') })
dotenv.config({ path: require('path').resolve(__dirname, '../../../.env') })

const User    = require('../models/User')
const Product = require('../models/Product')
const Order   = require('../models/Order')

// ── 200 Products ─────────────────────────────────────────
// ── Category image map (real Unsplash) ──────────────────
const IMAGE_MAP = {
  Audio:     'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
  Wearables: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
  Computing: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop',
  Camera:    'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=400&fit=crop',
  Visual:    'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=400&h=400&fit=crop',
  Lighting:  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop',
  Furniture: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&h=400&fit=crop',
  Lifestyle: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=400&h=400&fit=crop',
  Kitchen:   'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&h=400&fit=crop',
  Sports:    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&h=400&fit=crop',
}

function makeProducts() {
  const data = {
    Audio:     { emojis:['🎧','🔊','🎤','🎵','🎹','🥁','🎸','📻'], brands:['Aura','SoundMax','BeatPro','AudioX','WaveSound','ClearTone','BassBoom','EchoMaster'], types:['Wireless Headphones','Bluetooth Speaker','Studio Microphone','Soundbar','Earbuds','DAC Amplifier','Mixer','Portable Speaker'] },
    Wearables: { emojis:['⌚','💪','🏃','👓','🧠','🎯','🕶️','⌚'], brands:['NomadTech','FitPro','SmartLife','PulseX','VitalWear','ZenBand','ChronoFit','HealthSync'], types:['Smartwatch Ultra','Fitness Band','ECG Watch','Smart Glasses','Sleep Tracker','GPS Watch','Health Monitor','Smart Ring'] },
    Computing: { emojis:['💻','⌨️','🖱️','🖥️','💾','🖨️','📱','⚙️'], brands:['TechForge','CompuMax','DataPro','NexGen','CoreTech','ByteWorks','PixelCraft','SwiftComp'], types:['Mechanical Keyboard','Wireless Mouse','Gaming Monitor','USB-C Hub','Webcam HD','SSD Drive','Laptop Stand','Docking Station'] },
    Camera:    { emojis:['📷','🎥','📸','🎬','📹','🔭','🔬','🌄'], brands:['LensX','FramePro','VisionCam','ClearShot','OpticsPro','ShutterMax','FocusX','SnapMaster'], types:['DSLR Camera','Action Camera','Drone Camera','Camera Gimbal','Prime Lens','Ring Flash','Carbon Tripod','Camera Bag'] },
    Visual:    { emojis:['🖥️','📺','🎮','🕹️','📽️','🖼️','✨','🌈'], brands:['Prism','VisionMax','DisplayX','ScreenPro','LumeX','CrystalView','UltraVision','ClearDisplay'], types:['4K Gaming Monitor','Smart LED TV','4K Projector','VR Headset','Digital Photo Frame','LED Panel','OLED Display','Curved Monitor'] },
    Lighting:  { emojis:['💡','🔦','🕯️','🌟','⚡','🌙','☀️','🔆'], brands:['LunaLight','BrightMax','GlowX','RadiantCo','LightPro','LumeFlow','AuraGlow','ShineX'], types:['Smart Desk Lamp','LED Strip Lights','Smart Bulb','Ring Light','Floor Lamp','Under-Cabinet Light','Solar Garden Light','Night Light'] },
    Furniture: { emojis:['🪑','🛋️','🛏️','🪞','🪴','📦','🗄️','🪣'], brands:['CloudFurni','ErgoPro','ComfortX','DeskMax','ChairCo','ModernLiv','SpaceX','HomeMax'], types:['Ergonomic Chair','Standing Desk','Monitor Arm','Laptop Stand','Cable Manager','Bookshelf','Office Footrest','Desk Organizer'] },
    Lifestyle: { emojis:['🧘','💼','👜','🎒','🏆','🎁','🌿','⭐'], brands:['ZenLife','StylePro','CarryX','AdventureX','PremiumCo','LuxeLiving','EliteX','LifeMax'], types:['Meditation Cushion','Leather Wallet','Travel Backpack','Yoga Mat','Smart Water Bottle','Essential Oil Diffuser','Bluetooth Tracker','Planner Journal'] },
    Kitchen:   { emojis:['☕','🍳','🥘','🧊','🫖','🔪','🥄','🍽️'], brands:['BrewMaster','ChefPro','CookMax','KitchenX','CuisinePro','FreshCo','TasteX','MealPro'], types:['Espresso Machine','Air Fryer','Instant Pot','Blender Pro','Smart Kettle','Knife Set','Food Scale','Toaster Oven'] },
    Sports:    { emojis:['⚽','🏀','🎾','🏋️','🚴','🏊','🥊','🎿'], brands:['SportMax','FitGear','AthletePro','PowerX','EnduranceCo','SpeedX','StrongPro','ActiveMax'], types:['Resistance Bands','Adjustable Dumbbells','Yoga Block Set','Jump Rope','Foam Roller','Pull-up Bar','Cycling Helmet','Running Shoes'] },
  }
  const adj = ['Ultra','Pro','Max','Elite','Smart','Nano','Quantum','Turbo','Swift','Aero','Flex','Edge','Peak','Prime','Apex','Nova','Luxe','Pure','True','Plus']
  const products = []
  const cats = Object.keys(data)
  const perCat = Math.ceil(200 / cats.length) // 20 per cat

  cats.forEach(cat => {
    const { emojis, brands, types } = data[cat]
    for (let i = 0; i < perCat && products.length < 200; i++) {
      const brand     = brands[i % brands.length]
      const type      = types[i % types.length]
      const adjWord   = adj[Math.floor(Math.random() * adj.length)]
      const emoji     = emojis[i % emojis.length]
      const basePrice = Math.floor(Math.random() * 8000) + 299
      const hasSale   = Math.random() > 0.55
      const origPrice = hasSale ? Math.floor(basePrice * (1.15 + Math.random() * 0.35)) : null
      const badgeOptions = [null, null, 'New', 'Hot', ...(hasSale ? ['Sale','Sale'] : [])]
      const badge     = badgeOptions[Math.floor(Math.random() * badgeOptions.length)]
      const stock     = Math.floor(Math.random() * 80) + (Math.random() > 0.88 ? 0 : 3)
      const rating    = parseFloat((3.5 + Math.random() * 1.5).toFixed(1))

      products.push({
        name:             `${brand} ${adjWord} ${type}`,
        slug:             `${brand}-${adjWord}-${type}-${i+1}-${cat}`.toLowerCase().replace(/[\s\/]+/g,'-').replace(/[^a-z0-9-]/g,''),
        description:      `${brand} ${adjWord} ${type} ek premium ${cat.toLowerCase()} product hai. Latest technology ke saath banaya gaya hai jo aapki zindagi ko aur behtar banata hai. High quality materials aur rigorous testing ke baad market mein aaya hai.`,
        shortDescription: `${brand} ${adjWord} ${type} — best ${cat.toLowerCase()} experience`,
        price:            basePrice,
        originalPrice:    origPrice,
        category:         cat,
        brand,
        images:           [{ url: IMAGE_MAP[cat] || `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop`, alt: `${brand} ${type}` }],
        stock,
        badge:            badge === 'Sale' && !origPrice ? null : badge,
        rating,
        numReviews:       Math.floor(Math.random() * 600) + 5,
        isFeatured:       Math.random() > 0.82,
        isActive:         true,
        tags:             [cat.toLowerCase(), brand.toLowerCase(), type.split(' ')[0].toLowerCase()],
        specifications: [
          { key: 'Brand',    value: brand },
          { key: 'Type',     value: type },
          { key: 'Warranty', value: ['6 Months','1 Year','2 Years','3 Years'][Math.floor(Math.random()*4)] },
          { key: 'Color',    value: ['Black','White','Silver','Space Grey','Navy Blue','Rose Gold'][Math.floor(Math.random()*6)] },
        ],
      })
    }
  })
  return products.slice(0, 200)
}

// ── Seed ─────────────────────────────────────────────────
async function seed() {
  try {
    console.log('\n🔌 MongoDB se connect ho raha hai...')
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/luxestore')
    console.log('✅ MongoDB connected\n')

    await Promise.all([User.deleteMany(), Product.deleteMany(), Order.deleteMany()])
    console.log('🗑  Purana data saaf kiya')

    // Users
    const users = await User.create([
      { name: 'Admin User',   email: 'admin@luxestore.com', password: 'admin123456', role: 'admin', isEmailVerified: true },
      { name: 'Kasim Sheikh', email: 'kasim@gmail.com',     password: 'kasim123',   role: 'user',  isEmailVerified: true },
      { name: 'Priya Sharma', email: 'priya@example.com',   password: 'user123456', role: 'user',  isEmailVerified: true },
    ])
    console.log(`👤 ${users.length} users create kiye`)

    // Products
    const products = await Product.insertMany(makeProducts())
    console.log(`📦 ${products.length} products create kiye`)

    // Orders for Kasim (3 COD orders with different statuses)
    const kasim = users.find(u => u.email === 'kasim@gmail.com')
    const addr  = { name:'Kasim Sheikh', street:'House No. 5, Main Bazar', city:'Mumbai', state:'Maharashtra', zip:'400001', country:'India', phone:'9876543210' }

    const makeOrder = (num, prod, qty, status, historyItems, extra = {}) => {
      const price      = prod.price * qty
      const shipCost   = price >= 499 ? 0 : 49
      const tax        = Math.round(price * 0.18)
      const total      = price + shipCost + tax
      return {
        user: kasim._id,
        orderNumber: `LX-00000${num}`,
        items: [{ product: prod._id, name: prod.name, price: prod.price, quantity: qty, image: prod.images[0]?.url || '' }],
        shippingAddress: addr,
        paymentMethod: 'cod',
        pricing: { subtotal: price, shippingCost: shipCost, taxAmount: tax, discount: 0, total },
        status,
        isPaid: status === 'delivered',
        statusHistory: historyItems,
        ...extra,
      }
    }

    const now = Date.now()
    const d   = (days) => new Date(now - days * 86400000)

    await Order.create([
      makeOrder(1, products[0], 1, 'shipped',
        [
          { status:'pending',    message:'COD order place hua',        timestamp: d(5) },
          { status:'confirmed',  message:'Aapka order confirm ho gaya', timestamp: d(4) },
          { status:'processing', message:'Warehouse mein pack ho raha hai', timestamp: d(3) },
          { status:'shipped',    message:'Courier ko de diya — TRK123456789', timestamp: d(1) },
        ],
        { trackingNumber: 'TRK123456789IN' }
      ),
      makeOrder(2, products[5], 2, 'delivered',
        [
          { status:'pending',    message:'COD order place hua',   timestamp: d(15) },
          { status:'confirmed',  message:'Order confirm ho gaya', timestamp: d(14) },
          { status:'processing', message:'Pack ho raha hai',      timestamp: d(13) },
          { status:'shipped',    message:'Courier ko de diya',    timestamp: d(11) },
          { status:'delivered',  message:'Deliver ho gaya! 🎉',   timestamp: d(9)  },
        ],
        { isDelivered: true, deliveredAt: d(9), isPaid: true }
      ),
      makeOrder(3, products[12], 1, 'confirmed',
        [
          { status:'pending',   message:'COD order place hua',    timestamp: new Date(now - 2*3600000) },
          { status:'confirmed', message:'Order confirm ho gaya ✅', timestamp: new Date(now - 1*3600000) },
        ]
      ),
    ])
    console.log('📋 3 sample orders create kiye (kasim@gmail.com ke liye)\n')

    console.log('╔═══════════════════════════════════════════╗')
    console.log('║         🎉 SEEDING COMPLETE!              ║')
    console.log('╠═══════════════════════════════════════════╣')
    console.log('║  ADMIN   admin@luxestore.com              ║')
    console.log('║          password: admin123456             ║')
    console.log('║                                            ║')
    console.log('║  USER    kasim@gmail.com                   ║')
    console.log('║          password: kasim123                ║')
    console.log('╠═══════════════════════════════════════════╣')
    console.log(`║  Products: ${products.length} (10 categories × 20)    ║`)
    console.log('║  Orders:   3 (COD, kasim ke liye)         ║')
    console.log('║    LX-000001 → 🚚 Shipped                 ║')
    console.log('║    LX-000002 → ✅ Delivered                ║')
    console.log('║    LX-000003 → ✔  Confirmed               ║')
    console.log('╚═══════════════════════════════════════════╝')
    process.exit(0)
  } catch (err) {
    console.error('❌ Seeding fail hua:', err.message)
    process.exit(1)
  }
}
seed()
