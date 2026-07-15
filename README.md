# Local Online Marketplace

A production-ready full-stack marketplace connecting local sellers with buyers —
with full **product transparency**: every product gets a QR code that opens a
farm-to-shelf **Product Journey** timeline (harvest → quality check → cleaning →
packing → transport → warehouse → local shop → delivery).

This repository was rebuilt on top of the existing project structure: the original
React frontend (components, routing, theme) was kept and repaired, and a complete
production-grade Node.js/Express/MongoDB backend was implemented from scratch to
replace the missing/broken API layer.

---

## 1. Tech Stack

**Frontend:** React 18, React Router 6, Material UI 5, Framer Motion, Axios, Recharts
**Backend:** Node.js, Express 4, MongoDB + Mongoose 8
**Auth:** JWT (access + refresh tokens), bcrypt password hashing
**File storage:** Cloudinary (optional) with automatic local-disk fallback
**QR Codes:** generated server-side with the `qrcode` package
**Security:** Helmet, CORS, rate limiting, mongo-sanitize, xss-clean, express-validator
**Deployment:** Docker + docker-compose (Mongo + API + Nginx-served SPA)

---

## 2. Project Structure

```
local Market/
├── backend/                   Express API
│   ├── config/                db.js, cloudinary.js
│   ├── controllers/           route handlers (business logic)
│   ├── routes/                Express routers, one per resource
│   ├── models/                Mongoose schemas
│   ├── middleware/             auth, error handling, rate limiting, upload, validation
│   ├── services/               upload abstraction (Cloudinary/local)
│   ├── utils/                  JWT helpers, QR generation, API response/error helpers
│   ├── validators/             express-validator rule sets
│   ├── seed/                   database seed script
│   ├── uploads/                local file fallback storage
│   ├── app.js / server.js
│   └── Dockerfile
│
├── local-marketplace/          React frontend (CRA + craco)
│   ├── src/
│   │   ├── components/         auth, products, buyer, seller, admin, reviews, common
│   │   ├── pages/               Home, ProductJourney, Tracking, Dashboards, etc.
│   │   ├── context/             AuthContext, CartContext
│   │   ├── services/             one file per API resource (axios wrappers)
│   │   ├── styles/               theme.js, GlobalStyles.js
│   │   └── App.js
│   └── Dockerfile / nginx.conf
│
└── docker-compose.yml           Mongo + backend + frontend, one command deploy
```

---

## 3. Quick Start (local development, no Docker)

