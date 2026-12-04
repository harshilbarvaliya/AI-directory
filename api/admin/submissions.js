import { ensureSchema, getSql } from '../_lib/db.js';
import { getSessionUser } from '../_lib/auth.js';
import { readBody, sendJson } from '../_lib/http.js';

const allowedStatuses = new Set(['Pending review', 'Changes requested', 'Approved', 'Rejected']);

export default async function handler(req, res) {
  if (req.method !== 'PATCH') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const user = await getSessionUser(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Admin access required.' });
    }

    const body = await readBody(req);
    const id = Number(body.id);
    const status = String(body.status || '');
    if (!id || !allowedStatuses.has(status)) {
      return sendJson(res, 400, { error: 'Valid submission id and status are required.' });
    }

    const sql = getSql();
    await ensureSchema(sql);

    const updated = await sql`
      UPDATE submissions
      SET status = ${status}
      WHERE id = ${id}
      RETURNING id, status
    `;
    if (updated.length === 0) {
      return sendJson(res, 404, { error: 'Submission not found.' });
    }

    return sendJson(res, 200, { submission: updated[0] });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Failed to update submission.' });
  }
}
