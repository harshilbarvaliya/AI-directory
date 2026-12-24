import { ensureSchema, getSql } from './_lib/db.js';
import { sendJson } from './_lib/http.js';
import { tools as baseTools, categories as baseCategories, comparisons } from '../src/data/mockData.js';
import { blogArticles as baseBlogs } from '../src/data/blogData.js';
import { industriesMeta } from '../src/data/industriesData.js';

const SITE = 'https://onlineaitoolsdirectory.com';

function escXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toAbsUrl(raw = '') {
  const val = String(raw || '').trim();
  if (!val || val.startsWith('data:')) return '';
  if (/^https?:\/\//i.test(val)) return val;
  if (val.startsWith('/')) return `${SITE}${val}`;
  return '';
}

function sendXml(res, xml) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.end(xml);
}

async function getMergedSitemapData(sql) {
  const [toolOverrides, categoryOverrides, toolFlags, blogPosts] = await Promise.all([
    sql`SELECT tool_id, name, extra_json, updated_at FROM tool_overrides`,
    sql`SELECT category_id, extra_json, updated_at FROM category_overrides`,
    sql`SELECT tool_id, published FROM tool_flags`,
    sql`SELECT blog_id, slug, title, published, extra_json, updated_at FROM blog_posts`
  ]).catch(() => [[], [], [], []]);

  const flagMap = new Map(toolFlags.map(f => [f.tool_id, Boolean(f.published)]));
  const overrideMap = new Map(toolOverrides.map(o => [o.tool_id, o]));
  const catMap = new Map(categoryOverrides.map(c => [c.category_id, c]));
  const blogMap = new Map(blogPosts.map(b => [b.blog_id, b]));

  const baseIds = new Set(baseTools.map(t => t.id));
  const mergedTools = [
    ...baseTools.map(t => {
      const ov = overrideMap.get(t.id);
      const ex = ov?.extra_json && typeof ov.extra_json === 'object' ? ov.extra_json : {};
      const published = flagMap.has(t.id) ? flagMap.get(t.id) : true;
      return {
        id: t.id,
        slug: ex.slug || t.slug,
        name: ov?.name || t.name,
        logo: ex.logo || t.logo,
        screenshot: ex.screenshot || t.screenshot,
        published,
        lastmod: ov?.updated_at ? new Date(ov.updated_at).toISOString().slice(0, 10) : null
      };
    }),
    ...toolOverrides
      .filter(ov => ov?.tool_id && !baseIds.has(ov.tool_id))
      .map(ov => {
        const ex = ov.extra_json && typeof ov.extra_json === 'object' ? ov.extra_json : {};
        const published = flagMap.has(ov.tool_id) ? flagMap.get(ov.tool_id) : true;
        return {
          id: ov.tool_id,
          slug: ex.slug || ov.tool_id,
          name: ov.name || ov.tool_id,
          logo: ex.logo || '',
          screenshot: ex.screenshot || '',
          published,
          lastmod: ov.updated_at ? new Date(ov.updated_at).toISOString().slice(0, 10) : null
        };
      })
  ].filter(t => t.published && t.slug);

  const mergedCategories = baseCategories
    .map(c => {
      const ov = catMap.get(c.id);
      const ex = ov?.extra_json && typeof ov.extra_json === 'object' ? ov.extra_json : {};
      return {
        slug: ex.slug || c.slug,
        status: ex.status || c.status || 'ACTIVE',
        lastmod: ov?.updated_at ? new Date(ov.updated_at).toISOString().slice(0, 10) : null
      };
    })
    .filter(c => c.status !== 'HIDDEN' && c.slug);

  const baseBlogSlugs = new Set(baseBlogs.map(b => b.slug));
  const mergedBlogs = [
    ...blogPosts
      .filter(rec => rec?.blog_id && !baseBlogSlugs.has(rec.blog_id))
      .map(rec => {
        const ex = rec.extra_json && typeof rec.extra_json === 'object' ? rec.extra_json : {};
        return {
          slug: rec.slug || ex.slug || rec.blog_id,
          title: rec.title || '',
          image: ex.image || '',
          published: Boolean(rec.published) && !ex.deleted,
          lastmod: rec.updated_at ? new Date(rec.updated_at).toISOString().slice(0, 10) : null
        };
      }),
    ...baseBlogs.map(b => {
      const rec = blogMap.get(b.slug);
      const ex = rec?.extra_json && typeof rec.extra_json === 'object' ? rec.extra_json : {};
      return {
        slug: rec?.slug || b.slug,
        title: rec?.title || b.title,
        image: ex.image || b.image || '',
        published: rec ? (Boolean(rec.published) && !ex.deleted) : true,
        lastmod: rec?.updated_at ? new Date(rec.updated_at).toISOString().slice(0, 10) : null
      };
    })
  ].filter(b => b.published && b.slug);

  return { mergedTools, mergedCategories, mergedBlogs };
}

