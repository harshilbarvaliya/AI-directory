import { ensureSchema, getSql } from './db.js';
import { getSessionUser } from './auth.js';
import { readBody, sendJson } from './http.js';

export async function handleBlogsRequest(req, res) {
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

export async function handleAuthorsRequest(req, res) {
  if (!['PUT', 'DELETE'].includes(req.method)) {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const user = await getSessionUser(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Admin access required.' });
    }

    const body = await readBody(req);
    const authorId = String(body.authorId || '').trim();
    if (!authorId) {
      return sendJson(res, 400, { error: 'authorId is required.' });
    }

    const sql = getSql();
    await ensureSchema(sql);

    if (req.method === 'DELETE') {
      await sql`DELETE FROM authors WHERE author_id = ${authorId}`;
      return sendJson(res, 200, { deleted: true, authorId });
    }

    const name = String(body.name || '').trim();
    const bio = String(body.bio || '').trim();
    const avatar = String(body.avatar || '').trim();

    const rows = await sql`
      INSERT INTO authors (author_id, name, bio, avatar, updated_at)
      VALUES (${authorId}, ${name}, ${bio}, ${avatar}, NOW())
      ON CONFLICT (author_id) DO UPDATE SET
        name = EXCLUDED.name,
        bio = EXCLUDED.bio,
        avatar = EXCLUDED.avatar,
        updated_at = NOW()
      RETURNING author_id, name, bio, avatar, updated_at
    `;

    return sendJson(res, 200, { author: rows[0] });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Failed to save author.' });
  }
}

export async function handleBlogCategoriesRequest(req, res) {
  if (!['POST', 'PUT', 'DELETE'].includes(req.method)) {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const user = await getSessionUser(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Admin access required.' });
    }

    const body = await readBody(req);
    const sql = getSql();
    await ensureSchema(sql);

    if (req.method === 'DELETE') {
      const categoryId = String(body.categoryId || '').trim();
      if (!categoryId) {
        return sendJson(res, 400, { error: 'categoryId is required.' });
      }
      await sql`
        UPDATE blog_categories
        SET active = FALSE
        WHERE category_id = ${categoryId}
      `;
      return sendJson(res, 200, { deleted: true, categoryId });
    }

    const name = String(body.name || '').trim();
    if (!name || name.toLowerCase() === 'all guides') {
      return sendJson(res, 400, { error: 'Valid blog category name is required.' });
    }

    const categoryId = String(body.categoryId || name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `cat-${Date.now()}`;

    const rows = await sql`
      INSERT INTO blog_categories (category_id, name, active)
      VALUES (${categoryId}, ${name}, TRUE)
      ON CONFLICT (category_id) DO UPDATE SET
        name = EXCLUDED.name,
        active = TRUE
      RETURNING category_id, name, active, created_at
    `;

    return sendJson(res, 200, { category: rows[0] });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Failed to save blog category.' });
  }
}

export async function handlePricingPlansRequest(req, res) {
  if (req.method !== 'PUT') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const user = await getSessionUser(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Admin access required.' });
    }

    const body = await readBody(req);
    const planId = String(body.planId || '').trim();
    if (!planId) {
      return sendJson(res, 400, { error: 'planId is required.' });
    }

    const name = String(body.name || '').trim();
    const price = String(body.price || '').trim();
    const period = String(body.period || '').trim();
    const description = String(body.description || '').trim();
    const badge = String(body.badge || '').trim();
    const cta = String(body.cta || '').trim();
    const features = JSON.stringify(Array.isArray(body.features) ? body.features.map(f => String(f || '').trim()).filter(Boolean) : []);
    const popular = Boolean(body.popular);
    const active = body.active === undefined ? true : Boolean(body.active);

    const sql = getSql();
    await ensureSchema(sql);

    const rows = await sql`
      INSERT INTO pricing_plans (
        plan_id, name, price, period, description, badge, cta, features, popular, active, updated_at
      )
      VALUES (
        ${planId}, ${name}, ${price}, ${period}, ${description}, ${badge}, ${cta}, ${features}::jsonb, ${popular}, ${active}, NOW()
      )
      ON CONFLICT (plan_id) DO UPDATE SET
        name = EXCLUDED.name,
        price = EXCLUDED.price,
        period = EXCLUDED.period,
        description = EXCLUDED.description,
        badge = EXCLUDED.badge,
        cta = EXCLUDED.cta,
        features = EXCLUDED.features,
        popular = EXCLUDED.popular,
        active = EXCLUDED.active,
        updated_at = NOW()
      RETURNING plan_id, name, price, period, description, badge, cta, features, popular, active, updated_at
    `;

    return sendJson(res, 200, { plan: rows[0] });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Failed to save pricing plan.' });
  }
}
