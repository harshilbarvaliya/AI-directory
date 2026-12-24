import { ensureSchema, getSql } from './_lib/db.js';
import { seedVideoTools } from './_lib/seedVideoTools.js';
import { sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');

  const queryCatalog = (sql) => Promise.all([
    sql`SELECT tool_id, name, tagline, short_description, full_description, meta_title, meta_description, extra_json, updated_at FROM tool_overrides ORDER BY updated_at DESC`,
    sql`SELECT category_id, name, description, meta_title, meta_description, extra_json FROM category_overrides`,
    sql`SELECT tool_id, published, verified, sponsored, featured FROM tool_flags`,
    sql`SELECT blog_id, slug, title, excerpt, category, author, published, featured, meta_title, meta_description, extra_json, updated_at FROM blog_posts`,
    sql`SELECT author_id, name, bio, avatar, updated_at FROM authors ORDER BY updated_at DESC`,
    sql`SELECT category_id, name FROM blog_categories WHERE active = TRUE ORDER BY created_at ASC`,
    sql`SELECT plan_id, name, price, period, description, badge, cta, features, popular, active FROM pricing_plans`
  ]);

  try {
    const sql = getSql();
    let rows;
    try {
      await seedVideoTools(sql);
      rows = await queryCatalog(sql);
    } catch {
      await ensureSchema(sql);
      rows = await queryCatalog(sql);
    }
    const [toolOverrides, categoryOverrides, toolFlags, blogPosts, authors, blogCategories, pricingPlans] = rows;

    return sendJson(res, 200, { toolOverrides, categoryOverrides, toolFlags, blogPosts, authors, blogCategories, pricingPlans });
  } catch {
    return sendJson(res, 200, { toolOverrides: [], categoryOverrides: [], toolFlags: [], blogPosts: [], authors: [], blogCategories: [], pricingPlans: [] });
  }
}
