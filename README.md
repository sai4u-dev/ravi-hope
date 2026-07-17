# HopeBridge Production App

Converted from the uploaded static NGO UI into a production-ready React + Vite + Express application.

## What is included

- React + Vite frontend with the same existing UI/theme and pages.
- Express backend API.
- MongoDB persistence for donation records, contact forms, volunteer forms, and site visits.
- Server-side PayPal order creation and capture.
- Owner notifications by email for visits, form submissions, and donations.
- Environment-based configuration for production.

## Setup

```bash
npm run install:all
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Fill in MongoDB, PayPal, and SMTP values.

## Development

```bash
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5000

## Production build

```bash
npm run build
npm start
```

Deploy frontend `frontend/dist` to Vercel/Netlify. Deploy backend to Render/Railway/VPS and set `CLIENT_URL` to your frontend domain.

## Important PayPal note

The one-time PayPal payment flow is implemented through the backend. Monthly/yearly options are stored in MongoDB. For real recurring payments, create PayPal subscription plan IDs and extend the backend with the Subscriptions API.

## Visit notification

Every first page load sends `/api/visits` to the backend. If SMTP values are configured, you receive an email notification. If SMTP is not configured, the backend logs the notification in the console and still stores the visit in MongoDB.
# ravi-hope
