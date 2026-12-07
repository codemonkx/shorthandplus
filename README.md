# Shorthand Plus

Shorthand Plus is an online shorthand, stenography, and typing exam platform with a Student Portal, Audio Dictation & Typing Speed Engine, Live Google Meet Batches, and a protected Director Admin Console.

---

## What Shorthand Plus Includes

- **Student Portal & Dictation / Typing Engine:** Interactive audio dictation rooms, timed typing speed tests (English QWERTY and Hindi Kruti Dev / Mangal), automated mistake evaluation, and candidate scorecards.
- **Protected Admin Portal:** Manage students, activate or extend passes, create and edit courses and dictation tests, and launch live Google Meet classes under your academy Gmail account.
- **Razorpay Checkout (with 1-Click Demo Mode):** Supports live Razorpay payments (UPI, Card, NetBanking) when your Razorpay keys are added, and automatically falls back to 1-click demo activation when keys are left blank.
- **Automated Email OTP Password Reset:** Sends a 6-digit password recovery code directly to the student's registered email address using your Gmail App Password.

---

## Quick Start on Your Computer (Windows, macOS & Linux)

**Prerequisite:** Install [Node.js (v20 or newer)](https://nodejs.org/).

| Operating System | Step 1: Setup / Change Settings | Step 2: Start the Website |
| :--- | :--- | :--- |
| **Windows** | Double-click **`setup.bat`** | Double-click **`start.bat`** |
| **macOS** | Double-click **`setup.command`** | Double-click **`start.command`** |
| **Linux** | Run `./setup.sh` in Terminal | Run `./start.sh` in Terminal |
| **Any Terminal** | `npm run setup` | `npm run dev:all` |

> Re-running Setup anytime lets you update your Gmail, App Password, Admin login, or Razorpay keys simply by typing the new value and pressing `Enter` to keep everything else unchanged.

Once started, open **http://localhost:5173** in your browser.

---

## Before Hosting: Things You Need to Add

The unified Host Gmail and Admin account is configured for **`stenoplus.in@gmail.com`** (Admin Display Name: **`stenoplus`**). The Admin password is stored locally in `server/.env` (shared directly in the handover note and never hardcoded in tracked Git files) and can be changed anytime by re-running `setup.bat` / `setup.command` / `./setup.sh`.

Before deploying the frontend (e.g. Vercel) and backend (e.g. Render), prepare these items:

- [ ] **Host Gmail & 16-Character Google App Password** (`SMTP_USER=stenoplus.in@gmail.com`, `SMTP_PASS`, `SMTP_FROM=stenoplus.in@gmail.com`, `VITE_HOST_GMAIL=stenoplus.in@gmail.com`) — to enable live Gmail OTP password-reset emails from `stenoplus.in@gmail.com`, generate a 16-character Google App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) and enter it in the setup wizard (or Render environment variables).
- [ ] **Admin Login Email & Password** (`ADMIN_NAME=stenoplus`, `ADMIN_EMAIL=stenoplus.in@gmail.com`, `ADMIN_PASSWORD`) — your Director Admin Console login credentials.
- [ ] **Razorpay Live Keys** (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) — leave blank while testing in 1-click demo mode; add your `rzp_live_...` keys when ready to accept real payments.
- [ ] **JWT Security Secret** (`JWT_SECRET`) — a long random secret string (32+ characters) required in production.
- [ ] **Persistent Database** (`DB_PATH` with a Render Persistent Disk such as `/var/data/shorthand.db`, or `DATABASE_URL` for PostgreSQL) — ensures student accounts, orders, and scorecards are saved across restarts.
- [ ] **Deployed App URLs** (`FRONTEND_URL` on Render pointing to your Vercel URL, and `VITE_API_URL` on Vercel pointing to your Render backend URL).

For full step-by-step hosting instructions, see [CLIENT_SETUP.md](./CLIENT_SETUP.md).
