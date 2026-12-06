# Shorthand Plus — Client Setup & Deployment Handoff Guide

Follow these steps to connect your live Razorpay account, Gmail OTP & Google Meet host account, and Render + Vercel hosting URLs.

---

## 1. Payment Gateway (Razorpay Live Keys)

- **While testing/staging:** Leave `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` blank. The checkout modal will activate passes in 1 click so you can test enrollments without charging a card.
- **When going live:**
  1. Log in to your [Razorpay Dashboard](https://dashboard.razorpay.com/) → **Account & Settings → API Keys** and generate a Live Key ID and Key Secret.
  2. In **Render → Your Backend Service → Environment**, set:
     - `RAZORPAY_KEY_ID` = `rzp_live_...`
     - `RAZORPAY_KEY_SECRET` = `...`
     - `RAZORPAY_WEBHOOK_SECRET` = *(optional, if using Razorpay webhooks)*
  3. *(Optional)* If you also want a manual UPI & QR tab in the checkout modal, add `VITE_UPI_ID` and `VITE_UPI_PAYEE_NAME` in **Vercel → Environment Variables**. Leave `VITE_UPI_ID` blank to route all UPI, Card, and NetBanking payments through Razorpay's official checkout.

---

## 2. Same Gmail for OTP Emails & Google Meet Classes

Use **one Gmail address** to send Forgot-Password OTP codes and host your live Google Meet classes:

1. Enable **2-Step Verification** on that Google account and create a **16-character App Password** at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
2. In **Render → Environment Variables**, set:
   - `SMTP_HOST` = `smtp.gmail.com`
   - `SMTP_PORT` = `465`
   - `SMTP_SECURE` = `true`
   - `SMTP_USER` = `your-academy-email@gmail.com`
   - `SMTP_PASS` = `your-16-char-app-password`
3. In **Vercel → Environment Variables**, set:
   - `VITE_HOST_GMAIL` = `your-academy-email@gmail.com`

When signed into the **Admin Portal → Live Classes**, clicking **Launch New Google Meet** opens `https://meet.google.com/new?authuser=<your-gmail>` under that exact account.

---

## 3. Render (Backend) Environment & Start Command

- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Required Environment Variables on Render:**
  - `NODE_ENV` = `production`
  - `JWT_SECRET` = *(a long random secret string, 32+ characters)*
  - `FRONTEND_URL` = `https://your-frontend.vercel.app`
  - `ADMIN_EMAIL` = `your-admin-email@gmail.com`
  - `ADMIN_PASSWORD` = *(your chosen Director password)*
  - `DB_PATH` = `/var/data/shorthand.db` *(attach a Render Persistent Disk mounted at `/var/data` so student accounts, orders, and scorecards persist across restarts)*

---

## 4. Vercel (Frontend) Environment

- **Framework Preset:** Vite (`npm run build`, output directory `dist`)
- **Required Environment Variable on Vercel:**
  - `VITE_API_URL` = `https://your-backend.onrender.com`
- `vercel.json` is already included at the project root for SPA route rewrites.

