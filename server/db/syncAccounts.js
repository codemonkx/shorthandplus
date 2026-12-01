import bcrypt from 'bcryptjs';
import db, { initDatabase } from './database.js';
import { ADMIN_PIN } from '../config.js';

const TARGET_EMAILS = [
  'stenoplus.in@gmail.com',
  'nithinx002@gmail.com',
  'codernithin@gmail.com'
];

async function upsertStudent({ name, email, password, rollNo }) {
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(password, salt);

  const existing = await db.get('SELECT id FROM users WHERE LOWER(email) = ?', email.toLowerCase());
  if (existing) {
    await db.run(
      `UPDATE users SET name = ?, email = ?, password_hash = ?, role = 'student', roll_no = ?, state = 'Bihar', language = 'English', status = 'Active' WHERE id = ?`,
      name,
      email.toLowerCase(),
      passwordHash,
      rollNo,
      existing.id
    );
  } else {
    await db.run(
      `INSERT INTO users (name, email, password_hash, role, roll_no, state, language, status) VALUES (?, ?, ?, 'student', ?, 'Bihar', 'English', 'Active')`,
      name,
      email.toLowerCase(),
      passwordHash,
      rollNo
    );
  }
}

async function syncAccounts() {
  await initDatabase();

  // Ensure foreign keys are active on SQLite so ON DELETE CASCADE triggers
  try {
    await db.run('PRAGMA foreign_keys = ON');
  } catch {
    // PostgreSQL enforces foreign keys natively
  }

  // 1. Delete all accounts not in the 3-account roster
  await db.run(
    `DELETE FROM users WHERE LOWER(email) NOT IN (?, ?, ?)`,
    TARGET_EMAILS[0],
    TARGET_EMAILS[1],
    TARGET_EMAILS[2]
  );

  // 2. Ensure Admin account exists
  const existingAdmin = await db.get('SELECT id, role FROM users WHERE LOWER(email) = ?', 'stenoplus.in@gmail.com');
  if (!existingAdmin) {
    const salt = bcrypt.genSaltSync(10);
    const adminHash = bcrypt.hashSync(process.env.ADMIN_PASSWORD || ADMIN_PIN || '8080', salt);
    await db.run(
      `INSERT INTO users (name, email, password_hash, role, roll_no, mobile, state, language, status) VALUES (?, ?, ?, 'admin', 'FACULTY-01', '919204123453', 'Bihar', 'English', 'Active')`,
      'Shadab Sir (Director)',
      'stenoplus.in@gmail.com',
      adminHash
    );
  } else {
    await db.run(
      `UPDATE users SET role = 'admin', roll_no = 'FACULTY-01', status = 'Active' WHERE id = ?`,
      existingAdmin.id
    );
  }

  // 3. Ensure Student 1 & Student 2 exist
  await upsertStudent({
    name: 'Nithin',
    email: 'nithinx002@gmail.com',
    password: process.env.STUDENT1_PASSWORD || 'nithinx02',
    rollNo: 'STU-2026-01'
  });

  await upsertStudent({
    name: 'Coder Nithin',
    email: 'codernithin@gmail.com',
    password: process.env.STUDENT2_PASSWORD || 'codernithin',
    rollNo: 'STU-2026-02'
  });

  // 3b. Grant ONE active enrollment to nithinx002@gmail.com and keep codernithin@gmail.com unenrolled
  const stu1 = await db.get('SELECT id FROM users WHERE LOWER(email) = ?', 'nithinx002@gmail.com');
  const stu2 = await db.get('SELECT id FROM users WHERE LOWER(email) = ?', 'codernithin@gmail.com');

  if (stu1) {
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const existingEnroll = await db.get('SELECT id FROM enrollments WHERE user_id = ? LIMIT 1', stu1.id);
    if (existingEnroll) {
      await db.run(
        `UPDATE enrollments SET plan_id = 'plan-monthly-pass', plan_name = 'Monthly Test Series Pass', amount = 499, status = 'Active', expires_at = ? WHERE id = ?`,
        expiresAt,
        existingEnroll.id
      );
    } else {
      await db.run(
        `INSERT INTO enrollments (user_id, plan_id, plan_name, amount, status, expires_at, payment_id) VALUES (?, 'plan-monthly-pass', 'Monthly Test Series Pass', 499, 'Active', ?, 'pay_seed_nithin_01')`,
        stu1.id,
        expiresAt
      );
    }
  }

  if (stu2) {
    await db.run('DELETE FROM enrollments WHERE user_id = ?', stu2.id);
  }

  // 4. Print clean summary table (no password hashes)
  const rows = await db.all('SELECT id, name, email, roll_no, role, status FROM users ORDER BY id ASC');
  console.table(rows);
  process.exit(0);
}

syncAccounts().catch((err) => {
  console.error('❌ Account sync failed:', err);
  process.exit(1);
});

