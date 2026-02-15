# HonoCart E-Commerce API

A serverless, monolithic e-commerce API built with **Hono**, **Cloudflare Workers**, **D1 (SQLite)**, and **Paystack** payment integration.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Available Scripts](#available-scripts)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## 🚀 Overview

HonoCart is a production-ready e-commerce backend API that provides:
- ✅ User authentication with JWT
- ✅ Product catalog management
- ✅ Persistent shopping cart
- ✅ Paystack payment integration
- ✅ Order management
- ✅ Webhook handling for payment confirmations

**Key Features:**
- **Serverless**: Runs on Cloudflare Workers (edge computing)
- **Fast**: Powered by Hono framework with minimal overhead
- **Type-Safe**: Full TypeScript support with Zod validation
- **Scalable**: Cloudflare D1 database with global distribution

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | [Hono](https://hono.dev/) - Ultra-fast web framework |
| **Runtime** | [Cloudflare Workers](https://workers.cloudflare.com/) - Edge computing platform |
| **Database** | [Cloudflare D1](https://developers.cloudflare.com/d1/) - Serverless SQLite |
| **ORM** | [Drizzle ORM](https://orm.drizzle.team/) - Type-safe SQL toolkit |
| **Validation** | [Zod](https://zod.dev/) - Schema validation |
| **Auth** | JWT with bcryptjs |
| **Payments** | [Paystack](https://paystack.com/) |
| **Language** | TypeScript |

---

## 🏗 Architecture

### Project Structure

```
hono-B-Ecomm/
├── src/
│   ├── index.ts                    # Main app entry point
│   ├── types.ts                    # Global TypeScript types
│   ├── db/
│   │   ├── index.ts                # Database connection
│   │   └── schema.ts               # Drizzle ORM schema
│   ├── middleware/
│   │   └── auth.ts                 # JWT authentication middleware
│   └── modules/
│       ├── auth/
│       │   ├── auth.routes.ts      # Register, Login routes
│       │   ├── auth.controller.ts  # Request handlers
│       │   ├── auth.service.ts     # Business logic
│       │   └── auth.dto.ts         # Zod validation schemas
│       ├── products/
│       │   ├── products.routes.ts  # Product CRUD routes
│       │   ├── products.controller.ts
│       │   └── products.service.ts
│       ├── cart/
│       │   ├── cart.routes.ts      # Cart sync endpoint
│       │   ├── cart.controller.ts
│       │   └── cart.service.ts
│       ├── checkout/
│       │   ├── checkout.routes.ts  # Payment initialization
│       │   ├── checkout.controller.ts
│       │   └── checkout.service.ts
│       └── webhooks/
│           ├── webhooks.routes.ts  # Paystack webhooks
│           ├── webhooks.controller.ts
│           └── webhooks.service.ts
├── migrations/                      # SQL migration files
│   ├── 0000_*.sql
│   ├── 0001_*.sql
│   └── meta/                        # Drizzle metadata
├── wrangler.toml                    # Cloudflare Workers config
├── drizzle.config.ts                # Drizzle ORM config
├── package.json
└── tsconfig.json
```

### Module Pattern

Each module follows a consistent **MVC-style** architecture:

- **`routes.ts`** - Defines HTTP endpoints and binds them to controllers
- **`controller.ts`** - Handles HTTP requests/responses, validates input
- **`service.ts`** - Contains business logic and database operations
- **`dto.ts`** - Zod schemas for input validation

---

## 🗄 Database Schema

### Tables Overview

```mermaid
erDiagram
    users ||--o{ orders : places
    users ||--o{ carts : has
    orders ||--|{ order_items : contains
    products ||--o{ order_items : "ordered in"
    products ||--o{ cart_items : "added to"
    carts ||--|{ cart_items : contains

    users {
        text id PK
        text email UK
        text role
        text password_hash
        integer created_at
    }

    products {
        text id PK
        text slug UK
        integer price_cents
        integer inventory_count
        text name
        text images
    }

    orders {
        text id PK
        text user_id FK
        text status
        text paystack_reference UK
        integer total_cents
        integer created_at
    }

    order_items {
        text id PK
        text order_id FK
        text product_id FK
        integer quantity
        integer price_at_purchase
    }

    carts {
        text id PK
        text user_id FK
        integer updated_at
    }

    cart_items {
        text id PK
        text cart_id FK
        text product_id FK
        integer quantity
    }
```

### Schema Details

**`users`**
- Authentication and user roles (`customer` or `admin`)
- Password hashed with bcryptjs

**`products`**
- Product catalog with inventory tracking
- `price_cents` stores price in smallest currency unit (e.g., cents)
- `images` stored as JSON array

**`orders`**
- Order lifecycle: `pending` → `paid` → `shipped`
- `paystack_reference` links to payment gateway transaction

**`order_items`**
- Snapshot of product price at purchase time (`price_at_purchase`)

**`carts` & `cart_items`**
- Persistent cart storage for authenticated users

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ (with npm/pnpm)
- **Cloudflare account** (free tier works)
- **Paystack account** for payment integration

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd hono-B-Ecomm
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Create a D1 database**
   ```bash
   npx wrangler d1 create hono-cart-db
   ```
   
   Copy the `database_id` from the output and update `wrangler.toml`:
   ```toml
   [[d1_databases]]
   binding = "DB"
   database_name = "hono-cart-db"
   database_id = "your-database-id-here"
   ```

4. **Generate and apply migrations**
   ```bash
   # Generate SQL from schema
   pnpm run db:generate
   
   # Apply to local D1 database
   pnpm run db:migrate --local
   
   # Apply to remote D1 database (production)
   pnpm run db:migrate --remote
   ```

5. **Set up environment variables**
   
   Create `.dev.vars` in the project root:
   ```env
   JWT_SECRET=your_super_secret_jwt_key_here
   PAYSTACK_SECRET_KEY=sk_test_your_paystack_test_key
   ```

6. **Start development server**
   ```bash
   pnpm run dev
   ```
   
   API will be available at: `http://127.0.0.1:8787`

---

## 🔐 Environment Configuration

### Local Development (`.dev.vars`)

**File: `.dev.vars`** (already in `.gitignore`)

```env
JWT_SECRET=your_jwt_secret_here
PAYSTACK_SECRET_KEY=sk_test_your_paystack_test_key
```

> **⚠️ NEVER commit `.dev.vars` to version control!**

### Production Secrets (Cloudflare)

For production, use `wrangler secret` CLI:

```bash
# Set JWT secret
npx wrangler secret put JWT_SECRET
# Paste your production JWT secret when prompted

# Set Paystack key
npx wrangler secret put PAYSTACK_SECRET_KEY
# Paste your production Paystack key (sk_live_...)
```

**Alternative: Cloudflare Dashboard**
1. Go to **Workers & Pages** → Select your worker
2. Navigate to **Settings** → **Variables**
3. Click **Add variable** → Choose **Encrypt** for secrets
4. Add `JWT_SECRET` and `PAYSTACK_SECRET_KEY`

### Non-Secret Variables

Add to `wrangler.toml`:
```toml
[vars]
ENVIRONMENT = "production"
API_VERSION = "v1"
```

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm run dev` | Start local development server |
| `pnpm run dev --remote` | Run locally but connect to remote D1 database |
| `pnpm run deploy` | Deploy to Cloudflare Workers (production) |
| `pnpm run db:generate` | Generate SQL migrations from schema |
| `pnpm run db:migrate --local` | Apply migrations to local D1 |
| `pnpm run db:migrate --remote` | Apply migrations to remote D1 |

### Inspecting Local Database

The local D1 database is stored in `.wrangler/state/v3/d1/`.

**Query the database:**
```bash
# List all users
npx wrangler d1 execute DB --local --command "SELECT * FROM users"

# List all products
npx wrangler d1 execute DB --local --command "SELECT * FROM products"

# Check orders
npx wrangler d1 execute DB --local --command "SELECT * FROM orders"
```

---

## 📡 API Reference

Base URL (local): `http://127.0.0.1:8787`

### Authentication

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "id": "abc123",
  "email": "user@example.com",
  "role": "customer"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "abc123",
    "email": "user@example.com",
    "role": "customer"
  }
}
```

---

### Products

#### List Products
```http
GET /products
```

**Query Parameters:**
- `limit` (optional, default: 20)
- `offset` (optional, default: 0)

**Response:**
```json
{
  "data": [
    {
      "id": "prod_123",
      "name": "Sample Product",
      "slug": "sample-product",
      "price_cents": 5000,
      "inventory_count": 100,
      "images": ["https://example.com/image.jpg"]
    }
  ],
  "meta": {
    "total": 50,
    "page": 1,
    "limit": 20
  }
}
```

#### Get Single Product
```http
GET /products/:id
```

#### Create Product (Admin Only)
```http
POST /products
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "name": "New Product",
  "slug": "new-product",
  "price_cents": 10000,
  "inventory_count": 50,
  "images": ["url1.jpg", "url2.jpg"]
}
```

> **⚠️ Note:** User must have `role: "admin"`. Manually update user role in database:
> ```bash
> npx wrangler d1 execute DB --local --command "UPDATE users SET role='admin' WHERE email='your@email.com'"
> ```

---

### Cart

#### Sync Cart
```http
PUT /cart
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "items": [
    { "productId": "prod_123", "quantity": 2 },
    { "productId": "prod_456", "quantity": 1 }
  ]
}
```

**Response:**
```json
{
  "cart_id": "cart_abc",
  "items": [
    {
      "productId": "prod_123",
      "quantity": 2,
      "product": {
        "name": "Product Name",
        "price_cents": 5000
      }
    }
  ]
}
```

---

### Checkout

#### Initialize Payment
```http
POST /checkout/initialize
Authorization: Bearer <your_token>
Content-Type: application/json

{}
```

**Response:**
```json
{
  "authorization_url": "https://checkout.paystack.com/...",
  "access_code": "abc123xyz",
  "reference": "ref_123456789"
}
```

> **Next Steps:** Redirect user to `authorization_url` to complete payment.

---

### Webhooks

#### Paystack Webhook (Charge Success)
```http
POST /webhooks/paystack
Content-Type: application/json
x-paystack-signature: <signature>

{
  "event": "charge.success",
  "data": {
    "reference": "ref_123456789",
    "status": "success"
  }
}
```

> **Note:** This endpoint is called automatically by Paystack. Verifies signature and updates order status to `paid`.

---

## 🚀 Deployment

### Deploy to Cloudflare Workers

1. **Set production secrets**
   ```bash
   npx wrangler secret put JWT_SECRET
   npx wrangler secret put PAYSTACK_SECRET_KEY
   ```

2. **Apply database migrations to production**
   ```bash
   pnpm run db:migrate --remote
   ```

3. **Deploy the worker**
   ```bash
   pnpm run deploy
   ```

4. **Get your production URL**
   ```
   https://hono-cart.<your-subdomain>.workers.dev
   ```

### Configure Paystack Webhook

1. Go to **Paystack Dashboard** → **Settings** → **Webhooks**
2. Add webhook URL: `https://your-worker-url.workers.dev/webhooks/paystack`
3. Copy your webhook secret (not used currently but available in Paystack dashboard)

---

## 🔧 Troubleshooting

### Common Issues

#### 1. **Migration Errors**

**Problem:** `SQL error: table already exists`

**Solution:**
```bash
# Drop local database and re-apply migrations
rm -rf .wrangler/state/v3/d1
pnpm run db:migrate --local
```

---

#### 2. **JWT Verification Fails**

**Problem:** `401 Unauthorized` when accessing protected routes

**Solutions:**
- Ensure `JWT_SECRET` is set in `.dev.vars`
- Check token format: `Authorization: Bearer <token>`
- Verify token hasn't expired (default: 7 days)

---

#### 3. **Database Connection Issues**

**Problem:** `Error: D1 binding not found`

**Solution:**
- Ensure `wrangler.toml` has correct `database_id`
- Restart dev server: `Ctrl+C` then `pnpm run dev`

---

#### 4. **Paystack Webhook Not Working**

**Problem:** Orders not updating to `paid` status

**Solutions:**
- Check webhook signature verification in `webhooks.service.ts`
- Test locally using Paystack test mode
- Verify webhook URL is publicly accessible (use ngrok for local testing)

---

#### 5. **Admin Routes Returning 403**

**Problem:** Cannot create products even with token

**Solution:** Update user role to admin:
```bash
npx wrangler d1 execute DB --local --command "UPDATE users SET role='admin' WHERE email='your@email.com'"
```

---

#### 6. **CORS Errors**

**Problem:** Browser blocking API requests

**Solution:** CORS is already enabled in `src/index.ts`. If issues persist, check:
```typescript
app.use('*', cors({
  origin: 'http://localhost:3000', // Add your frontend URL
  credentials: true
}));
```

---

## 📝 Development Notes

### Code Style

- **Service Layer:** All database operations happen in `*.service.ts`
- **Controllers:** Handle HTTP only, delegate logic to services
- **Validation:** Zod schemas in `*.dto.ts` files
- **IDs:** Using `nanoid()` for unique identifiers

### Future Enhancements

- [ ] Add product search and filtering
- [ ] Implement KV caching for product catalog
- [ ] Add rate limiting middleware
- [ ] Enhance webhook security with signature verification
- [ ] Add order status tracking endpoints
- [ ] Implement email notifications (via Cloudflare Email Workers)

---

## 📄 License

This project is for educational/portfolio purposes.

---

## 🤝 Contributing

This is a personal project. If you're resuming work after a pause:

1. Review this README thoroughly
2. Check `.gitignore` for what's excluded from version control
3. Ensure `.dev.vars` is configured locally
4. Run migrations before starting dev server
5. Test all endpoints with sample data

---

## 📞 Support

For questions or issues, refer to:
- [Hono Documentation](https://hono.dev/)
- [Cloudflare D1 Docs](https://developers.cloudflare.com/d1/)
- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [Paystack API Reference](https://paystack.com/docs/api/)

---

**Last Updated:** February 15, 2026  
**Status:** Paused - Ready to resume development
