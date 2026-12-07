import dotenv from 'dotenv';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config({ path: path.join(__dirname, '.env'), override: true });

export const PORT = process.env.PORT || 5000;
export const NODE_ENV = process.env.NODE_ENV || 'development';

if (NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('FATAL: JWT_SECRET environment variable is required in production.');
}

if (!process.env.JWT_SECRET) {
  console.warn('⚠️ SECURITY WARNING: JWT_SECRET not set in .env; using ephemeral per-process random secret for development.');
}

export const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
export const ADMIN_PIN = process.env.ADMIN_PIN || '8080';
export const ADMIN_NAME = (process.env.ADMIN_NAME || 'stenoplus').trim();
export const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'stenoplus.in@gmail.com').trim().toLowerCase();

// Razorpay Test / Production credentials
export const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_shorthandplus';
export const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'shorthand_razorpay_secret_key_2026';
export const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'shorthand_webhook_secret_2026';
