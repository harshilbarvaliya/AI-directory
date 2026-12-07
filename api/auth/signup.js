import bcrypt from 'bcryptjs';
import { ensureSchema, getSql } from '../_lib/db.js';
import { setSessionCookie, signSessionToken } from '../_lib/auth.js';
import { readBody, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const body = await readBody(req);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const role = body.role === 'founder' ? 'founder' : 'user';

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Please provide a valid name and email address.' });
    }
    if (password.length < 6) {
      return sendJson(res, 400, { error: 'Password must contain at least 6 characters.' });
    }

    const sql = getSql();
    await ensureSchema(sql);

    const existing = await sql`SELECT id FROM users WHERE email = ${email} LIMIT 1`;
    if (existing.length > 0) {
      return sendJson(res, 409, { error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const inserted = await sql`
      INSERT INTO users (name, email, password_hash, role)
      VALUES (${name}, ${email}, ${passwordHash}, ${role})
      RETURNING id, name, email, role, created_at
    `;
    const user = inserted[0];
    const token = await signSessionToken(user);
    setSessionCookie(res, token, req);

    return sendJson(res, 201, { user });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Unable to create account.' });
  }
}