export default async function handler(req, res) {
  const sitemapType = String(req.query?.sitemap || '').trim().toLowerCase();

  try {
    if (!sitemapType) {
      const sql = getSql();
      await ensureSchema(sql);
      await sql`SELECT 1`;
      return sendJson(res, 200, { ok: true, database: 'neon-postgresql' });
    }

    if (sitemapType === 'index') {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${SITE}/page-sitemap.xml</loc></sitemap>
  <sitemap><loc>${SITE}/category-sitemap.xml</loc></sitemap>
  <sitemap><loc>${SITE}/industry-sitemap.xml</loc></sitemap>
  <sitemap><loc>${SITE}/compare-sitemap.xml</loc></sitemap>
  <sitemap><loc>${SITE}/tool-sitemap.xml</loc></sitemap>
  <sitemap><loc>${SITE}/blog-sitemap.xml</loc></sitemap>
  <sitemap><loc>${SITE}/image-sitemap.xml</loc></sitemap>
</sitemapindex>`;
      return sendXml(res, xml);
    }

    if (sitemapType === 'page') {
      const staticPages = [
        '/',
        '/categories',
        '/industries',
        '/compare-ai-tools',
        '/ai-tool-alternatives',
        '/ai-finder',
        '/free-ai-tools',
        '/freemium-ai-tools',
        '/paid-ai-tools',
        '/free-trial-ai-tools',
        '/trending-ai-tools',
        '/new-ai-tools',
        '/ai-launches',
        '/blog',
        '/submit',
        '/pricing',
        '/promote',
        '/verified',
        '/claim',
        '/advertise',
        '/ranking-methodology',
        '/review-methodology',
        '/sponsored-policy',
        '/about',
        '/contact',
        '/terms',
        '/privacy',
        '/refund-policy',
        '/cookies',
        '/community-guidelines'
      ];
      const urls = staticPages
        .map(path => `  <url><loc>${escXml(`${SITE}${path}`)}</loc></url>`)
        .join('\n');
      return sendXml(res, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
    }

    if (sitemapType === 'compare') {
      const urls = comparisons
        .filter(c => c?.slug)
        .map(c => `  <url><loc>${escXml(`${SITE}/compare/${c.slug}`)}</loc></url>`)
        .join('\n');
      return sendXml(res, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
    }

    if (sitemapType === 'industry' || sitemapType === 'industries') {
      const urls = industriesMeta
        .filter(ind => ind?.slug)
        .map(ind => `  <url><loc>${escXml(`${SITE}/industries/${ind.slug}`)}</loc></url>`)
        .join('\n');
      return sendXml(res, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
    }

    const sql = getSql();
    const { mergedTools, mergedCategories, mergedBlogs } = await getMergedSitemapData(sql);

    if (sitemapType === 'category') {
      const urls = mergedCategories
        .map(c => `  <url><loc>${escXml(`${SITE}/categories/${c.slug}`)}</loc>${c.lastmod ? `<lastmod>${c.lastmod}</lastmod>` : ''}</url>`)
        .join('\n');
      return sendXml(res, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
    }

    if (sitemapType === 'tool') {
      const urls = mergedTools
        .map(t => `  <url><loc>${escXml(`${SITE}/tool/${t.slug}`)}</loc>${t.lastmod ? `<lastmod>${t.lastmod}</lastmod>` : ''}</url>`)
        .join('\n');
      return sendXml(res, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
    }

    if (sitemapType === 'blog') {
      const urls = mergedBlogs
        .map(b => `  <url><loc>${escXml(`${SITE}/blog/${b.slug}`)}</loc>${b.lastmod ? `<lastmod>${b.lastmod}</lastmod>` : ''}</url>`)
        .join('\n');
      return sendXml(res, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
    }

    if (sitemapType === 'image') {
      const toolImageUrls = mergedTools.map(t => {
        const imgs = [toAbsUrl(t.logo), toAbsUrl(t.screenshot)].filter(Boolean);
        if (!imgs.length) return '';
        const imgTags = imgs.map(u => `<image:image><image:loc>${escXml(u)}</image:loc><image:title>${escXml(t.name)}</image:title></image:image>`).join('');
        return `  <url><loc>${escXml(`${SITE}/tool/${t.slug}`)}</loc>${imgTags}</url>`;
      });
      const blogImageUrls = mergedBlogs.map(b => {
        const img = toAbsUrl(b.image);
        if (!img) return '';
        return `  <url><loc>${escXml(`${SITE}/blog/${b.slug}`)}</loc><image:image><image:loc>${escXml(img)}</image:loc><image:title>${escXml(b.title)}</image:title></image:image></url>`;
      });
      const body = [...toolImageUrls, ...blogImageUrls].filter(Boolean).join('\n');
      return sendXml(
        res,
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>`
      );
    }

    return sendJson(res, 404, { error: 'Unknown sitemap type.' });
  } catch (error) {
    return sendJson(res, 500, { ok: false, error: error.message });
  }
}
