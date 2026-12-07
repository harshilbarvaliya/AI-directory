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
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return sendJson(res, 400, { error: 'Email and password are required.' });
    }

    const sql = getSql();
    await ensureSchema(sql);

    const rows = await sql`
      SELECT id, name, email, password_hash, role
      FROM users
      WHERE email = ${email}
      LIMIT 1
    `;
    const account = rows[0];
    if (!account) {
      return sendJson(res, 401, { error: 'Email or password is incorrect.' });
    }

    const valid = await bcrypt.compare(password, account.password_hash);
    if (!valid) {
      return sendJson(res, 401, { error: 'Email or password is incorrect.' });
    }

    const user = { id: account.id, name: account.name, email: account.email, role: account.role };
    const token = await signSessionToken(user);
    setSessionCookie(res, token, req);

    return sendJson(res, 200, { user });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Unable to sign in.' });
  }
}
