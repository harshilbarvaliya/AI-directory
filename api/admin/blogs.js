import { ensureSchema, getSql } from '../_lib/db.js';
import { getSessionUser } from '../_lib/auth.js';
import { readBody, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (!['PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const user = await getSessionUser(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Admin access required.' });
    }

    const body = await readBody(req);
    const blogId = String(body.blogId || '').trim();
    if (!blogId) {
      return sendJson(res, 400, { error: 'blogId is required.' });
    }

    const sql = getSql();
    await ensureSchema(sql);

    if (req.method === 'DELETE') {
      await sql`DELETE FROM blog_posts WHERE blog_id = ${blogId}`;
      return sendJson(res, 200, { deleted: true, blogId });
    }

    if (req.method === 'PATCH') {
      const published = Boolean(body.published);
      const featured = Boolean(body.featured);
      const rows = await sql`
        UPDATE blog_posts
        SET published = ${published}, featured = ${featured}, updated_at = NOW()
        WHERE blog_id = ${blogId}
        RETURNING blog_id, slug, title, excerpt, category, author, published, featured, meta_title, meta_description, extra_json, updated_at
      `;
      if (rows.length === 0) {
        return sendJson(res, 404, { error: 'Blog post not found in DB yet. Open and save it first.' });
      }
      return sendJson(res, 200, { post: rows[0] });
    }

    const slug = String(body.slug || blogId).trim();
    const title = String(body.title || '').trim();
    const excerpt = String(body.excerpt || '').trim();
    const category = String(body.category || 'Buying guides').trim();
    const author = String(body.author || 'Online AI Tools Directory Editorial').trim();
    const published = Boolean(body.published ?? true);
    const featured = Boolean(body.featured ?? false);
    const metaTitle = String(body.metaTitle || '').trim();
    const metaDescription = String(body.metaDescription || '').trim();
    const extraJson = JSON.stringify(body.extra && typeof body.extra === 'object' ? body.extra : {});

    const rows = await sql`
      INSERT INTO blog_posts (
        blog_id, slug, title, excerpt, category, author, published, featured, meta_title, meta_description, extra_json, updated_at
      )
      VALUES (
        ${blogId}, ${slug}, ${title}, ${excerpt}, ${category}, ${author}, ${published}, ${featured}, ${metaTitle}, ${metaDescription}, ${extraJson}::jsonb, NOW()
      )
      ON CONFLICT (blog_id) DO UPDATE SET
        slug = EXCLUDED.slug,
        title = EXCLUDED.title,
        excerpt = EXCLUDED.excerpt,
        category = EXCLUDED.category,
        author = EXCLUDED.author,
        published = EXCLUDED.published,
        featured = EXCLUDED.featured,
        meta_title = EXCLUDED.meta_title,
        meta_description = EXCLUDED.meta_description,
        extra_json = EXCLUDED.extra_json,
        updated_at = NOW()
      RETURNING blog_id, slug, title, excerpt, category, author, published, featured, meta_title, meta_description, extra_json, updated_at
    `;

    return sendJson(res, 200, { post: rows[0] });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Failed to save blog post.' });
  }
}
