import bcrypt from 'bcryptjs';
import { ensureSchema, getSql } from '../_lib/db.js';
import { getSessionUser } from '../_lib/auth.js';
import { readBody, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method === 'PATCH') {
    try {
      const user = await getSessionUser(req);
      if (!user || user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Admin access required.' });
      }
      const body = await readBody(req);
      const messageId = Number(body.messageId);
      if (messageId) {
        const sql = getSql();
        await ensureSchema(sql);
        const deleted = await sql`
          DELETE FROM contact_messages
          WHERE id = ${messageId}
          RETURNING id
        `;
        if (deleted.length === 0) {
          return sendJson(res, 404, { error: 'Message not found.' });
        }
        return sendJson(res, 200, { deleted: true, messageId });
      }
      const userId = Number(body.userId);
      const newPassword = String(body.newPassword || '');
      if (!userId || newPassword.length < 6) {
        return sendJson(res, 400, { error: 'Valid userId and password (min 6 characters) are required.' });
      }
      const sql = getSql();
      await ensureSchema(sql);
      const nextHash = await bcrypt.hash(newPassword, 10);
      const updated = await sql`
        UPDATE users
        SET password_hash = ${nextHash}
        WHERE id = ${userId}
        RETURNING id, email
      `;
      if (updated.length === 0) {
        return sendJson(res, 404, { error: 'User not found.' });
      }
      return sendJson(res, 200, { ok: true, user: updated[0] });
    } catch (error) {
      return sendJson(res, 500, { error: error.message || 'Failed to reset user password.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const user = await getSessionUser(req);
      if (!user || user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Admin access required.' });
      }
      const body = await readBody(req);
      const messageId = Number(body.messageId);
      if (messageId) {
        const sql = getSql();
        await ensureSchema(sql);
        const deleted = await sql`
          DELETE FROM contact_messages
          WHERE id = ${messageId}
          RETURNING id
        `;
        if (deleted.length === 0) {
          return sendJson(res, 404, { error: 'Message not found.' });
        }
        return sendJson(res, 200, { deleted: true, messageId });
      }
      const userId = Number(body.userId);
      if (!userId) {
        return sendJson(res, 400, { error: 'Valid userId is required.' });
      }
      if (userId === user.id) {
        return sendJson(res, 400, { error: 'You cannot delete your own active admin account.' });
      }
      const sql = getSql();
      await ensureSchema(sql);
      const deleted = await sql`
        DELETE FROM users
        WHERE id = ${userId}
        RETURNING id, email
      `;
      if (deleted.length === 0) {
        return sendJson(res, 404, { error: 'User not found.' });
      }
      return sendJson(res, 200, { deleted: true, userId });
    } catch (error) {
      return sendJson(res, 500, { error: error.message || 'Failed to delete user.' });
    }
  }

  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const user = await getSessionUser(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Admin access required.' });
    }

    const sql = getSql();
    const requestUrl = new URL(req.url || '/', 'http://localhost');
    const scope = requestUrl.searchParams.get('scope');

    if (scope === 'inbox') {
      const loadInbox = () => Promise.all([
        sql`
          SELECT *
          FROM submissions
          ORDER BY created_at DESC
          LIMIT 100
        `,
        sql`
          SELECT id, name, email, subject, message, status, created_at
          FROM contact_messages
          ORDER BY created_at DESC
          LIMIT 100
        `
      ]);
      let inboxResults;
      try {
        inboxResults = await loadInbox();
      } catch {
        await ensureSchema(sql);
        inboxResults = await loadInbox();
      }
      return sendJson(res, 200, {
        submissions: inboxResults[0],
        messages: inboxResults[1]
      });
    }

    const loadOverview = () => Promise.all([
      sql`
        SELECT *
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
      `,
      sql`
        SELECT category_id, name, created_at
        FROM blog_categories
        WHERE active = TRUE
        ORDER BY created_at ASC
      `,
      sql`
        SELECT plan_id, name, price, period, description, badge, cta, features, popular, active, updated_at
        FROM pricing_plans
      `,
      sql`
        SELECT id, order_id, user_id, user_name, user_email, plan_id, plan_name, plan_price, amount, currency, status, provider, tool_name, error_message, created_at, updated_at
        FROM payment_logs
        ORDER BY created_at DESC
        LIMIT 500
      `
    ]);

    let results;
    try {
      results = await loadOverview();
    } catch {
      await ensureSchema(sql);
      results = await loadOverview();
    }

    const [submissions, users, toolFlags, messages, toolOverrides, categoryOverrides, blogPosts, authors, blogCategories, pricingPlans, paymentLogs] = results;

    if (blogCategories.length === 0) {
      const [{ cnt }] = await sql`SELECT COUNT(*)::int AS cnt FROM blog_categories`;
      if (cnt === 0) {
        await sql`
          INSERT INTO blog_categories (category_id, name, active)
          VALUES
            ('buying-guides', 'Buying guides', TRUE),
            ('comparisons', 'Comparisons', TRUE),
            ('ai-workflows', 'AI workflows', TRUE),
            ('free-tools', 'Free tools', TRUE),
            ('trust-safety', 'Trust & safety', TRUE)
          ON CONFLICT (category_id) DO NOTHING
        `;
        const seeded = await sql`
          SELECT category_id, name, created_at
          FROM blog_categories
          WHERE active = TRUE
          ORDER BY created_at ASC
        `;
        blogCategories.push(...seeded);
      }
    }

    return sendJson(res, 200, {
      submissions,
      users,
      toolFlags,
      messages,
      toolOverrides,
      categoryOverrides,
      blogPosts,
      authors,
      blogCategories,
      pricingPlans,
      paymentLogs
    });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Failed to load admin overview.' });
  }
}
