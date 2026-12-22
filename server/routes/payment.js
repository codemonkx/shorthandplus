import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import db from '../db/database.js';
import { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET } from '../config.js';
import { verifyToken, optionalToken } from '../middleware/auth.js';

const router = express.Router();

const hasRealRazorpayKeys = Boolean(
  process.env.RAZORPAY_KEY_ID &&
  process.env.RAZORPAY_KEY_SECRET &&
  !process.env.RAZORPAY_KEY_ID.includes('shorthandplus')
);

let razorpayInstance = null;
try {
  if (hasRealRazorpayKeys) {
    razorpayInstance = new Razorpay({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET
    });
  }
} catch (e) {
  console.warn('⚠️ Razorpay initialized in fallback/test mode:', e.message);
}

// Return public key for client Razorpay Checkout
router.get('/key', (req, res) => {
  return res.json({ success: true, keyId: RAZORPAY_KEY_ID });
});

// Helper to determine expiry days based on plan/course
function getExpiryDays(plan) {
  const duration = (plan?.duration || '').toLowerCase();
  const id = (plan?.id || '').toLowerCase();

  if (duration.includes('12') || duration.includes('annual') || id.includes('12mo')) return 365;
  if (duration.includes('6') || id.includes('6mo')) return 180;
  if (duration.includes('3') || duration.includes('4') || id.includes('pitman')) return 120;
  if (duration.includes('1 day') || id.includes('1day')) return 1;
  return 30; // default 1 month
}

// Authoritative server-side pass pricing (never trust client-supplied amounts)
const OFFICIAL_PASS_PLANS = {
  'plan-1day': { id: 'plan-1day', title: '1-Day Skill Sprint', price: 30, duration: '1 Day Unlimited' },
  'plan-1mo': { id: 'plan-1mo', title: '1-Month Test Series', price: 350, duration: '1 Month' },
  'plan-6mo': { id: 'plan-6mo', title: '6-Month Pro Scholar', price: 1100, duration: '6 Months' },
  'plan-12mo': { id: 'plan-12mo', title: '12-Month Annual Master', price: 2000, duration: '12 Months' }
};

// Create Razorpay Order
router.post('/create-order', optionalToken, async (req, res) => {
  try {
    const { planId, customerName, customerEmail, customerMobile } = req.body;
    
    // Resolve user: use authenticated session or find by email
    let user = req.user;
    if (!user && customerEmail) {
      user = await db.get('SELECT * FROM users WHERE email = ?', customerEmail.trim().toLowerCase());
    }
    if (!user) {
      user = {
        id: 0,
        name: customerName || 'Candidate Guest',
        email: customerEmail || 'guest@shorthandplus.in',
        roll_no: 'GUEST-2026',
        mobile: customerMobile || ''
      };
    }

    // Look up course/pass in database or authoritative pass map (never trust client amount)
    const dbCourse = planId ? await db.get('SELECT * FROM courses WHERE id = ?', planId) : null;
    const passPlan = planId ? OFFICIAL_PASS_PLANS[planId] : null;
    const plan = dbCourse || passPlan;
    const finalAmount = plan ? Number(plan.price) : 0;

    if (!plan || !finalAmount || finalAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid or unrecognized course/plan ID.' });
    }

    const planName = plan.title;
    const amountInPaise = Math.round(finalAmount * 100);
    const receipt = `rcpt_${user.id}_${Date.now()}`;

    let razorpayOrder = null;

    if (razorpayInstance && hasRealRazorpayKeys) {
      try {
        razorpayOrder = await razorpayInstance.orders.create({
          amount: amountInPaise,
          currency: 'INR',
          receipt: receipt,
          notes: {
            userId: String(user.id),
            userEmail: user.email,
            planId: planId || 'custom',
            planName: planName
          }
        });
      } catch (err) {
        console.warn('Razorpay live order creation failed, falling back to secure test order:', err.message);
      }
    }

    // Fallback order object if testing or API keys not yet provisioned in environment
    if (!razorpayOrder) {
      const mockOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
      razorpayOrder = {
        id: mockOrderId,
        amount: amountInPaise,
        currency: 'INR',
        receipt: receipt,
        status: 'created'
      };
    }

    // Record order in database
    await db.run(`
      INSERT INTO orders (order_id, user_id, plan_id, plan_name, amount, currency, status, receipt)
      VALUES (?, ?, ?, ?, ?, ?, 'created', ?)
    `,
      razorpayOrder.id,
      user.id,
      planId || 'custom',
      planName,
      finalAmount,
      'INR',
      receipt
    );

    return res.json({
      success: true,
      order: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        planName: planName,
        priceInRupees: finalAmount
      },
      keyId: RAZORPAY_KEY_ID,
      isRealKey: hasRealRazorpayKeys,
      user: {
        name: user.name,
        email: user.email,
        mobile: user.mobile || '919204123453'
      }
    });
  } catch (error) {
    console.error('Order creation error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create payment order.' });
  }
});

