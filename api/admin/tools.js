import { ensureSchema, getSql } from '../_lib/db.js';
import { getSessionUser } from '../_lib/auth.js';
import { readBody, sendJson } from '../_lib/http.js';
import { handleAuthorsRequest, handleBlogCategoriesRequest, handleBlogsRequest, handlePricingPlansRequest } from '../_lib/blogs.js';

export default async function handler(req, res) {
  if (req.url?.includes('resource=plans') || req.url?.includes('/api/admin/plans')) {
    return handlePricingPlansRequest(req, res);
  }
  if (req.url?.includes('resource=blog-categories') || req.url?.includes('/api/admin/blog-categories')) {
    return handleBlogCategoriesRequest(req, res);
  }
  if (req.url?.includes('resource=authors') || req.url?.includes('/api/admin/authors')) {
    return handleAuthorsRequest(req, res);
  }
  if (req.url?.includes('resource=blogs') || req.url?.includes('/api/admin/blogs')) {
    return handleBlogsRequest(req, res);
  }
  if (req.method !== 'PATCH' && req.method !== 'PUT' && req.method !== 'DELETE') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const user = await getSessionUser(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Admin access required.' });
    }

    const body = await readBody(req);
    const toolId = String(body.toolId || '').trim();
    if (!toolId) {
      return sendJson(res, 400, { error: 'toolId is required.' });
    }

    const sql = getSql();
    await ensureSchema(sql);

    if (req.method === 'DELETE') {
      await Promise.all([
        sql`DELETE FROM tool_overrides WHERE tool_id = ${toolId}`,
        sql`DELETE FROM tool_flags WHERE tool_id = ${toolId}`
      ]);
      return sendJson(res, 200, { ok: true, deletedToolId: toolId });
    }

    if (req.method === 'PATCH') {
      const published = Boolean(body.published);
      const verified = Boolean(body.verified);
      const sponsored = Boolean(body.sponsored);
      const featured = Boolean(body.featured);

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
    }

    const name = String(body.name || '').trim();
    const tagline = String(body.tagline || '').trim();
    const shortDescription = String(body.shortDescription || '').trim();
    const fullDescription = String(body.fullDescription || '').trim();
    const metaTitle = String(body.metaTitle || '').trim();
    const metaDescription = String(body.metaDescription || '').trim();
    const extraJson = JSON.stringify(body.extra && typeof body.extra === 'object' ? body.extra : {});

    const rows = await sql`
      INSERT INTO tool_overrides (
        tool_id, name, tagline, short_description, full_description, meta_title, meta_description, extra_json, updated_at
      )
      VALUES (
        ${toolId}, ${name}, ${tagline}, ${shortDescription}, ${fullDescription}, ${metaTitle}, ${metaDescription}, ${extraJson}::jsonb, NOW()
      )
      ON CONFLICT (tool_id) DO UPDATE SET
        name = EXCLUDED.name,
        tagline = EXCLUDED.tagline,
        short_description = EXCLUDED.short_description,
        full_description = EXCLUDED.full_description,
        meta_title = EXCLUDED.meta_title,
        meta_description = EXCLUDED.meta_description,
        extra_json = EXCLUDED.extra_json,
        updated_at = NOW()
      RETURNING tool_id, name, tagline, short_description, full_description, meta_title, meta_description, extra_json, updated_at
    `;

    return sendJson(res, 200, { override: rows[0] });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Failed to update tool.' });
  }
}
