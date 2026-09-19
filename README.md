# HopeBridge — Christian Giving Platform

Production-ready React + Vite + Express + MongoDB app for faith-inspired fundraising. Includes **proper PayPal Orders + Subscriptions + Webhooks**, a **refined ministry-grade UI**, and a **full Admin Panel** where every text and image is editable.

## ✨ Highlights

**Public Site**
- Modern, warm, minimal design — generous whitespace, Fraunces headings, soft green/gold palette, trust badges, scripture accents
- Dynamic content from backend (`/api/content`) with fallback to local `data.js` — no blank screens if API is offline
- Pages: Home, About, Programs, Projects, Gallery, News, Donate, Contact, Volunteer, Success/Cancel
- Visit tracking + email notifications

**Donations — PayPal Perfected**
- Server creates Orders via `v2/checkout/orders` (`intent: CAPTURE`), stores donor + purpose + frequency, captures server-side — never trusts client amount
- Subscriptions: `/api/paypal/create-subscription` creates billing plans on-the-fly (or uses pre-made `PAYPAL_PLAN_MONTHLY/YEARLY`), handles `BILLING.SUBSCRIPTION.ACTIVATED/CANCELLED` and `PAYMENT.SALE.COMPLETED`
- Webhook endpoint `/api/paypal/webhook` verifies signature via `PAYPAL_WEBHOOK_ID` and updates donation status + notifies owner
- Frontend loads JS SDK from backend config (`/api/paypal/config` fallback) and renders `paypal.Buttons` for one-time *and* vaulted subscriptions, with disabled state until donor form is valid
- Currency USD, `brand_name: HopeBridge International`, audit-friendly `custom_id/reference_id = donationId`

**Admin Panel — `/admin`**
- JWT auth (`bcryptjs`), seeded default admin, protected routes
- Login at `/admin/login` → `POST /api/auth/login`, token in `localStorage`
- Dashboard: totals, completed amount, last 7 days chart, PayPal health
- **Content & Images editor** (10 tabs): Org, Hero, Impact, Programs, Projects, Gallery, Testimonials, News, About, FAQs — edit/add/remove, upload images via `POST /api/upload` (multer 8MB, images/PDFs, served from `/uploads`), Publish via `PUT /api/content` (whole JSON) or `PATCH /api/content` (deep-merge)
- Donations table with status pills, PayPal IDs, pagination
- Messages & Volunteers with filter + delete
- Visits table with IP/referrer/device

## 🗂️ Project Structure

```
backend/
  src/
    models/ Admin.js, SiteContent.js, Donation.js, FormSubmission.js, Visit.js
    middleware/ auth.js (signToken/requireAuth)
    routes/ auth.js, content.js, admin.js, paypal.js, upload.js, forms.js, visits.js
    utils/ paypal.js (getAccessToken, verifyWebhookSignature, createBillingPlan), notify.js
    server.js (CORS, helmet, morgan, rateLimit, static /uploads, seed)
  public/uploads/  ← created on first upload, gitignored
frontend/
  src/
    context/ContentContext.jsx  ← fetches /api/content with fallback
    api.js  (apiGet/Post/Put/Patch/Delete/Upload with Bearer token)
    assets/styles.css  ← refined design system + admin styles
    Layout.jsx, App.jsx, main.jsx
    pages/ Home.jsx, About.jsx, Programs.jsx, Projects.jsx, Gallery.jsx, News.jsx, Donate.jsx, Contact.jsx, Volunteer.jsx, Success.jsx, Cancel.jsx
    pages/admin/ AdminLogin.jsx, AdminLayout.jsx, Dashboard.jsx, ContentEditor.jsx, DonationsAdmin.jsx, FormsAdmin.jsx, VisitsAdmin.jsx
  dist/  ← production build
```

## 🚀 Quick Start

```bash
# install all
npm run install:all
# or: (pnpm faster in this repo)
pnpm install
cd backend && pnpm install
cd ../frontend && pnpm install
```

```bash
# env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# edit backend/.env → MONGODB_URI, PAYPAL_CLIENT_ID/SECRET, JWT_SECRET, ADMIN_EMAIL/PASSWORD, SMTP...
# edit frontend/.env → VITE_API_URL and optionally VITE_PAYPAL_CLIENT_ID
```

```bash
# dev (concurrently)
npm run dev
# Frontend http://localhost:5173  Backend http://localhost:5000
```

```bash
# production
npm run build        # builds frontend to frontend/dist
npm start            # runs backend (serves /uploads)
# deploy frontend/dist to Vercel/Netlify, backend to Render/Railway/VPS; set CLIENT_URL to frontend domain
```

## 🔑 Environment Variables