// Shared idempotent order fulfillment helper used by /verify and /webhook
async function fulfillOrder({ order, paymentId, paymentMethod = 'UPI (Instant)', planId = null }) {
  const resolvedPlanId = planId || order.plan_id || 'plan-1mo';
  const plan = await db.get('SELECT * FROM courses WHERE id = ?', resolvedPlanId);
  const planName = plan ? plan.title : (order.plan_name || 'Shorthand Career Plan');
  const amount = order.amount || (plan ? plan.price : 249);

  // Resolve target user from order
  const user = order.user_id && order.user_id > 0
    ? await db.get('SELECT * FROM users WHERE id = ?', order.user_id)
    : null;

  if (!user) {
    return { errorStatus: 401, errorMessage: 'Authenticated candidate account is required to activate this subscription.' };
  }

  // Mark order paid
  await db.run("UPDATE orders SET status = 'paid' WHERE order_id = ?", order.order_id);

  // Check if already fulfilled for this order/payment to stay idempotent
  const existingTxn = await db.get(
    'SELECT * FROM transactions WHERE order_id = ? OR payment_id = ? LIMIT 1',
    order.order_id,
    paymentId
  );
  const existingEnrollment = await db.get(
    "SELECT * FROM enrollments WHERE user_id = ? AND (payment_id = ? OR (plan_id = ? AND status = 'Active' AND expires_at > CURRENT_TIMESTAMP)) ORDER BY id DESC LIMIT 1",
    user.id,
    paymentId,
    resolvedPlanId
  );

  if (existingTxn && existingEnrollment) {
    return {
      alreadyFulfilled: true,
      user,
      enrollment: {
        id: existingEnrollment.id,
        planName: existingEnrollment.plan_name,
        status: existingEnrollment.status,
        daysRemaining: Math.max(1, Math.ceil((new Date(existingEnrollment.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24))),
        expiresAt: existingEnrollment.expires_at
      },
      transaction: existingTxn
    };
  }

  const days = getExpiryDays(plan || { id: resolvedPlanId });
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + days);
  const expiresAtIso = expiresAt.toISOString();

  let enrollmentId = existingEnrollment?.id;
  if (!existingEnrollment) {
    const enrollmentResult = await db.run(`
      INSERT INTO enrollments (user_id, plan_id, plan_name, amount, status, starts_at, expires_at, payment_id)
      VALUES (?, ?, ?, ?, 'Active', CURRENT_TIMESTAMP, ?, ?)
    `,
      user.id,
      resolvedPlanId,
      planName,
      amount,
      expiresAtIso,
      paymentId
    );
    enrollmentId = enrollmentResult.lastInsertRowid || enrollmentResult.id;
  }

  const txnId = existingTxn?.id || `TXN-${Math.floor(10000 + Math.random() * 90000)}`;
  const dateStr = existingTxn?.date_str || `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  if (!existingTxn) {
    await db.run(`
      INSERT INTO transactions (id, user_id, student_name, roll_no, plan_name, amount, mode, payment_id, order_id, status, billing_cycle, date_str)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Auto-Verified', ?, ?)
    `,
      txnId,
      user.id,
      user.name,
      user.roll_no,
      planName,
      amount,
      paymentMethod,
      paymentId,
      order.order_id,
      `${days} Days Access`,
      dateStr
    );
  }

  return {
    alreadyFulfilled: false,
    user,
    enrollment: {
      id: enrollmentId,
      planName,
      status: 'Active',
      daysRemaining: days,
      expiresAt: existingEnrollment?.expires_at || expiresAtIso
    },
    transaction: {
      id: txnId,
      amount,
      mode: paymentMethod,
      date: dateStr,
      status: 'Auto-Verified'
    }
  };
}

// Verify Payment Signature & Fulfill Enrollment Automatically
router.post('/verify', optionalToken, async (req, res) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature, 
      planId, 
      paymentMethod = 'UPI (Instant)' 
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({ success: false, message: 'Missing payment verification credentials.' });
    }

    // Retrieve order record first
    const order = await db.get('SELECT * FROM orders WHERE order_id = ?', razorpay_order_id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order reference not found in database.' });
    }

    // Cryptographic signature verification with timing-safe HMAC-SHA256
    let isAuthentic = false;
    if (razorpay_signature && razorpay_signature !== 'sandbox_verified') {
      const body = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');

      const sigBuf = Buffer.from(String(razorpay_signature), 'utf8');
      const expBuf = Buffer.from(expectedSignature, 'utf8');
      if (sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf)) {
        isAuthentic = true;
      }
    }

    // Allow 1-click staging activation ONLY when live Razorpay keys are not configured
    if (!isAuthentic && !hasRealRazorpayKeys && razorpay_signature === 'sandbox_verified') {
      isAuthentic = true;
    }

    if (!isAuthentic) {
      return res.status(400).json({ 
        success: false, 
        message: 'Payment signature verification failed. Untrusted transaction.' 
      });
    }

    const orderForUser = (!order.user_id || order.user_id <= 0) && req.user?.id
      ? { ...order, user_id: req.user.id }
      : order;

    const result = await fulfillOrder({
      order: orderForUser,
      paymentId: razorpay_payment_id,
      paymentMethod,
      planId
    });

    if (result.errorStatus) {
      return res.status(result.errorStatus).json({ success: false, message: result.errorMessage });
    }

    return res.json({
      success: true,
      message: result.alreadyFulfilled
        ? 'Payment was already fulfilled for this order.'
        : 'Payment verified successfully! Course enrollment is active.',
      enrollment: result.enrollment,
      transaction: result.transaction,
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
        rollNo: result.user.roll_no,
        subscription: {
          plan: result.enrollment.planName,
          status: 'Active',
          daysRemaining: result.enrollment.daysRemaining,
          expiresAt: result.enrollment.expiresAt,
          isPaid: true
        }
      }
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return res.status(500).json({ success: false, message: 'Server error processing payment verification.' });
  }
});

// Razorpay Asynchronous Webhook Endpoint
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production' && !process.env.RAZORPAY_WEBHOOK_SECRET) {
      return res.status(503).send('Webhook secret not configured');
    }

    const signature = req.headers['x-razorpay-signature'];
    if (!signature) {
      return res.status(400).send('Webhook signature missing');
    }

    const expectedSignature = crypto
      .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
      .update(req.body)
      .digest('hex');

    const sigBuf = Buffer.from(String(signature), 'utf8');
    const expBuf = Buffer.from(expectedSignature, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(400).send('Invalid webhook signature');
    }

    const event = JSON.parse(req.body.toString());

    if (event.event === 'payment.captured') {
      const payment = event.payload?.payment?.entity;
      const orderId = payment?.order_id;
      const paymentId = payment?.id;

      if (orderId && paymentId) {
        const order = await db.get('SELECT * FROM orders WHERE order_id = ?', orderId);
        if (order) {
          await fulfillOrder({
            order,
            paymentId,
            paymentMethod: payment.method ? `Razorpay (${payment.method.toUpperCase()})` : 'Razorpay Webhook'
          });
        }
      }
    }

    return res.json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(500).send('Internal Server Error');
  }
});

export default router;
