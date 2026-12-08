import { ensureSchema, getSql } from '../_lib/db.js';
import { getSessionUser } from '../_lib/auth.js';
import { sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const user = await getSessionUser(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Admin access required.' });
    }

    const sql = getSql();
    await ensureSchema(sql);

    const [submissions, users, toolFlags, messages, toolOverrides, categoryOverrides, blogPosts, authors] = await Promise.all([
      sql`
        SELECT id, tool_name, website_url, primary_category, founder_name, founder_email,
               selected_plan, status, created_at
        FROM submissions
        ORDER BY created_at DESC
        LIMIT 100
      `,
      sql`
        SELECT id, name, email, role, created_at
        FROM users
        ORDER BY created_at DESC
        LIMIT 100
      `,
      sql`
        SELECT tool_id, published, verified, sponsored, featured, updated_at
        FROM tool_flags
      `,
      sql`
        SELECT id, name, email, subject, message, status, created_at
        FROM contact_messages
        ORDER BY created_at DESC
        LIMIT 100
      `,
      sql`
        SELECT tool_id, name, tagline, short_description, full_description, meta_title, meta_description, extra_json, updated_at
        FROM tool_overrides
      `,
      sql`
        SELECT category_id, name, description, meta_title, meta_description, extra_json, updated_at
        FROM category_overrides
      `,
      sql`
        SELECT blog_id, slug, title, excerpt, category, author, published, featured, meta_title, meta_description, extra_json, updated_at
        FROM blog_posts
        ORDER BY updated_at DESC
      `,
      sql`
        SELECT author_id, name, bio, avatar, updated_at
        FROM authors
        ORDER BY updated_at DESC
      `
    ]);

    return sendJson(res, 200, {
      submissions,
      users,
      toolFlags,
      messages,
      toolOverrides,
      categoryOverrides,
      blogPosts,
      authors
    });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Failed to load admin overview.' });
  }
}
