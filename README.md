# ShopKart — Full-Stack E-Commerce & Product Management Platform

A complete MERN-stack (MongoDB, Express, React, Node.js) online store with an Amazon-style UI —
built for you to run locally, customize, and deploy.

## ✨ Features

**Storefront (customer-facing)**
- Two-tier navy/orange navbar with live search, category menu, cart badge, account dropdown (matches the Amazon reference screenshots you provided)
- Homepage with rotating hero banner, category tiles, "Deals for you" and "New arrivals" rails
- Product listing with keyword search, category filters, price range, minimum rating, and sorting
- Product detail page: image gallery, price/MRP/discount, stock status, specifications, bullet highlights, related products
- Customer reviews & star ratings (one review per user per product)
- Cart that works for guests (stored locally) and automatically merges into the account cart on login
- Multi-step checkout: shipping address → payment method → order review → order confirmation
- Order history with a visual status tracker (Placed → Processing → Shipped → Out for Delivery → Delivered)
- Account settings (update name/password)
- Fully responsive: mobile hamburger menu, tablet and desktop breakpoints

**Admin / Product Management**
- Protected `/admin` area (role-based, only users with `role: "admin"` can access)
- Dashboard: total products, customers, orders, revenue, order-status breakdown, low-stock alerts
- Product management: create, edit, delete products — brand, category, price, MRP, stock, images, bullet highlights, specifications, featured flag
- Order management: view every order, update its status

**Backend / API**
- JWT authentication with bcrypt password hashing
- Role-based authorization middleware (`protect`, `admin`)
- RESTful API for auth, products, cart, orders, and admin stats
- Server-side price and stock validation on checkout (never trusts client-submitted prices)
- Centralized error handling with clean JSON error responses
- MongoDB text index for fast keyword search across title/description/brand/category
- Seed script that populates the database with 2 demo users and 23 realistic products across 8 categories

## 🗂️ Project Structure

```
ecommerce-app/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/              # Route logic (auth, products, cart, orders, admin)
│   ├── middleware/                # JWT auth, admin guard, error handler
│   ├── models/                   # Mongoose schemas (User, Product, Order, Cart)
│   ├── routes/                   # Express routers
│   ├── seed/seedData.js          # Demo data importer
│   ├── utils/generateToken.js
│   ├── server.js                 # App entry point
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/axios.js          # Configured axios instance (auto-attaches JWT)
    │   ├── context/               # AuthContext, CartContext
    │   ├── components/            # Navbar, Footer, ProductCard, Rating, etc.
    │   ├── pages/                 # Home, Search, ProductDetail, Cart, Checkout, Orders...
    │   ├── pages/admin/            # AdminLayout, Dashboard, ProductList, ProductForm, Orders
    │   ├── App.jsx / main.jsx
    │   └── index.css
    ├── tailwind.config.js         # Amazon-inspired color palette (navy / accent orange)
    ├── vite.config.js             # Dev server + /api proxy to backend
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) v18 or later
- A MongoDB database — either:
  - [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally, **or**
  - A free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (recommended if you don't want to install MongoDB)

### 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and fill in your own values:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce_db      # or your Atlas connection string
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Seed the database with demo users and 23 sample products:

```bash
npm run seed
```

This prints demo login credentials:
- **Admin:** `admin@example.com` / `admin123`
- **Customer:** `customer@example.com` / `customer123`

Demo accounts for testing. Razorpay runs in test mode, so no real money is involved. Data may be reset.

Start the API server:

```bash
npm run dev        # with nodemon (auto-restart)
# or
npm start
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health` to confirm it's up.

### 2. Frontend setup

In a **new terminal**:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies all `/api/*` calls to the backend automatically (see `vite.config.js`), so no extra configuration is needed for local development.

### 3. Try it out
1. Browse the homepage, search for products, filter by category/price/rating.
2. Add items to your cart as a guest, then create an account — your cart carries over automatically.
3. Complete checkout (any payment method — this is a demo, no real payment is processed).
4. Sign in as `admin@example.com` / `admin123` and open **Admin Dashboard** from the account menu to manage products and orders.

## 🌐 Deploying (hosting it live)

You have two simple options:

**Option A — Same server (single deployment)**
1. `cd frontend && npm run build` — outputs static files to `frontend/dist`
2. Set `NODE_ENV=production` in the backend `.env`. `server.js` is already wired to serve `frontend/dist` and handle client-side routing when `NODE_ENV=production`.
3. Deploy the whole `ecommerce-app` folder to any Node host (Render, Railway, an EC2/VPS, etc.), run `npm install && npm run build` in `frontend`, then `npm start` in `backend`.
4. Point `MONGO_URI` at a MongoDB Atlas cluster (Atlas has a free tier) so your data persists in the cloud.

**Option B — Separate hosting (e.g. frontend on Vercel/Netlify, backend on Render/Railway)**
1. Deploy `backend/` to Render/Railway/Fly.io. Set the environment variables from `.env.example`, including a production `MONGO_URI` and a strong `JWT_SECRET`.
2. Deploy `frontend/` to Vercel/Netlify. Set `VITE_API_URL` to your deployed backend's URL, then update `src/api/axios.js`'s `baseURL` to use `import.meta.env.VITE_API_URL` instead of the relative `/api` path (only needed if frontend and backend are on different domains).
3. Update `CLIENT_URL` in the backend `.env` to your deployed frontend URL, so CORS allows it.

## 🔒 Security notes for going to production
- Change `JWT_SECRET` to a long, random, secret value — never commit it.
- Use HTTPS in production (most hosts provide this automatically).
- Consider rate-limiting the auth routes (`express-rate-limit`) to slow down brute-force attempts.
- Replace the demo admin password immediately, or delete the seeded demo accounts before going live.
- This demo checkout does not integrate a real payment gateway. For real payments, integrate a provider like Razorpay, Stripe, or PayPal and confirm payment server-side via their webhook before marking an order paid.

## 🛠️ Tech Stack
- **Frontend:** React 18, React Router 6, Tailwind CSS, Axios, react-hot-toast, react-icons, Vite
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs
- **Sample images:** picsum.photos placeholders (swap for your own product photos any time — just replace the `images` array on each product)

---
Built as a starting point — feel free to extend it with wishlists, coupons, a real payment gateway, product variants (size/color), or seller multi-tenancy as your next steps.
