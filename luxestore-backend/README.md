# LuxeStore Backend API

Node.js + Express + MongoDB REST API for the LuxeStore e-commerce platform.

---

## 🗂 Folder Structure

```
luxestore-backend/
├── src/
│   ├── server.js              ← Entry point
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── orderController.js
│   │   ├── cartController.js
│   │   ├── reviewController.js
│   │   ├── userController.js
│   │   ├── paymentController.js
│   │   ├── contactController.js
│   │   └── uploadController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   ├── Review.js
│   │   └── Cart.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── userRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── contactRoutes.js
│   │   └── uploadRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   └── utils/
│       ├── jwtUtils.js
│       ├── emailUtils.js
│       ├── seeder.js
│       └── api.frontend.js    ← Drop into React frontend
├── uploads/                   ← Local upload temp dir
├── .env.example
└── package.json
```

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
cd luxestore-backend
npm install
```

### 2. Set up environment
```bash
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, etc.
```

### 3. Seed the database
```bash
npm run seed
# Creates admin user + 10 sample products
# Admin: admin@luxestore.com / admin123456
```

### 4. Start development server
```bash
npm run dev
# Runs on http://localhost:5000
```

---

## 🔗 API Endpoints

### Auth — `/api/auth`
| Method | Endpoint                  | Auth     | Description            |
|--------|---------------------------|----------|------------------------|
| POST   | `/register`               | Public   | Register new user      |
| POST   | `/login`                  | Public   | Login                  |
| GET    | `/me`                     | User     | Get current user       |
| POST   | `/forgot-password`        | Public   | Request password reset |
| POST   | `/reset-password/:token`  | Public   | Reset password         |
| PUT    | `/change-password`        | User     | Change password        |

### Products — `/api/products`
| Method | Endpoint            | Auth     | Description                          |
|--------|---------------------|----------|--------------------------------------|
| GET    | `/`                 | Public   | Get all products (with filters)      |
| GET    | `/featured`         | Public   | Get featured products                |
| GET    | `/categories`       | Public   | Get all category names               |
| GET    | `/slug/:slug`       | Public   | Get product by slug                  |
| GET    | `/:id`              | Public   | Get product by ID                    |
| GET    | `/:id/related`      | Public   | Get related products                 |
| POST   | `/`                 | Admin    | Create product                       |
| PUT    | `/:id`              | Admin    | Update product                       |
| DELETE | `/:id`              | Admin    | Soft-delete product                  |

**Query params for GET /:** `page`, `limit`, `category`, `minPrice`, `maxPrice`, `search`, `sort` (price_asc|price_desc|rating|popular|-createdAt), `badge`, `featured`

### Cart — `/api/cart`
| Method | Endpoint        | Auth  | Description          |
|--------|-----------------|-------|----------------------|
| GET    | `/`             | User  | Get user's cart      |
| POST   | `/`             | User  | Add item to cart     |
| PUT    | `/:productId`   | User  | Update item quantity |
| DELETE | `/:productId`   | User  | Remove item          |
| DELETE | `/`             | User  | Clear cart           |

### Orders — `/api/orders`
| Method | Endpoint          | Auth   | Description            |
|--------|-------------------|--------|------------------------|
| POST   | `/`               | User   | Create order           |
| GET    | `/my-orders`      | User   | Get my orders          |
| GET    | `/:id`            | User   | Get single order       |
| PUT    | `/:id/pay`        | User   | Mark order as paid     |
| GET    | `/`               | Admin  | Get all orders         |
| PUT    | `/:id/status`     | Admin  | Update order status    |

### Reviews — `/api/reviews`
| Method | Endpoint                     | Auth  | Description           |
|--------|------------------------------|-------|-----------------------|
| GET    | `/product/:productId`        | Public| Get product reviews   |
| POST   | `/`                          | User  | Submit review         |
| PUT    | `/:id`                       | User  | Update own review     |
| DELETE | `/:id`                       | User  | Delete own review     |

### Users — `/api/users`
| Method | Endpoint                   | Auth   | Description              |
|--------|----------------------------|--------|--------------------------|
| PUT    | `/profile`                 | User   | Update profile           |
| POST   | `/address`                 | User   | Add shipping address     |
| DELETE | `/address/:addressId`      | User   | Remove address           |
| POST   | `/wishlist/:productId`     | User   | Toggle wishlist item     |
| GET    | `/`                        | Admin  | Get all users            |
| DELETE | `/:id`                     | Admin  | Delete user              |
| PUT    | `/:id/role`                | Admin  | Change user role         |

### Payment — `/api/payment`
| Method | Endpoint           | Auth  | Description                  |
|--------|--------------------|-------|------------------------------|
| GET    | `/config`          | Public| Get Stripe publishable key   |
| POST   | `/create-intent`   | User  | Create Stripe PaymentIntent  |
| POST   | `/webhook`         | Stripe| Stripe webhook handler       |

### Contact — `/api/contact`
| Method | Endpoint        | Auth   | Description             |
|--------|-----------------|--------|-------------------------|
| POST   | `/`             | Public | Send contact message    |
| POST   | `/newsletter`   | Public | Subscribe to newsletter |

### Upload — `/api/upload`
| Method | Endpoint     | Auth   | Description              |
|--------|--------------|--------|--------------------------|
| POST   | `/product`   | Admin  | Upload product image     |
| POST   | `/avatar`    | User   | Upload user avatar       |
| DELETE | `/`          | Admin  | Delete image (Cloudinary)|

---

## 🔒 Authentication

All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🌐 Connect Frontend

Copy `src/utils/api.frontend.js` into your React project at `src/services/api.js`.

Add to your React `.env`:
```
VITE_API_URL=http://localhost:5000/api
```

Example usage in a React component:
```js
import { productAPI, authAPI } from './services/api'

// Login
const { token, user } = await authAPI.login({ email, password })
localStorage.setItem('luxe_token', token)

// Fetch products with filters
const { data, pagination } = await productAPI.getAll({ category: 'Audio', sort: 'price_asc' })

// Add to cart
await cartAPI.add(productId, 1)
```

---

## 🛠 Tech Stack

| Layer       | Technology                              |
|-------------|----------------------------------------|
| Runtime     | Node.js 20+                             |
| Framework   | Express 4                               |
| Database    | MongoDB + Mongoose                      |
| Auth        | JWT (jsonwebtoken) + bcryptjs           |
| Payments    | Stripe                                  |
| Email       | Nodemailer                              |
| File Upload | Multer + Cloudinary                     |
| Security    | Helmet, CORS, express-rate-limit        |
| Validation  | express-async-handler + Mongoose schema |

---

## ⚙️ Environment Variables

See `.env.example` for all required variables.

Minimum required to run:
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — Any long random string
- `PORT` — (optional, defaults to 5000)


<!-- mongodb+srv://shekhkasim:kasim780@cluster0.vh8wiqq.mongodb.net/mernDB?retryWrites=true&w=majority -->