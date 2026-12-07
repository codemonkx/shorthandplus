import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SERVER_DIR = path.join(ROOT_DIR, 'server');

function parseEnvFile(filePath) {
  const result = {};
  if (!fs.existsSync(filePath)) return result;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

function maskSecret(val) {
  if (!val) return '(blank — staging/demo mode)';
  if (val.length <= 4) return '****';
  return `${val.slice(0, 2)}${'*'.repeat(Math.min(10, val.length - 4))}${val.slice(-2)}`;
}

function ensureDependencies() {
  const rootModules = path.join(ROOT_DIR, 'node_modules');
  if (!fs.existsSync(rootModules)) {
    console.log('\n📦 Installing project dependencies in root folder...');
    execSync('npm install', { cwd: ROOT_DIR, stdio: 'inherit', shell: true });
  }

  const serverPkg = path.join(SERVER_DIR, 'package.json');
  const serverModules = path.join(SERVER_DIR, 'node_modules');
  if (fs.existsSync(serverPkg) && !fs.existsSync(serverModules)) {
    console.log('\n📦 Installing backend dependencies in server/ folder...');
    execSync('npm install', { cwd: SERVER_DIR, stdio: 'inherit', shell: true });
  }
}

async function main() {
  console.log('\n============================================================');
  console.log('  SHORTHAND PLUS — UNIVERSAL INTERACTIVE SETUP WIZARD');
  console.log('  Works on Windows, macOS, and Linux');
  console.log('============================================================\n');

  ensureDependencies();

  const rootExample = parseEnvFile(path.join(ROOT_DIR, '.env.example'));
  const rootExisting = parseEnvFile(path.join(ROOT_DIR, '.env'));
  const serverExample = parseEnvFile(path.join(SERVER_DIR, '.env.example'));
  const serverExisting = parseEnvFile(path.join(SERVER_DIR, '.env'));

  const current = {
    ...rootExample,
    ...serverExample,
    ...rootExisting,
    ...serverExisting
  };

  const rl = readline.createInterface({ input, output });

  const ask = async (label, defaultValue = '', { isSecret = false, allowClear = false } = {}) => {
    const hint = defaultValue
      ? (isSecret ? ` [current: ${maskSecret(defaultValue)}]` : ` [${defaultValue}]`)
      : ' [leave blank to skip]';
    const extra = allowClear && defaultValue ? ' (type CLEAR to blank)' : '';
    const answer = (await rl.question(`${label}${hint}${extra}: `)).trim();
    if (!answer) return defaultValue;
    if (allowClear && answer.toUpperCase() === 'CLEAR') return '';
    return answer;
  };

  try {
    console.log('Press Enter at any prompt to keep the current value shown in brackets.\n');

    console.log('--- 1. Host Gmail (Used for Forgot-Password OTPs & Google Meet) ---');
    const hostGmail = await ask(
      'Host Gmail Address (e.g. stenoplus.in@gmail.com)',
      current.SMTP_USER || current.VITE_HOST_GMAIL || 'stenoplus.in@gmail.com'
    );
    const rawAppPass = await ask(
      '16-Character Gmail App Password (spaces will be removed automatically)',
      current.SMTP_PASS || '',
      { isSecret: true, allowClear: true }
    );
    const smtpPass = rawAppPass.replace(/\s+/g, '');

    console.log('\n--- 2. Director / Admin Login Credentials ---');
    const adminName = await ask(
      'Admin Display Name',
      current.ADMIN_NAME || 'stenoplus'
    );
    const adminEmail = await ask(
      'Admin Login Email',
      current.ADMIN_EMAIL || hostGmail || 'stenoplus.in@gmail.com'
    );
    const adminPassword = await ask(
      'Admin Login Password',
      current.ADMIN_PASSWORD || '',
      { isSecret: true }
    );

    console.log('\n--- 3. Razorpay Payment Gateway (Optional) ---');
    const razorpayKeyId = await ask(
      'Razorpay Key ID (leave blank for 1-click staging/demo mode)',
      current.RAZORPAY_KEY_ID || '',
      { allowClear: true }
    );
    const razorpayKeySecret = await ask(
      'Razorpay Key Secret (leave blank for 1-click staging/demo mode)',
      current.RAZORPAY_KEY_SECRET || '',
      { isSecret: true, allowClear: true }
    );

    console.log('\n--- 4. App URLs (Local or Deployed) ---');
    const frontendUrl = await ask(
      'Frontend URL',
      current.FRONTEND_URL || 'http://localhost:5173'
    );
    const apiUrl = await ask(
      'Backend API URL (for frontend VITE_API_URL)',
      current.VITE_API_URL || 'http://localhost:5000'
    );

    const jwtSecret = current.JWT_SECRET || crypto.randomBytes(32).toString('hex');

    const serverEnvContent = [
      '# ==============================================================================',
      '# SHORTHAND PLUS — BACKEND SERVER CONFIGURATION (AUTO-GENERATED BY SETUP)',
      '# ==============================================================================',
      '',
      '# 1. Payment Gateway (Razorpay)',
      `RAZORPAY_KEY_ID=${razorpayKeyId}`,
      `RAZORPAY_KEY_SECRET=${razorpayKeySecret}`,
      `RAZORPAY_WEBHOOK_SECRET=${current.RAZORPAY_WEBHOOK_SECRET || ''}`,
      '',
      '# 2. Same Gmail for Password Reset OTPs & Google Meet Hosting',
      `SMTP_HOST=${current.SMTP_HOST || 'smtp.gmail.com'}`,
      `SMTP_PORT=${current.SMTP_PORT || '465'}`,
      `SMTP_SECURE=${current.SMTP_SECURE || 'true'}`,
      `SMTP_USER=${hostGmail}`,
      `SMTP_PASS=${smtpPass}`,
      `SMTP_FROM=${hostGmail}`,
      '',
      '# 3. Admin & Security Secrets',
      `ADMIN_NAME=${adminName}`,
      `ADMIN_EMAIL=${adminEmail}`,
      `ADMIN_PASSWORD=${adminPassword}`,
      `ADMIN_PIN=${current.ADMIN_PIN || '8080'}`,
      `JWT_SECRET=${jwtSecret}`,
      `NODE_ENV=${current.NODE_ENV || 'development'}`,
      `PORT=${current.PORT || '5000'}`,
      '',
      '# 4. Persistence & CORS',
      `DB_PATH=${current.DB_PATH || ''}`,
      `DATABASE_URL=${current.DATABASE_URL || ''}`,
      `FRONTEND_URL=${frontendUrl}`,
      ''
    ].join('\n');

    const rootEnvContent = [
      '# ==============================================================================',
      '# SHORTHAND PLUS — ROOT & FRONTEND CONFIGURATION (AUTO-GENERATED BY SETUP)',
      '# ==============================================================================',
      '',
      '# Frontend Vite Variables',
      `VITE_HOST_GMAIL=${hostGmail}`,
      `VITE_API_URL=${apiUrl}`,
      `VITE_UPI_ID=${current.VITE_UPI_ID || ''}`,
      `VITE_UPI_PAYEE_NAME=${current.VITE_UPI_PAYEE_NAME || 'ShorthandPlus'}`,
      '',
      '# Backend Fallback Variables',
      `PORT=${current.PORT || '5000'}`,
      `JWT_SECRET=${jwtSecret}`,
      `ADMIN_NAME=${adminName}`,
      `ADMIN_EMAIL=${adminEmail}`,
      `ADMIN_PASSWORD=${adminPassword}`,
      `ADMIN_PIN=${current.ADMIN_PIN || '8080'}`,
      `FRONTEND_URL=${frontendUrl}`,
      `SMTP_HOST=${current.SMTP_HOST || 'smtp.gmail.com'}`,
      `SMTP_PORT=${current.SMTP_PORT || '465'}`,
      `SMTP_SECURE=${current.SMTP_SECURE || 'true'}`,
      `SMTP_USER=${hostGmail}`,
      `SMTP_PASS=${smtpPass}`,
      `SMTP_FROM=${hostGmail}`,
      `RAZORPAY_KEY_ID=${razorpayKeyId}`,
      `RAZORPAY_KEY_SECRET=${razorpayKeySecret}`,
      ''
    ].join('\n');

    fs.writeFileSync(path.join(SERVER_DIR, '.env'), serverEnvContent, 'utf8');
    fs.writeFileSync(path.join(ROOT_DIR, '.env'), rootEnvContent, 'utf8');

    console.log('\n============================================================');
    console.log('  ✅ CONFIGURATION SAVED TO server/.env AND .env');
    console.log('============================================================');
    console.log(`  Host Gmail (OTP + Meet) : ${hostGmail || '(not set)'}`);
    console.log(`  Gmail App Password      : ${maskSecret(smtpPass)}`);
    console.log(`  Admin Display Name      : ${adminName}`);
    console.log(`  Admin Email             : ${adminEmail}`);
    console.log(`  Admin Password          : ${maskSecret(adminPassword)}`);
    console.log(`  Razorpay Key ID         : ${razorpayKeyId || '(blank — 1-click demo mode)'}`);
    console.log(`  Razorpay Key Secret     : ${maskSecret(razorpayKeySecret)}`);
    console.log(`  Frontend URL            : ${frontendUrl}`);
    console.log(`  Backend API URL         : ${apiUrl}`);
    console.log(`  JWT Secret              : ${maskSecret(jwtSecret)}`);
    console.log('------------------------------------------------------------');
    console.log('  Next step: Run "npm run dev:all" (or double-click start)');
    console.log('============================================================\n');
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error('\n❌ Setup failed:', err.message);
  process.exit(1);
});

