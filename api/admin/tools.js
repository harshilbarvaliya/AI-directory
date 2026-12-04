import { ensureSchema, getSql } from '../_lib/db.js';
import { getSessionUser } from '../_lib/auth.js';
import { readBody, sendJson } from '../_lib/http.js';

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
    const toolId = String(body.toolId || '').trim();
    const published = Boolean(body.published);
    const verified = Boolean(body.verified);
    const sponsored = Boolean(body.sponsored);
    const featured = Boolean(body.featured);

    if (!toolId) {
      return sendJson(res, 400, { error: 'toolId is required.' });
    }

    const sql = getSql();
    await ensureSchema(sql);

    const rows = await sql`
      INSERT INTO tool_flags (tool_id, published, verified, sponsored, featured, updated_at)
      VALUES (${toolId}, ${published}, ${verified}, ${sponsored}, ${featured}, NOW())
      ON CONFLICT (tool_id) DO UPDATE SET
        published = EXCLUDED.published,
        verified = EXCLUDED.verified,
        sponsored = EXCLUDED.sponsored,
        featured = EXCLUDED.featured,
        updated_at = NOW()
      RETURNING tool_id, published, verified, sponsored, featured
    `;

    return sendJson(res, 200, { flag: rows[0] });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Failed to update tool flags.' });
  }
}
