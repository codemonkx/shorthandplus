import express from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db/database.js';
import { JWT_SECRET, ADMIN_PIN, ADMIN_NAME, ADMIN_EMAIL } from '../config.js';
import { verifyToken } from '../middleware/auth.js';
import { authRateLimiter, passwordResetLimiter } from '../middleware/rateLimit.js';
import { sendPasswordResetEmail, isSmtpConfigured } from '../services/emailService.js';

const router = express.Router();

// Helper to calculate days remaining
function getDaysRemaining(expiryDate) {
  if (!expiryDate) return 0;
  const diff = new Date(expiryDate) - new Date();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

// Track failed OTP attempts per email to prevent brute-force attacks
const otpAttempts = new Map();
const MAX_OTP_ATTEMPTS = 5;

// Student & User Registration
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, mobile, state, language } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    // Check if email already registered
    const existing = await db.get('SELECT id FROM users WHERE email = ?', cleanEmail);
    if (existing) {
      return res.status(409).json({ success: false, message: 'This email is already registered. Please log in.' });
    }

    // Generate unique roll number (with collision-safe suffix if needed)
    const countRow = await db.get("SELECT COUNT(*) as count FROM users WHERE role = 'student'");
    const userCount = Number(countRow?.count || 0);
    let rollNo = `SP-2026-${String(userCount + 101).padStart(3, '0')}`;
    const existingRoll = await db.get('SELECT id FROM users WHERE roll_no = ?', rollNo);
    if (existingRoll) {
      rollNo = `SP-2026-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    }

    // Hash password
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    const result = await db.run(`
      INSERT INTO users (name, email, password_hash, role, roll_no, mobile, state, language, status)
      VALUES (?, ?, ?, 'student', ?, ?, ?, ?, 'Active')
    `,
      name.trim(),
      cleanEmail,
      passwordHash,
      rollNo,
      mobile ? mobile.trim() : '',
      state || 'Bihar',
      language || 'English'
    );

    const userId = result.lastInsertRowid || result.id;

    // Issue JWT token
    const token = jwt.sign({ id: userId, email: cleanEmail, role: 'student' }, JWT_SECRET, { expiresIn: '7d' });

    const userObj = {
      id: userId,
      name: name.trim(),
      email: cleanEmail,
      role: 'student',
      rollNo,
      mobile: mobile || '',
      state: state || 'Bihar',
      language: language || 'English',
      status: 'Active',
      subscription: {
        plan: 'No Active Plan',
        status: 'Inactive',
        daysRemaining: 0,
        isPaid: false
      }
    };

    return res.status(201).json({
      success: true,
      message: 'Account successfully registered! Welcome to Shorthand Plus.',
      token,
      user: userObj
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
});

// User & Admin Login
router.post('/login', authRateLimiter, async (req, res) => {
  try {
    const { email, password, adminPasscode, mode } = req.body;

    // Admin direct PIN login
    if (mode === 'admin') {
      const code = (adminPasscode || password || '').trim();

      let adminUser = await db.get("SELECT * FROM users WHERE email = 'stenoplus.in@gmail.com' OR role = 'admin' ORDER BY CASE WHEN email = 'stenoplus.in@gmail.com' THEN 0 ELSE 1 END LIMIT 1");

      if (!adminUser) {
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(ADMIN_PIN, salt);
        const ins = await db.run(`
          INSERT INTO users (name, email, password_hash, role, roll_no, mobile, state, language, status)
          VALUES (?, ?, ?, 'admin', 'FACULTY-01', '919204123453', 'Bihar', 'English', 'Active')
        `, 'Shadab Sir (Director)', 'stenoplus.in@gmail.com', hash);
        const adminId = ins.lastInsertRowid || ins.id;
        adminUser = await db.get('SELECT * FROM users WHERE id = ?', adminId);
      }

      // Verify passcode against bcrypt password_hash, or explicitly configured ADMIN_PIN
      const hasExplicitPin = Boolean(process.env.ADMIN_PIN);
      const isPinMatch = hasExplicitPin && code === ADMIN_PIN;
      const isPasswordMatch = code && adminUser.password_hash ? bcrypt.compareSync(code, adminUser.password_hash) : false;

      if (isPinMatch || isPasswordMatch) {
        const token = jwt.sign({ id: adminUser.id, email: adminUser.email, role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });

        return res.json({
          success: true,
          message: 'Faculty Director successfully authenticated.',
          token,
          user: {
            id: adminUser.id,
            name: adminUser.name,
            email: adminUser.email,
            role: 'admin',
            rollNo: adminUser.roll_no,
            isAdminAuthenticated: true,
            subscription: {
              plan: 'Master Faculty Director Pass',
              status: 'Active',
              daysRemaining: 999,
              isPaid: true
            }
          }
        });
      } else {
        return res.status(401).json({ success: false, message: 'Invalid Director security passcode or password.' });
      }
    }

    // Student Login
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await db.get('SELECT * FROM users WHERE email = ?', cleanEmail);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. User not found.' });
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({ success: false, message: 'Your account has been suspended by administration.' });
    }

    // Verify bcrypt hash
    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid password. Please check your credentials.' });
    }

    // Retrieve active enrollment
    const enrollment = await db.get(`
      SELECT * FROM enrollments 
      WHERE user_id = ? AND status = 'Active' AND expires_at > CURRENT_TIMESTAMP
      ORDER BY expires_at DESC LIMIT 1
    `, user.id);

    const daysRemaining = enrollment ? getDaysRemaining(enrollment.expires_at) : (user.role === 'admin' ? 999 : 0);

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        rollNo: user.roll_no,
        mobile: user.mobile,
        state: user.state,
        language: user.language,
        status: user.status,
        subscription: {
          plan: enrollment ? enrollment.plan_name : (user.role === 'admin' ? 'Master Faculty Director Pass' : 'No Active Plan'),
          status: (enrollment || user.role === 'admin') ? 'Active' : 'Inactive',
          daysRemaining: daysRemaining,
          expiresOn: enrollment ? enrollment.expires_at : null,
          isPaid: !!enrollment || user.role === 'admin'
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// Get Current User Profile & Verified Enrollments
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = req.user;

    const enrollment = await db.get(`
      SELECT * FROM enrollments 
      WHERE user_id = ? AND status = 'Active' AND expires_at > CURRENT_TIMESTAMP
      ORDER BY expires_at DESC LIMIT 1
    `, user.id);

    const testStats = await db.get(`
      SELECT 
        COUNT(*) as totalTests,
        MAX(speed_wpm) as highestSpeed,
        ROUND(AVG(speed_wpm)::numeric, 1) as avgSpeed,
        ROUND(AVG(accuracy_pct)::numeric, 1) as avgAccuracy,
        SUM(typed_words) as wordsTranscribed
      FROM test_results WHERE user_id = ?
    `, user.id);

    const daysRemaining = enrollment ? getDaysRemaining(enrollment.expires_at) : (user.role === 'admin' ? 999 : 0);

    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        rollNo: user.roll_no,
        mobile: user.mobile,
        state: user.state,
        language: user.language,
        status: user.status,
        subscription: {
          plan: enrollment ? enrollment.plan_name : (user.role === 'admin' ? 'Master Faculty Director Pass' : 'No Active Plan'),
          status: (enrollment || user.role === 'admin') ? 'Active' : 'Inactive',
          daysRemaining: daysRemaining,
          expiresOn: enrollment ? enrollment.expires_at : null,
          isPaid: !!enrollment || user.role === 'admin'
        },
        stats: {
          totalTestsTaken: Number(testStats?.totaltests || testStats?.totalTests || 0),
          highestSpeed: Number(testStats?.highestspeed || testStats?.highestSpeed || 0),
          avgSpeed: Number(testStats?.avgspeed || testStats?.avgSpeed || 0),
          avgAccuracy: Number(testStats?.avgaccuracy || testStats?.avgAccuracy || 0),
          wordsTranscribed: Number(testStats?.wordstranscribed || testStats?.wordsTranscribed || 0)
        }
      }
    });
  } catch (error) {
    console.error('Me endpoint error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching profile.' });
  }
});

// Verify Admin Security Passcode Server-Side
router.post('/verify-admin-pin', authRateLimiter, async (req, res) => {
  try {
    const { passcode } = req.body;
    const clean = (passcode || '').trim();

    const adminUser = await db.get("SELECT id, name, email, role, roll_no, status, password_hash FROM users WHERE email = ? OR role = 'admin' ORDER BY CASE WHEN email = ? THEN 0 ELSE 1 END LIMIT 1", ADMIN_EMAIL, ADMIN_EMAIL);
    const hasExplicitPin = Boolean(process.env.ADMIN_PIN);
    const isPinMatch = hasExplicitPin && clean === ADMIN_PIN;
    const isPasswordMatch = clean && adminUser?.password_hash ? bcrypt.compareSync(clean, adminUser.password_hash) : false;

    if (isPinMatch || isPasswordMatch) {
      const token = jwt.sign(
        { id: adminUser?.id || 1, email: adminUser?.email || ADMIN_EMAIL, role: 'admin' },
        JWT_SECRET,
        { expiresIn: '7d' }
      );
      return res.json({ 
        success: true, 
        message: 'PIN verified successfully.',
        token,
        user: adminUser ? {
          id: adminUser.id,
          name: adminUser.name,
          email: adminUser.email,
          role: adminUser.role,
          rollNo: adminUser.roll_no,
          status: adminUser.status
        } : { id: 1, name: ADMIN_NAME, role: 'admin' }
      });
    } else {
      return res.status(401).json({ success: false, message: 'Invalid security passcode.' });
    }
  } catch (error) {
    console.error('Error verifying admin pin:', error);
    return res.status(500).json({ success: false, message: 'Error verifying PIN.' });
  }
});

// Google OAuth / Google One-Tap Login (Admin Clearance & Student Access)
router.post('/google-login', authRateLimiter, async (req, res) => {
  try {
    const { credential, name, mode } = req.body;

    let userEmail = '';
    let userName = (name || '').trim();
    let userAvatar = '';
    let isGoogleVerified = false;

    const expectedAud = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
    if (!expectedAud) {
      return res.status(503).json({ success: false, error: 'Google login is not configured on this server.' });
    }

    // 1. Cryptographically / remotely verify Google ID token credential
    if (credential && typeof credential === 'string') {
      try {
        const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
        if (!verifyRes.ok) {
          return res.status(401).json({ success: false, message: 'Invalid or expired Google credential token.' });
        }
        const payload = await verifyRes.json();
        if (payload.aud && payload.aud !== expectedAud) {
          return res.status(401).json({ success: false, message: 'Google token audience mismatch.' });
        }
        if (payload.email && (payload.email_verified === true || payload.email_verified === 'true')) {
          userEmail = payload.email.trim().toLowerCase();
          userName = (payload.name || userName).trim();
          userAvatar = payload.picture || '';
          isGoogleVerified = true;
        }
      } catch (e) {
        console.warn('Google token verification failed:', e.message);
        return res.status(401).json({ success: false, message: 'Could not verify Google sign-in token.' });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: 'Verified Google ID credential is required in production.'
      });
    }

    if (!userEmail) {
      return res.status(400).json({ 
        success: false, 
        message: 'Google authentication did not provide a valid verified email address.' 
      });
    }

    const designatedAdminEmails = [
      'stenoplus.in@gmail.com',
      (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
    ].filter(Boolean);

    let user = await db.get('SELECT * FROM users WHERE email = ?', userEmail);

    const isAllowedAdminEmail = designatedAdminEmails.includes(userEmail) || user?.role === 'admin';
    if (mode === 'admin' && !isAllowedAdminEmail) {
      return res.status(403).json({
        success: false,
        message: 'This Google account is not authorized for Faculty Director access.'
      });
    }

    if (user) {
      if (userAvatar && !user.avatar) {
        await db.run("UPDATE users SET avatar = ? WHERE id = ?", userAvatar, user.id);
      }
      if (designatedAdminEmails.includes(userEmail) && user.role !== 'admin' && (isGoogleVerified || process.env.NODE_ENV !== 'production')) {
        await db.run("UPDATE users SET role = 'admin' WHERE id = ?", user.id);
        user = await db.get('SELECT * FROM users WHERE id = ?', user.id);
      }
    } else {
      // Create new user record
      const isDesignatedAdmin = designatedAdminEmails.includes(userEmail);
      const countRow = await db.get("SELECT COUNT(*) as count FROM users WHERE role = 'student'");
      const userCount = Number(countRow?.count || 0);
      const rollNo = isDesignatedAdmin
        ? `FACULTY-${String(userCount + 1).padStart(2, '0')}` 
        : `SP-2026-${String(userCount + 101).padStart(3, '0')}`;

      const salt = bcrypt.genSaltSync(10);
      const dummyHash = bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), salt);

      const ins = await db.run(`
        INSERT INTO users (name, email, password_hash, role, roll_no, mobile, state, language, status, avatar)
        VALUES (?, ?, ?, ?, ?, '', 'Bihar', 'English', 'Active', ?)
      `,
        userName || (isDesignatedAdmin ? 'Faculty Director' : 'Candidate Aspirant'),
        userEmail,
        dummyHash,
        isDesignatedAdmin ? 'admin' : 'student',
        rollNo,
        userAvatar || ''
      );

      const newId = ins.lastInsertRowid || ins.id;
      user = await db.get('SELECT * FROM users WHERE id = ?', newId);
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({ success: false, message: 'This account has been suspended by administration.' });
    }

    const isUserAdmin = user.role === 'admin';

    // Retrieve active enrollment for students
    const enrollment = await db.get(`
      SELECT * FROM enrollments 
      WHERE user_id = ? AND status = 'Active' AND expires_at > CURRENT_TIMESTAMP
      ORDER BY expires_at DESC LIMIT 1
    `, user.id);

    const daysRemaining = enrollment ? getDaysRemaining(enrollment.expires_at) : (isUserAdmin ? 999 : 0);

    // Issue JWT token (30 days validity)
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      message: isUserAdmin ? 'Faculty Director authenticated successfully via Google.' : 'Logged in successfully with Google.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        rollNo: user.roll_no,
        mobile: user.mobile || '',
        state: user.state || 'Bihar',
        language: user.language || 'English',
        status: user.status || 'Active',
        avatar: user.avatar || userAvatar || '',
        isAdminAuthenticated: isUserAdmin,
        subscription: {
          plan: isUserAdmin ? 'Master Faculty Director Pass' : (enrollment ? enrollment.plan_name : 'No Active Plan'),
          status: (isUserAdmin || !!enrollment) ? 'Active' : 'Inactive',
          daysRemaining: daysRemaining,
          expiresOn: enrollment ? enrollment.expires_at : null,
          isPaid: isUserAdmin || !!enrollment
        }
      }
    });
  } catch (error) {
    console.error('Google login route error:', error);
    return res.status(500).json({ success: false, message: 'Server error during Google authentication.' });
  }
});

// Update Candidate Profile
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, mobile, state, language } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Candidate name cannot be empty.' });
    }

    await db.run(`
      UPDATE users 
      SET name = ?, mobile = ?, state = ?, language = ?
      WHERE id = ?
    `, name.trim(), mobile ? mobile.trim() : '', state || 'Bihar', language || 'English', userId);

    const updatedUser = await db.get('SELECT * FROM users WHERE id = ?', userId);

    const enrollment = await db.get(`
      SELECT * FROM enrollments 
      WHERE user_id = ? AND status = 'Active' AND expires_at > CURRENT_TIMESTAMP
      ORDER BY expires_at DESC LIMIT 1
    `, userId);

    const daysRemaining = enrollment ? getDaysRemaining(enrollment.expires_at) : (updatedUser.role === 'admin' ? 999 : 0);

    return res.json({
      success: true,
      message: 'Profile details updated successfully.',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        rollNo: updatedUser.roll_no,
        mobile: updatedUser.mobile,
        state: updatedUser.state,
        language: updatedUser.language,
        status: updatedUser.status,
        subscription: {
          plan: enrollment ? enrollment.plan_name : (updatedUser.role === 'admin' ? 'Master Faculty Director Pass' : 'No Active Plan'),
          status: (enrollment || updatedUser.role === 'admin') ? 'Active' : 'Inactive',
          daysRemaining: daysRemaining,
          expiresOn: enrollment ? enrollment.expires_at : null,
          isPaid: !!enrollment || updatedUser.role === 'admin'
        }
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ success: false, message: 'Server error while updating profile.' });
  }
});

// Change Password with current password verification
router.post('/change-password', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current password and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    const user = await db.get('SELECT * FROM users WHERE id = ?', userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Candidate account not found.' });
    }

    const isMatch = bcrypt.compareSync(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect. Please verify and retry.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const newHash = bcrypt.hashSync(newPassword, salt);

    await db.run('UPDATE users SET password_hash = ? WHERE id = ?', newHash, userId);

    return res.json({
      success: true,
      message: 'Security password changed successfully. Please remember your new password.'
    });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({ success: false, message: 'Server error while changing password.' });
  }
});

// Self-Service Forgot Password OTP Generation
router.post('/forgot-password', passwordResetLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Registered candidate email is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await db.get('SELECT id, name, email FROM users WHERE email = ?', cleanEmail);

    if (!user) {
      return res.status(404).json({ success: false, message: 'No registered candidate account found with this email.' });
    }

    // Generate cryptographically secure 6-digit random code valid for 15 minutes
    const randomInt = crypto.randomInt(100000, 999999);
    const recoveryCode = String(randomInt);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    // Store reset_code and reset_code_expires directly on users table
    otpAttempts.delete(cleanEmail);
    await db.run(
      'UPDATE users SET reset_code = ?, reset_code_expires = ? WHERE id = ?',
      recoveryCode,
      expiresAt,
      user.id
    );

    // Also record in password_resets table for audit/email fallback
    await db.run('UPDATE password_resets SET used = 1 WHERE email = ? AND used = 0', cleanEmail);
    await db.run(`
      INSERT INTO password_resets (email, token_code, expires_at, used)
      VALUES (?, ?, ?, 0)
    `, cleanEmail, recoveryCode, expiresAt);

    // Dispatch email via Nodemailer if configured
    const emailResult = await sendPasswordResetEmail({
      toEmail: cleanEmail,
      code: recoveryCode,
      candidateName: user.name || 'Candidate'
    });

    const smtpActive = isSmtpConfigured();

    if (smtpActive && !emailResult.delivered) {
      return res.status(500).json({
        success: false,
        emailSent: false,
        message: `Failed to send reset email: ${emailResult.error || 'SMTP delivery error'}`
      });
    }

    const isDevFallback = !smtpActive && process.env.NODE_ENV !== 'production';

    return res.json({
      success: true,
      emailSent: Boolean(smtpActive && emailResult.delivered),
      ...(isDevFallback ? { resetCode: recoveryCode } : {}),
      delivered: emailResult.delivered,
      smtpConfigured: smtpActive,
      message: smtpActive
        ? 'Reset code sent to your email'
        : 'Reset code generated',
      email: cleanEmail
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ success: false, message: 'Server error processing password recovery.' });
  }
});

// Self-Service Password Reset Verification
router.post('/reset-password', authRateLimiter, async (req, res) => {
  try {
    const { email, resetCode, code, newPassword } = req.body;
    const submittedCode = String(resetCode || code || '').trim();

    if (!email || !submittedCode || !newPassword) {
      return res.status(400).json({ success: false, message: 'Email, reset code, and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await db.get(
      'SELECT id, name, reset_code, reset_code_expires FROM users WHERE email = ?',
      cleanEmail
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'No candidate account found with this email.' });
    }

    const expiresMs = user.reset_code_expires ? new Date(user.reset_code_expires).getTime() : 0;
    const storedBuf = Buffer.from(String(user.reset_code || ''), 'utf8');
    const submittedBuf = Buffer.from(submittedCode, 'utf8');
    const codeMatches = storedBuf.length > 0 && storedBuf.length === submittedBuf.length && crypto.timingSafeEqual(storedBuf, submittedBuf);
    const isValidUserReset = Boolean(codeMatches && expiresMs > Date.now());

    if (!isValidUserReset) {
      const fails = (otpAttempts.get(cleanEmail) || 0) + 1;
      if (fails >= MAX_OTP_ATTEMPTS) {
        otpAttempts.delete(cleanEmail);
        await db.run('UPDATE users SET reset_code = NULL, reset_code_expires = NULL WHERE id = ?', user.id);
        await db.run('UPDATE password_resets SET used = 1 WHERE email = ? AND used = 0', cleanEmail);
        return res.status(429).json({
          success: false,
          message: 'Too many invalid attempts. This reset code has been invalidated; please request a new code.'
        });
      }
      otpAttempts.set(cleanEmail, fails);
      return res.status(400).json({ success: false, message: 'Invalid or expired reset code. Please request a new code.' });
    }

    otpAttempts.delete(cleanEmail);

    // Hash new password with exact same bcrypt helper used in /register
    const salt = bcrypt.genSaltSync(10);
    const newHash = bcrypt.hashSync(newPassword, salt);

    await db.run(
      'UPDATE users SET password_hash = ?, reset_code = NULL, reset_code_expires = NULL WHERE id = ?',
      newHash,
      user.id
    );
    await db.run('UPDATE password_resets SET used = 1 WHERE email = ? AND used = 0', cleanEmail);

    return res.json({
      success: true,
      message: 'Password successfully reset! You can now log in with your new credentials.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ success: false, message: 'Server error while resetting password.' });
  }
});

export default router;
