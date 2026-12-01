import db from '../db/database.js';

export async function hasActiveEnrollment(user) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (!user.id) return false;

  const active = await db.get(
    `SELECT id FROM enrollments WHERE user_id = ? AND status = 'Active' AND expires_at > CURRENT_TIMESTAMP LIMIT 1`,
    user.id
  );
  return Boolean(active);
}

