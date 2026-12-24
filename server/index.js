import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');

import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { PORT } from './config.js';
import db, { initDatabase } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import securityHeaders from './middleware/securityHeaders.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import authRoutes from './routes/auth.js';
import coursesRoutes from './routes/courses.js';
import paymentRoutes from './routes/payment.js';
import enrollmentsRoutes from './routes/enrollments.js';
import testsRoutes from './routes/tests.js';
import classesRoutes from './routes/classes.js';
import adminRoutes from './routes/admin.js';

// Create Express App (routes & middleware registered synchronously; DB initialized in startServer)
const app = express();
app.set('trust proxy', 1);

// Security Headers (MIME sniffing, Clickjacking, Referrer Policy)
app.use(securityHeaders);

// Scoped CORS Whitelist
const envFrontendOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5000',
  ...envFrontendOrigins
];

app.use(cors({
  origin: (origin, callback) => {
    const isDev = process.env.NODE_ENV !== 'production';
    const isLocalOrigin = isDev && origin && (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:'));
    if (!origin || allowedOrigins.includes(origin) || isLocalOrigin) {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS policy'));
    }
  },
  credentials: true
}));

// Scoped Request Body Parsing: 100kb baseline across all public routes, large payloads isolated to audio upload
app.use((req, res, next) => {
  if (req.originalUrl === '/api/payment/webhook' || req.originalUrl === '/api/admin/upload-audio') {
    next();
  } else {
    express.json({ limit: '100kb' })(req, res, next);
  }
});

app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Static Serving for Uploaded Audio Files (Protected by Auth + Active Enrollment)
app.use('/api/uploads', async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const rawToken = (authHeader && authHeader.startsWith('Bearer '))
      ? authHeader.split(' ')[1]
      : (typeof req.query.token === 'string' ? req.query.token : '');

    if (!rawToken) {
      return res.status(401).json({ success: false, message: 'Authentication required to access uploaded audio.' });
    }

    const { default: jwt } = await import('jsonwebtoken');
    const { JWT_SECRET } = await import('./config.js');
    const { hasActiveEnrollment } = await import('./middleware/enrollment.js');
    const decoded = jwt.verify(rawToken, JWT_SECRET, { algorithms: ['HS256'] });
    const entitled = await hasActiveEnrollment(decoded);
    if (!entitled) {
      return res.status(403).json({ success: false, message: 'Active subscription pass required to access audio.' });
    }
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired audio access token.' });
  }
}, express.static(path.join(__dirname, 'uploads'), {
  setHeaders: (res, filePath) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    if (filePath.endsWith('.html') || filePath.endsWith('.htm') || filePath.endsWith('.svg') || filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', 'attachment');
    }
  }
}));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    platform: 'Shorthand Plus Enterprise Full-Stack Engine',
    database: db.isPostgres ? 'PostgreSQL (Connection Pool)' : 'SQLite (Embedded WAL)',
    timestamp: new Date().toISOString()
  });
});

// Public Non-Secret Platform Config (Host Gmail for Same-Account Google Meet Launch)
app.get('/api/config/public', (req, res) => {
  res.json({
    success: true,
    hostGmail: process.env.SMTP_USER || process.env.ADMIN_EMAIL || 'stenoplus.in@gmail.com'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/enrollments', enrollmentsRoutes);
app.use('/api/tests', testsRoutes);
app.use('/api/classes', classesRoutes);
app.use('/api/admin', adminRoutes);

// Serve frontend production build if available
const distPath = path.join(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(distPath, 'index.html'));
    }
    next();
  });
}

// Global Error Handler
app.use((err, req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Initialize Database, Seed, and Start Server (no top-level await for LiteSpeed lsnode.js compatibility)
async function startServer() {
  await initDatabase();
  await seedDatabase();

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Shorthand Plus Backend Server running on http://localhost:${PORT}`);
    console.log(`📡 API endpoints mounted on http://localhost:${PORT}/api`);
  });

  server.on('error', (err) => {
    console.error('❌ Server listen error:', err);
  });

  server.on('close', () => {
    console.warn('⚠️ Server closed event triggered');
  });

  return server;
}

startServer().catch((err) => {
  console.error('❌ Fatal startup error:', err);
  process.exit(1);
});

export default app;
