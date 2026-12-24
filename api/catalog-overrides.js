import { ensureSchema, getSql } from './_lib/db.js';
import { seedVideoTools } from './_lib/seedVideoTools.js';
import { sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');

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
    const [rawToolOverrides, categoryOverrides, toolFlags, rawBlogPosts, rawAuthors, blogCategories, pricingPlans] = rows;

    const toShortImageUrl = (value, type, id, field) => (
      typeof value === 'string' && value.startsWith('data:image/')
        ? `/api/tool-image?type=${type}&id=${encodeURIComponent(id)}&field=${field}`
        : value
    );

    const sanitizeAlt = (value) => (
      typeof value === 'string'
        ? value.replace(/\s+(?:website\s+preview|preview|logo)$/i, '').trim()
        : value
    );

    const LOCAL_LOGO_BY_DOMAIN = {
      'chatgpt.com': '/assets/logos/chatgpt.png',
      'claude.ai': '/assets/logos/claude.png',
      'cursor.com': '/assets/logos/cursor.png',
      'grok.com': '/assets/logos/grok.png',
      'vyond.com': '/assets/logos/vyond.png',
      'invideo.io': '/assets/logos/invideo.png',
      'opus.pro': '/assets/logos/opus.png',
      'capcut.com': '/assets/logos/capcut.png',
      'descript.com': '/assets/logos/descript.png',
      'synthesia.io': '/assets/logos/synthesia.png',
      'heygen.com': '/assets/logos/heygen.png',
      'lumalabs.ai': '/assets/logos/lumalabs.png',
      'klingai.com': '/assets/logos/klingai.png',
      'runwayml.com': '/assets/logos/runwayml.png'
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
      if (!row?.extra_json) return row;
      const extra = { ...row.extra_json };
      if (typeof extra.logo === 'string' && extra.logo.startsWith(REMOVED_BASE64_PREFIX)) {
        delete extra.logo;
        delete extra.logoMeta;
      } else if (extra.logo) {
        const localized = resolveLocalLogo(extra.logo);
        extra.logo = localized !== extra.logo ? localized : toShortImageUrl(extra.logo, 'tool', row.tool_id, 'logo');
      }
      if (extra.screenshot) extra.screenshot = toShortImageUrl(extra.screenshot, 'tool', row.tool_id, 'screenshot');
      if (extra.logoMeta?.alt) extra.logoMeta = { ...extra.logoMeta, alt: sanitizeAlt(extra.logoMeta.alt) };
      if (extra.screenshotMeta?.alt) extra.screenshotMeta = { ...extra.screenshotMeta, alt: sanitizeAlt(extra.screenshotMeta.alt) };
      return { ...row, extra_json: extra };
    });

    const blogPosts = rawBlogPosts.map((row) => {
      if (!row?.extra_json) return row;
      const extra = { ...row.extra_json };
      if (extra.coverImage) extra.coverImage = toShortImageUrl(extra.coverImage, 'blog', row.blog_id, 'coverImage');
      if (extra.image) extra.image = toShortImageUrl(extra.image, 'blog', row.blog_id, 'image');
      return { ...row, extra_json: extra };
    });

    const authors = rawAuthors.map((row) => (
      row?.avatar
        ? { ...row, avatar: toShortImageUrl(row.avatar, 'author', row.author_id, 'avatar') }
        : row
    ));

    return sendJson(res, 200, { toolOverrides, categoryOverrides, toolFlags, blogPosts, authors, blogCategories, pricingPlans });
  } catch {
    return sendJson(res, 200, { toolOverrides: [], categoryOverrides: [], toolFlags: [], blogPosts: [], authors: [], blogCategories: [], pricingPlans: [] });
  }
}
