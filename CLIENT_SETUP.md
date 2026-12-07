# Shorthand Plus — Client Setup & Deployment Handoff Guide
# Shorthand Plus — Universal Setup & Deployment Guide

Follow these steps to connect your live Razorpay account, Gmail OTP & Google Meet host account, and Render + Vercel hosting URLs.
This guide works on **Windows**, **macOS**, and **Linux**.

---

## 1. Payment Gateway (Razorpay Live Keys)
## Quick Local Setup (Windows, macOS & Linux)

- **While testing/staging:** Leave `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` blank. The checkout modal will activate passes in 1 click so you can test enrollments without charging a card.
- **When going live:**
  1. Log in to your [Razorpay Dashboard](https://dashboard.razorpay.com/) → **Account & Settings → API Keys** and generate a Live Key ID and Key Secret.
  2. In **Render → Your Backend Service → Environment**, set:
     - `RAZORPAY_KEY_ID` = `rzp_live_...`
     - `RAZORPAY_KEY_SECRET` = `...`
     - `RAZORPAY_WEBHOOK_SECRET` = *(optional, if using Razorpay webhooks)*
  3. *(Optional)* If you also want a manual UPI & QR tab in the checkout modal, add `VITE_UPI_ID` and `VITE_UPI_PAYEE_NAME` in **Vercel → Environment Variables**. Leave `VITE_UPI_ID` blank to route all UPI, Card, and NetBanking payments through Razorpay's official checkout.
### Option A: Double-Click Launchers
- **Windows:**
  1. Double-click **`setup.bat`** to install dependencies and enter your Gmail, Admin, and Razorpay keys.
  2. Double-click **`start.bat`** to start both the frontend (`http://localhost:5173`) and backend (`http://localhost:5000`).
- **macOS:**
  1. Double-click **`setup.command`** (if macOS blocks it the first time, right-click → **Open**).
  2. Double-click **`start.command`** to launch the website.
- **Linux:**
  1. Run `./setup.sh` (or double-click **`setup.sh`** if your file manager runs shell scripts).
  2. Run `./start.sh` to launch the website.

### Option B: Terminal (Any OS)
```bash
npm run setup
npm run dev:all
```

The setup wizard automatically installs `node_modules` if missing, generates a secure `JWT_SECRET`, and saves your settings into `server/.env` and `.env` (both files are gitignored so secrets are never pushed to GitHub).

---

## 1. Same Gmail for Password Reset OTPs & Google Meet

The unified Host Gmail and Admin account is configured for **`stenoplus.in@gmail.com`** (Admin Display Name: **`stenoplus`**). Your Admin password is stored locally in `server/.env` (never hardcoded in tracked Git files) and can be changed anytime via `setup.bat` / `setup.command` / `./setup.sh`.

To enable live Gmail OTP password-reset emails from `stenoplus.in@gmail.com`:

1. Enable **2-Step Verification** on `stenoplus.in@gmail.com`.
2. Create a **16-character App Password** at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
3. Run `setup.bat` / `setup.command` / `./setup.sh` and paste that 16-character App Password when prompted (or set `SMTP_USER=stenoplus.in@gmail.com`, `SMTP_PASS`, `SMTP_FROM=stenoplus.in@gmail.com` on Render and `VITE_HOST_GMAIL=stenoplus.in@gmail.com` on Vercel).
1. Enable **2-Step Verification** on your Google Account.
2. Create a **16-character App Password** at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
3. Enter that Gmail address and App Password when prompted by `setup` (or set `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` on Render and `VITE_HOST_GMAIL` on Vercel).

When signed into the **Admin Portal → Live Classes**, clicking **Launch New Google Meet** opens `https://meet.google.com/new?authuser=<your-gmail>` under that exact account.
---

## 2. Payment Gateway (Razorpay)

- **Staging / Testing:** Leave `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` blank. Clicking Pay in the checkout modal activates passes in 1 click.
- **Live Production:** Paste your Live `RAZORPAY_KEY_ID` (`rzp_live_...`) and `RAZORPAY_KEY_SECRET` from [dashboard.razorpay.com](https://dashboard.razorpay.com/) → **Account & Settings → API Keys**.
- *(Optional)* Set `VITE_UPI_ID` and `VITE_UPI_PAYEE_NAME` if you want a manual UPI/QR tab; leave `VITE_UPI_ID` blank to route all UPI, Card, and NetBanking payments through Razorpay's official checkout.

---

## 3. Render (Backend) Environment & Start Command
## 3. Cloud Deployment (Render + Vercel)

### Backend on Render
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Required Environment Variables on Render:**
- **Environment Variables:**
  - `NODE_ENV` = `production`
  - `JWT_SECRET` = *(a long random secret string, 32+ characters)*
  - `FRONTEND_URL` = `https://your-frontend.vercel.app`
  - `JWT_SECRET` = *(32+ character random secret)*
  - `FRONTEND_URL` = `https://your-app.vercel.app`
  - `ADMIN_EMAIL` = `your-admin-email@gmail.com`
  - `ADMIN_PASSWORD` = *(your chosen Director password)*
  - `DB_PATH` = `/var/data/shorthand.db` *(attach a Render Persistent Disk mounted at `/var/data` so student accounts, orders, and scorecards persist across restarts)*
  - `ADMIN_PASSWORD` = *(your Director password)*
  - `SMTP_HOST` = `smtp.gmail.com`, `SMTP_PORT` = `465`, `SMTP_SECURE` = `true`
  - `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` = *(your host Gmail + 16-char App Password)*
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` = *(optional until going live)*
  - `DB_PATH` = `/var/data/shorthand.db` *(attach a Render Persistent Disk mounted at `/var/data`)*

---

## 4. Vercel (Frontend) Environment

- **Framework Preset:** Vite (`npm run build`, output directory `dist`)
- **Required Environment Variable on Vercel:**
### Frontend on Vercel
- **Framework Preset:** Vite (`npm run build`, output `dist`)
- **Environment Variables:**
  - `VITE_API_URL` = `https://your-backend.onrender.com`
- `vercel.json` is already included at the project root for SPA route rewrites.

  - `VITE_HOST_GMAIL` = `your-host-gmail@gmail.com`
