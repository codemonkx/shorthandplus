import bcrypt from 'bcryptjs';
import db, { initDatabase } from './database.js';
import { ADMIN_PIN } from '../config.js';

async function syncAccounts() {
  await initDatabase();

  const adminEmail = (process.env.ADMIN_EMAIL || 'stenoplus.in@gmail.com').trim().toLowerCase();
  const existingAdmin = await db.get('SELECT id, role FROM users WHERE LOWER(email) = ?', adminEmail);

  if (!existingAdmin) {
    const salt = bcrypt.genSaltSync(10);
    const adminHash = bcrypt.hashSync(process.env.ADMIN_PASSWORD || ADMIN_PIN || '8080', salt);
    await db.run(
      `INSERT INTO users (name, email, password_hash, role, roll_no, mobile, state, language, status) VALUES (?, ?, ?, 'admin', 'FACULTY-01', '919204123453', 'Bihar', 'English', 'Active')`,
      'Shadab Sir (Director)',
      adminEmail,
      adminHash
    );
  } else {
    await db.run(
      `UPDATE users SET role = 'admin', roll_no = 'FACULTY-01', status = 'Active' WHERE id = ?`,
      existingAdmin.id
    );
  }

  console.log(`✅ Admin account synced cleanly (${adminEmail}).`);
  process.exit(0);
}

syncAccounts().catch((err) => {
  console.error('❌ Sync accounts error:', err);
  process.exit(1);
});
