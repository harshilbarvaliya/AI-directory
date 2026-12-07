import { ensureSchema, getSql } from '../_lib/db.js';
import { getSessionUser } from '../_lib/auth.js';
import { readBody, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const user = await getSessionUser(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Admin access required.' });
    }

    const body = await readBody(req);
    const categoryId = String(body.categoryId || '').trim();
    if (!categoryId) {
      return sendJson(res, 400, { error: 'categoryId is required.' });
    }

    const name = String(body.name || '').trim();
    const description = String(body.description || '').trim();
    const metaTitle = String(body.metaTitle || '').trim();
    const metaDescription = String(body.metaDescription || '').trim();
    const extraJson = JSON.stringify(body.extra && typeof body.extra === 'object' ? body.extra : {});

    const sql = getSql();
    await ensureSchema(sql);

    const rows = await sql`
      INSERT INTO category_overrides (
        category_id, name, description, meta_title, meta_description, extra_json, updated_at
      )
      VALUES (
        ${categoryId}, ${name}, ${description}, ${metaTitle}, ${metaDescription}, ${extraJson}::jsonb, NOW()
      )
      ON CONFLICT (category_id) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        meta_title = EXCLUDED.meta_title,
        meta_description = EXCLUDED.meta_description,
        extra_json = EXCLUDED.extra_json,
        updated_at = NOW()
      RETURNING category_id, name, description, meta_title, meta_description, extra_json, updated_at
    `;

    return sendJson(res, 200, { override: rows[0] });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Failed to update category.' });
  }
}
