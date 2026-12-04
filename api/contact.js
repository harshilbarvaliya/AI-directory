import { ensureSchema, getSql } from './_lib/db.js';
import { getSessionUser } from './_lib/auth.js';
import { readBody, sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  try {
    const sql = getSql();
    await ensureSchema(sql);

    if (req.method === 'GET') {
      const user = await getSessionUser(req);
      if (!user || user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Admin access required.' });
      }
      const rows = await sql`
        SELECT id, name, email, subject, message, status, created_at
        FROM contact_messages
        ORDER BY created_at DESC
        LIMIT 100
      `;
      return sendJson(res, 200, { messages: rows });
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const subject = String(body.subject || 'General Inquiry').trim();
      const message = String(body.message || '').trim();

      if (!name || !email || !message) {
        return sendJson(res, 400, { error: 'Name, email, and message are required.' });
      }

      const inserted = await sql`
        INSERT INTO contact_messages (name, email, subject, message)
        VALUES (${name}, ${email}, ${subject}, ${message})
        RETURNING id, created_at
      `;
      return sendJson(res, 201, { messageRecord: inserted[0] });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Contact request failed.' });
  }
}
