# 🛒 E-Commerce Backend API

Full-featured REST API built with **Node.js, Express.js, MongoDB, JWT Auth (Access + Refresh Tokens) & Stripe**.

Built by **Swoyanshu Sekhar Swain**

---

## 🗂️ Project Structure

```
ecommerce-backend/
├── src/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # Register, Login, Refresh, Logout
│   │   ├── cartController.js  # Cart CRUD
│   │   ├── orderController.js # Orders + Stripe
│   │   └── productController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT protect + authorize
│   │   └── error.js           # Global error handler + asyncHandler
│   ├── models/
│   │   ├── Cart.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   └── productRoutes.js
│   ├── utils/
│   │   └── jwt.js             # Token generation helpers
│   └── server.js              # Entry point
├── .env.example
├── .gitignore
└── package.json
```

---

## ⚡ Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
# Fill in your MongoDB URI, JWT secrets, and Stripe keys
```

### 3. Run in development
```bash
npm run dev
```

### 4. Run in production
```bash
npm start
```

---

## 🔑 API Endpoints

### Auth (`/api/auth`)
| Method | Route | Description | Access |
|--------|-------|-------------|--------|
| POST | `/register` | Register new user | Public |
| POST | `/login` | Login user | Public |
| POST | `/refresh-token` | Get new access token | Public (cookie) |
| POST | `/logout` | Logout user | Private |
| GET  | `/me` | Get current user | Private |

### Products (`/api/products`)
| Method | Route | Description | Access |
|--------|-------|-------------|--------|
| GET | `/` | Get all products (search, filter, paginate) | Public |
| GET | `/:id` | Get single product | Public |
| POST | `/` | Create product | Admin |
| PUT | `/:id` | Update product | Admin |
| DELETE | `/:id` | Delete product | Admin |
| POST | `/:id/reviews` | Add a review | Private |

### Cart (`/api/cart`)
| Method | Route | Description | Access |
|--------|-------|-------------|--------|
| GET | `/` | Get user cart | Private |
| POST | `/` | Add item to cart | Private |
| PUT | `/:productId` | Update item quantity | Private |
| DELETE | `/:productId` | Remove item | Private |
| DELETE | `/` | Clear entire cart | Private |

### Orders (`/api/orders`)
| Method | Route | Description | Access |
|--------|-------|-------------|--------|
| POST | `/` | Create order + Stripe Payment Intent | Private |
| GET | `/my-orders` | Get my orders | Private |
| GET | `/:id` | Get single order | Private |
| PUT | `/:id/pay` | Mark order as paid | Private |
| GET | `/` | Get all orders | Admin |
| PUT | `/:id/status` | Update order status | Admin |

---

## 🔐 Authentication Flow

```
Register/Login → Access Token (15min) + Refresh Token (7d, HTTP-only cookie)
                         ↓
              Use Access Token in headers: Authorization: Bearer <token>
                         ↓
              When expired → POST /api/auth/refresh-token → New Access Token
```

---

## 💳 Stripe Payment Flow

```
1. POST /api/orders  →  Backend creates order + Stripe PaymentIntent
2. Backend returns   →  clientSecret to frontend
3. Frontend calls    →  stripe.confirmCardPayment(clientSecret, cardElement)
4. Stripe confirms   →  Frontend calls PUT /api/orders/:id/pay
5. Order marked paid →  Stock reduced, cart cleared
```

---

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Auth**: JWT (Access Token + Refresh Token)
- **Payments**: Stripe API
- **Security**: bcryptjs, HTTP-only cookies, CORS

---

## 🚀 Git Push Instructions

```bash
# 1. Initialize git repo
git init

# 2. Add all files
git add .

# 3. Commit
git commit -m "feat: initial backend setup - auth, products, cart, orders, stripe"

# 4. Create repo on GitHub named: ecommerce-backend
# 5. Link and push
git remote add origin https://github.com/Swoyanshu07/ecommerce-backend.git
git branch -M main
git push -u origin main
```