**backend/.env**
```
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/hopebridge

PAYPAL_MODE=sandbox            # sandbox | live
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_WEBHOOK_ID=...          # from PayPal Developer → Webhooks (optional but recommended)
PAYPAL_PLAN_MONTHLY=...        # optional pre-created plan IDs
PAYPAL_PLAN_YEARLY=...

JWT_SECRET=long_random_string
ADMIN_EMAIL=admin@hopebridge.org
ADMIN_PASSWORD=Admin123!

OWNER_NOTIFY_EMAIL=...
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
```

**frontend/.env**
```
VITE_API_URL=http://localhost:5000
VITE_PAYPAL_CLIENT_ID=...   # optional — backend /api/paypal/config is used as fallback
```

## 🔐 PayPal Setup (sandbox → live)

1. Create app at https://developer.paypal.com → get `CLIENT_ID` / `SECRET` for sandbox & live.
2. **Webhooks**: Add webhook URL `https://your-api.com/api/paypal/webhook` → events: `PAYMENT.CAPTURE.COMPLETED`, `CHECKOUT.ORDER.COMPLETED`, `BILLING.SUBSCRIPTION.ACTIVATED|CANCELLED|SUSPENDED`, `PAYMENT.SALE.COMPLETED`. Copy Webhook ID → `PAYPAL_WEBHOOK_ID`.
3. **Subscriptions (optional)**: Create Product + Plans via Dashboard or let backend auto-create via `createBillingPlan` on first recurring donation. For fixed pricing, create monthly/yearly plans and set `PAYPAL_PLAN_MONTHLY/YEARLY`.
4. Set `PAYPAL_MODE=live` + live credentials for production.

**Frontend**: SDK is loaded dynamically: `https://www.paypal.com/sdk/js?client-id=CLIENT_ID&currency=USD&intent=capture&vault=true` (vault when recurring). Donor must complete name/email/phone/amount before button enables.

## 👑 Admin Usage

1. Start backend — default admin is seeded (`ADMIN_EMAIL`/`ADMIN_PASSWORD`).
2. Visit `/admin/login` → sign in. Or seed manually: `POST /api/auth/seed` (open if no admin exists, otherwise requires Bearer token).
3. **Content & Images** → edit any field, replace images via file picker (uploads to `/uploads` and saves relative URL), then **Publish Changes**. Changes are live instantly on all public pages.
4. Change password via `POST /api/auth/change-password` (requires Bearer).
5. API guard: all `/api/admin/*` + `PUT /api/content` + `POST /api/upload` require `Authorization: Bearer <token>`.

## 📦 API Reference (selected)

- `GET /api/content` → public site JSON
- `PUT /api/content` `{data}` / `PATCH /api/content` (deep-merge) → admin
- `POST /api/upload` `form-data: file` → `{url}` admin
- `POST /api/paypal/create-order` `{donorName,donorEmail,donorPhone,amount,frequency,purpose}` → `{orderId,donationId}`
- `POST /api/paypal/capture-order` `{orderId,donationId}` → `{ok, donorName, captureId}`
- `POST /api/paypal/create-subscription` `{... recurring}` → `{subscriptionId, donationId, approveUrl}`
- `POST /api/paypal/webhook` → PayPal events
- `GET /api/paypal/config` → `{clientId, mode, currency, hasPlans}`
- `POST /api/auth/login` → `{token, admin}`
- `GET /api/auth/me` → `{admin}`
- `GET /api/admin/stats|donations|forms|visits`

## 🎨 UI Notes (the “decrease the UI” refinement)

- Palette: `green #2f7a4a` (trust), `gold #b58a2e` (warmth), cream/gray neutrals, soft shadows — not heavy cards
- Typography: Fraunces for headings (serif, -0.02em), Inter for body, Handlee for eyebrow accents
- Navbar: sticky blurred glass (86% opacity), pill nav links, rounded CTAs
- Hero: radial gradients (cream + mint), 6-image tinker mosaic, scripture box with gold border
- Cards: 16px radius, 1px border, soft shadow, hover lift; progress bar is green gradient
- Reduced visual noise: more whitespace, muted secondary text, pill badges, trust strip

## 🔧 Troubleshooting

- **PayPal “Client Authentication failed”** → check `PAYPAL_CLIENT_ID/SECRET` and `PAYPAL_MODE` (sandbox vs live mismatch).
- **Upload 500 “Only images and PDFs allowed”** → file is not image/pdf or >8MB.
- **Admin 401** → token expired (7d) → re-login; ensure `JWT_SECRET` is same across restarts (changing it invalidates old tokens).
- **Mongo not connected** → set `MONGODB_URI` (Atlas or local `mongod`). Without Mongo, server warns but still serves static; CMS/admin will fail.

## 📄 License

Private — for HopeBridge ministry use. Adapt freely for your organization with attribution.

# ravi-hope
