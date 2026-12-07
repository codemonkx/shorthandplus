# Shorthand Plus — Universal Setup & Deployment Guide

This guide works on **Windows**, **macOS**, and **Linux**.

---

## Quick Local Setup (Windows, macOS & Linux)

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

Use **one Gmail address** for sending Forgot-Password OTP emails and hosting live Google Meet classes:

1. Enable **2-Step Verification** on your Google Account.
2. Create a **16-character App Password** at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
3. Enter that Gmail address and App Password when prompted by `setup` (or set `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` on Render and `VITE_HOST_GMAIL` on Vercel).

---

## 2. Payment Gateway (Razorpay)

- **Staging / Testing:** Leave `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` blank. Clicking Pay in the checkout modal activates passes in 1 click.
- **Live Production:** Paste your Live `RAZORPAY_KEY_ID` (`rzp_live_...`) and `RAZORPAY_KEY_SECRET` from [dashboard.razorpay.com](https://dashboard.razorpay.com/) → **Account & Settings → API Keys**.
- *(Optional)* Set `VITE_UPI_ID` and `VITE_UPI_PAYEE_NAME` if you want a manual UPI/QR tab; leave `VITE_UPI_ID` blank to route all UPI, Card, and NetBanking payments through Razorpay's official checkout.

---

## 3. Cloud Deployment (Render + Vercel)

### Backend on Render
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `NODE_ENV` = `production`
  - `JWT_SECRET` = *(32+ character random secret)*
  - `FRONTEND_URL` = `https://your-app.vercel.app`
  - `ADMIN_EMAIL` = `your-admin-email@gmail.com`
  - `ADMIN_PASSWORD` = *(your Director password)*
  - `SMTP_HOST` = `smtp.gmail.com`, `SMTP_PORT` = `465`, `SMTP_SECURE` = `true`
  - `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` = *(your host Gmail + 16-char App Password)*
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` = *(optional until going live)*
  - `DB_PATH` = `/var/data/shorthand.db` *(attach a Render Persistent Disk mounted at `/var/data`)*

### Frontend on Vercel
- **Framework Preset:** Vite (`npm run build`, output `dist`)
- **Environment Variables:**
  - `VITE_API_URL` = `https://your-backend.onrender.com`
  - `VITE_HOST_GMAIL` = `your-host-gmail@gmail.com`
