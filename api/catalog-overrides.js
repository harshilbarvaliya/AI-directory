import { ensureSchema, getSql } from './_lib/db.js';
import { sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');

  if (String(req.query?.blogs || '') === '1') {
    try {
      const sql = getSql();
      const [blogRows, authorRows, catRows] = await Promise.all([
        sql`SELECT blog_id, slug, title, excerpt, category, author, published, featured, meta_title, meta_description, (extra_json - 'content' - 'points' - 'faqs' - 'logos' - 'authorAvatar') AS extra_json, updated_at FROM blog_posts WHERE published = TRUE ORDER BY updated_at DESC`,
        sql`SELECT author_id, name, bio, avatar, updated_at FROM authors ORDER BY updated_at DESC`,
        sql`SELECT category_id, name FROM blog_categories WHERE active = TRUE ORDER BY created_at ASC`
      ]);
      const liteBlogPosts = blogRows
        .filter((b) => !b?.extra_json?.deleted)
        .map((b) => {
          if (!b?.extra_json || typeof b.extra_json !== 'object') return b;
          const { image, ...restExtra } = b.extra_json;
          if (!restExtra.coverImage && image) restExtra.coverImage = image;
          return { ...b, extra_json: restExtra };
        });
      return sendJson(res, 200, { blogPosts: liteBlogPosts, authors: authorRows, blogCategories: catRows });
    } catch (err) {
      return sendJson(res, 500, { error: err.message || 'Failed to load blogs.' });
    }
  }

  const blogSlug = String(req.query?.blog || '').trim();
  if (blogSlug) {
    try {
      const sql = getSql();
      const [blogRows, authorRows] = await Promise.all([
        sql`
          SELECT blog_id, slug, title, excerpt, category, author, published, featured, meta_title, meta_description, extra_json, updated_at
          FROM blog_posts
          WHERE slug = ${blogSlug} OR blog_id = ${blogSlug}
          LIMIT 1
        `,
        sql`SELECT author_id, name, bio, avatar, updated_at FROM authors ORDER BY updated_at DESC`
      ]);
      return sendJson(res, 200, { blogPosts: blogRows, authors: authorRows });
    } catch (err) {
      return sendJson(res, 500, { error: err.message || 'Failed to load blog post.' });
    }
  }

  const toolSlug = String(req.query?.tool || '').trim();
  if (toolSlug) {
    try {
      const sql = getSql();
      const [toolRows, flagRows] = await Promise.all([
        sql`
          SELECT tool_id, name, tagline, short_description, full_description, meta_title, meta_description, extra_json, updated_at
          FROM tool_overrides
          WHERE tool_id = ${toolSlug} OR extra_json->>'slug' = ${toolSlug}
          LIMIT 1
        `,
        sql`
          SELECT tool_id, published, verified, sponsored, featured
          FROM tool_flags
          WHERE tool_id = ${toolSlug}
          LIMIT 1
        `
      ]);
      return sendJson(res, 200, { toolOverrides: toolRows, toolFlags: flagRows });
    } catch (err) {
      return sendJson(res, 500, { error: err.message || 'Failed to load tool.' });
    }
  }

  const includeFull = String(req.query?.full || '') === '1';

  const queryCatalog = (sql) => Promise.all([
    includeFull
      ? sql`SELECT tool_id, name, tagline, short_description, full_description, meta_title, meta_description, extra_json, updated_at FROM tool_overrides ORDER BY updated_at DESC`
      : sql`SELECT tool_id, name, tagline, short_description, '' AS full_description, meta_title, meta_description, (extra_json - 'screenshot' - 'faqs' - 'keyFeatures') AS extra_json, updated_at FROM tool_overrides ORDER BY updated_at DESC`,
    sql`SELECT category_id, name, description, meta_title, meta_description, extra_json FROM category_overrides`,
    sql`SELECT tool_id, published, verified, sponsored, featured FROM tool_flags`,
    includeFull
      ? sql`SELECT blog_id, slug, title, excerpt, category, author, published, featured, meta_title, meta_description, extra_json, updated_at FROM blog_posts ORDER BY updated_at DESC`
      : sql`SELECT blog_id, slug, title, excerpt, category, author, published, featured, meta_title, meta_description, (extra_json - 'content' - 'points' - 'faqs' - 'logos' - 'authorAvatar') AS extra_json, updated_at FROM blog_posts WHERE published = TRUE ORDER BY updated_at DESC`,
    sql`SELECT author_id, name, bio, avatar, updated_at FROM authors ORDER BY updated_at DESC`,
    sql`SELECT category_id, name FROM blog_categories WHERE active = TRUE ORDER BY created_at ASC`,
    sql`SELECT plan_id, name, price, period, description, badge, cta, features, popular, active FROM pricing_plans`
  ]);

  try {
    const sql = getSql();
    let rows;
    try {
      rows = await queryCatalog(sql);
    } catch {
      await ensureSchema(sql);
      rows = await queryCatalog(sql);
    }
    const [rawToolOverrides, categoryOverrides, toolFlags, blogPosts, authors, blogCategories, pricingPlans] = rows;

    const sanitizeAlt = (value) => (
      typeof value === 'string'
        ? value.replace(/\s+(?:website\s+preview|preview|logo)$/i, '').trim()
        : value
    );

    const LOCAL_LOGO_BY_DOMAIN = {
      'chatgpt.com': '/assets/logos/chatgpt.webp',
      'claude.ai': '/assets/logos/claude.webp',
      'cursor.com': '/assets/logos/cursor.webp',
      'grok.com': '/assets/logos/grok.webp',
      'vyond.com': '/assets/logos/vyond.webp',
      'invideo.io': '/assets/logos/invideo.webp',
      'opus.pro': '/assets/logos/opus.webp',
      'capcut.com': '/assets/logos/capcut.webp',
      'descript.com': '/assets/logos/descript.webp',
      'synthesia.io': '/assets/logos/synthesia.webp',
      'heygen.com': '/assets/logos/heygen.webp',
      'lumalabs.ai': '/assets/logos/lumalabs.webp',
      'klingai.com': '/assets/logos/klingai.webp',
      'runwayml.com': '/assets/logos/runwayml.webp'
    };

    const resolveLocalLogo = (logoUrl) => {
      if (typeof logoUrl !== 'string') return logoUrl;
      const match = /^https:\/\/www\.google\.com\/s2\/favicons\?domain=([^&]+)/i.exec(logoUrl);
      if (match && LOCAL_LOGO_BY_DOMAIN[match[1].toLowerCase()]) {
        return LOCAL_LOGO_BY_DOMAIN[match[1].toLowerCase()];
      }
      return logoUrl;
    };

    const REMOVED_BASE64_PREFIX = 'data:image/webp;base64,UklGRgIZAABX';

    const toolOverrides = rawToolOverrides.map((row) => {
      if (!row?.extra_json) return includeFull ? row : { ...row, full_description: '' };
      const extra = { ...row.extra_json };
      if (typeof extra.logo === 'string' && extra.logo.startsWith(REMOVED_BASE64_PREFIX)) {
        delete extra.logo;
        delete extra.logoMeta;
      } else if (extra.logo) {
        extra.logo = resolveLocalLogo(extra.logo);
      }
      if (extra.logoMeta?.alt) extra.logoMeta = { ...extra.logoMeta, alt: sanitizeAlt(extra.logoMeta.alt) };
      if (extra.screenshotMeta?.alt) extra.screenshotMeta = { ...extra.screenshotMeta, alt: sanitizeAlt(extra.screenshotMeta.alt) };
      if (!includeFull) {
        delete extra.screenshot;
        delete extra.faqs;
        delete extra.keyFeatures;
      }
      return {
        ...row,
        full_description: includeFull ? row.full_description : '',
        extra_json: extra
      };
    });

    const liteBlogPosts = includeFull
      ? blogPosts
      : blogPosts
          .filter((b) => b?.published !== false && !b?.extra_json?.deleted)
          .map((b) => {
            if (!b?.extra_json || typeof b.extra_json !== 'object') return b;
            const { content, points, faqs, logos, authorAvatar, image, ...restExtra } = b.extra_json;
            if (!restExtra.coverImage && image) restExtra.coverImage = image;
            return { ...b, extra_json: restExtra };
          });

    return sendJson(res, 200, { toolOverrides, categoryOverrides, toolFlags, blogPosts: liteBlogPosts, authors, blogCategories, pricingPlans });
  } catch {
    return sendJson(res, 200, { toolOverrides: [], categoryOverrides: [], toolFlags: [], blogPosts: [], authors: [], blogCategories: [], pricingPlans: [] });
  }
}
