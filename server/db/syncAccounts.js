import bcrypt from 'bcryptjs';
import db, { initDatabase } from './database.js';
import { ADMIN_PIN, ADMIN_NAME, ADMIN_EMAIL } from '../config.js';

async function syncAccounts() {
  await initDatabase();

  const adminName = ADMIN_NAME || 'stenoplus';
  const adminEmail = ADMIN_EMAIL || 'stenoplus.in@gmail.com';
  const adminSecret = process.env.ADMIN_PASSWORD || ADMIN_PIN || '8080';
  const salt = bcrypt.genSaltSync(10);
  const adminHash = bcrypt.hashSync(adminSecret, salt);

  const existingAdmin =
    (await db.get('SELECT id FROM users WHERE LOWER(email) = ?', adminEmail)) ||
    (await db.get("SELECT id FROM users WHERE roll_no = 'FACULTY-01'"));

  if (!existingAdmin) {
    await db.run(
      `INSERT INTO users (name, email, password_hash, role, roll_no, mobile, state, language, status) VALUES (?, ?, ?, 'admin', 'FACULTY-01', '919204123453', 'Bihar', 'English', 'Active')`,
      adminName,
      adminEmail,
      adminHash
    );
  } else {
    await db.run(
      `UPDATE users SET name = ?, email = ?, password_hash = ?, role = 'admin', roll_no = 'FACULTY-01', status = 'Active' WHERE id = ?`,
      adminName,
      adminEmail,
      adminHash,
      existingAdmin.id
    );
  }

  console.log(`✅ Admin account synced cleanly (${adminName} <${adminEmail}>).`);
  process.exit(0);
}

syncAccounts().catch((err) => {
  console.error('❌ Sync accounts error:', err);
  process.exit(1);
});