### Prerequisites
- Node.js 18+ and npm
- A MongoDB instance (local `mongod`, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 3.1 Backend

```bash
cd backend
cp .env.example .env      # edit MONGO_URI if not using local default
npm install
npm run seed               # populates 50 sellers, 500 products, reviews, orders, etc.
npm run dev                 # starts on http://localhost:5000
```

Health check: `GET http://localhost:5000/api/health`

### 3.2 Frontend

```bash
cd local-marketplace
cp .env.example .env       # REACT_APP_API_URL defaults to http://localhost:5000/api
npm install
npm start                    # starts on http://localhost:3000
```

### 3.3 Demo accounts (created by the seed script)

| Role   | Email                     | Password     |
|--------|----------------------------|--------------|
| Admin  | admin@localmarket.com      | Admin@12345  |
| Seller | seller@localmarket.com     | Seller@123   |
| Buyer  | buyer@localmarket.com      | Buyer@123    |

The Login page also has one-click buttons to autofill these.

Demo coupon codes: `WELCOME10`, `FLAT50`, `LOCAL20`

---

## 4. Running with Docker (recommended for a full, one-command deploy)

```bash
# from the project root ("local Market/")
docker compose up --build
```

This starts:
- **mongo** on `localhost:27017` (persistent volume)
- **backend** on `localhost:5000`
- **frontend** (built + served via Nginx) on `localhost:3000`

Seed the database once containers are healthy:

```bash
docker compose exec backend npm run seed
```

Override secrets/config via a `.env` file next to `docker-compose.yml` (see
`docker-compose.yml` for the full list of overridable variables: `JWT_SECRET`,
`JWT_REFRESH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `REACT_APP_API_URL`).

---

## 5. Environment Variables

### backend/.env
| Variable | Description | Default |
|---|---|---|
| `NODE_ENV` | `development` / `production` | `development` |
| `PORT` | API port | `5000` |
| `CLIENT_URL` | Frontend origin, used for CORS + QR journey links | `http://localhost:3000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/local_marketplace` |
| `JWT_SECRET` / `JWT_EXPIRE` | Access token secret / TTL | — / `15m` |
| `JWT_REFRESH_SECRET` / `JWT_REFRESH_EXPIRE` | Refresh token secret / TTL | — / `30d` |
| `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET` | Optional — if unset, uploads are stored on local disk under `/uploads` and served statically | unset |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded admin account credentials | see `.env.example` |

### local-marketplace/.env
| Variable | Description | Default |
|---|---|---|
| `REACT_APP_API_URL` | Base URL of the backend API | `http://localhost:5000/api` |

---

## 6. Core Features Implemented

### Authentication & Authorization
- Register / Login / Logout, JWT access + refresh token rotation (auto-refresh via Axios interceptor)
- Forgot / Reset password (token-based, 15-minute expiry)
- Role-based route protection: **buyer**, **seller**, **admin**
- Seller accounts require admin approval before they can list products

### Buyer
- Home page, category browsing, search/filter/sort, pagination
- Product detail page with image gallery, videos, reviews, related products
- Cart (server-persisted), coupon codes, checkout, order history, live order tracking
- Wishlist, saved addresses, profile management, notifications

### Seller
- Dashboard with revenue/orders/monthly-sales chart, low-stock alerts, top products
- Full product CRUD with image/video upload
- **Product Journey editor** — add farm-to-shelf steps (stage, title, description, photos, location)
- Order management (update order status → auto-updates buyer-facing shipment tracker)
- Customer list with lifetime spend

### Admin
- Platform-wide analytics (revenue chart, buyer/seller/product counts)
- Approve/reject sellers, block/unblock any user
- Global product, order, and review moderation views

### QR Code / Product Journey (the platform's signature feature)
- Every product automatically gets a QR code at creation time, pointing to
  `/journey/:productId`
- The Journey page renders a timeline (icons per stage, photos, location, timestamps)
- A `/scan` entry page lets you paste a scanned link/ID if you don't have a physical
  camera handy in the dev environment

### Security & Reliability
- Helmet, CORS allow-list, rate limiting (general + stricter on auth routes)
- express-mongo-sanitize + xss-clean against injection/XSS
- Centralized error handler — Mongoose cast/validation/duplicate-key errors,
  JWT errors, and "database unavailable" all return clean JSON with correct status codes
  (the API never crashes or hangs if MongoDB is temporarily unreachable)

---

## 7. API Overview

All endpoints are prefixed with `/api`. Full route list (67 endpoints):

```
/api/auth        register, login, logout, refresh, me, forgot-password, reset-password
/api/users        profile, change-password, addresses (CRUD)
/api/products      list/search/filter, detail, related, create/update/delete, video upload
/api/categories    list, detail, create/update/delete (admin)
/api/cart           get, add, update item, remove item, clear, apply coupon
/api/wishlist        get, toggle
/api/orders           place order (checkout), my orders, seller orders, detail, status update,
                       cancel, tracking
/api/reviews          list by product, create, delete, like, reply
/api/journey           get by product (public — what the QR opens), add/update/delete step
/api/seller             dashboard stats, my products, my customers
/api/admin               dashboard stats, sellers, buyers, approve seller, block user,
                          all products, all orders, all reviews
/api/notifications        list, mark read, mark all read
/api/coupons               list, create (admin), delete (admin)
```

Every list endpoint returns:
```json
{ "success": true, "message": "...", "data": [...], "meta": { "page": 1, "total": 500, "totalPages": 42 } }
```

---

## 8. Database Seed

`npm run seed` (inside `backend/`) populates:
- 15 categories
- 50 randomly generated sellers + 1 demo seller (85% pre-approved, rest pending — try
  logging in as admin to approve the rest)
- 80 randomly generated buyers + 1 demo buyer
- 500 products with images, pricing, stock, QR codes
- Product Journeys for the first 150 products
- 500 reviews
- 120 orders with realistic shipment tracking states
- 3 coupons

`npm run seed:destroy` wipes all collections without reseeding.

---

## 9. Notes on What Changed From the Original Project

- The backend did not exist beyond a broken placeholder `index.js` — it has been
  built from scratch following the clean-architecture folder layout requested
  (config / controllers / routes / models / services / middleware / utils / validators).
- The frontend's component structure, routing conventions, and MUI theme were kept.
  Every component that previously called a mock/localStorage-based "service" was
  rewritten to call the real REST API, with loading states, error handling, and
  correct data shapes.
- Two mock-data-only components (`ScannedProduct.js`, `FeaturedSellers.js`) were
  removed and replaced with real pages (`ProductJourney`, `ScanEntry`, seller cards
  on the Home page) backed by live data.
- Unused/broken dependencies (`bcryptjs` in the frontend, Node polyfills that were
  only needed for a placeholder backend import, mismatched `@mui/lab` version) were
  cleaned up so `npm run build` completes with zero errors or warnings.

---

## 10. Verified Working

- ✅ `npm install && npm run dev` starts the backend cleanly with no MongoDB required
  to boot (returns clean `503`s until you point `MONGO_URI` at a real database)
- ✅ `npm run build` on the frontend compiles with **zero errors, zero warnings**
- ✅ All 67 API routes verified to mount correctly (auth, products, cart, orders,
  journey, seller, admin, etc.)
- ✅ Global error handler verified for validation errors (400), not-found routes (404),
  and database-unavailable conditions (503) — the server never crashes
