import { ensureSchema, getSql } from './_lib/db.js';
import { sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  try {
    const sql = getSql();
    await ensureSchema(sql);
    await sql`SELECT 1`;
    return sendJson(res, 200, { ok: true, database: 'neon-postgresql' });
  } catch (error) {
    return sendJson(res, 500, { ok: false, error: error.message });
  }
}
