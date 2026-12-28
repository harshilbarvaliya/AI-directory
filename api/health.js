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

let cachedIndexHtml = null;
let cachedIndexAt = 0;

async function getShellHtml(host) {
  const now = Date.now();
  if (cachedIndexHtml && now - cachedIndexAt < 60000) {
    return cachedIndexHtml;
  }
  const origin = host ? `https://${host}` : SITE;
  const resp = await fetch(`${origin}/index.html`, { headers: { 'User-Agent': 'SSR-Shell-Fetcher' } });
  if (!resp.ok) {
    throw new Error(`Failed to fetch shell HTML: ${resp.status}`);
  }
  cachedIndexHtml = await resp.text();
  cachedIndexAt = now;
  return cachedIndexHtml;
}

function mdToBasicHtml(md = '') {
  return String(md || '')
    .split(/\n{2,}/)
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('### ')) return `<h3>${escXml(trimmed.slice(4))}</h3>`;
      if (trimmed.startsWith('## ')) return `<h2>${escXml(trimmed.slice(3))}</h2>`;
      return `<p>${escXml(trimmed.replace(/[*_`#]/g, ''))}</p>`;
    })
    .filter(Boolean)
    .join('\n');
}

async function handleToolSsr(req, res, slug) {
  const sql = getSql();
  const [ovRows, flagRows] = await Promise.all([
    sql`
      SELECT tool_id, name, tagline, short_description, full_description, meta_title, meta_description, extra_json
      FROM tool_overrides
      WHERE tool_id = ${slug} OR extra_json->>'slug' = ${slug}
      LIMIT 1
    `,
    sql`
      SELECT tool_id, published
      FROM tool_flags
      WHERE tool_id = ${slug}
      LIMIT 1
    `
  ]).catch(() => [[], []]);

  const ov = ovRows[0] || null;
  const base = baseTools.find((t) => t.slug === slug || t.id === slug) || null;
  const flag = flagRows[0] || null;
  const published = flag ? Boolean(flag.published) : true;

  if ((!ov && !base) || !published) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end('<!doctype html><html><head><title>Tool Not Found | Online AI Tools Directory</title><meta name="robots" content="noindex" /></head><body><h1>404 - Tool Not Found</h1></body></html>');
  }

  const ex = ov?.extra_json && typeof ov.extra_json === 'object' ? ov.extra_json : {};
  const name = ov?.name || base?.name || slug;
  const tagline = ov?.tagline || base?.tagline || '';
  const shortDesc = ov?.short_description || base?.shortDescription || tagline;
  const fullDesc = ov?.full_description || base?.fullDescription || '';
  const category = ex.category || base?.category || 'AI Tools';
  const pricing = ex.pricing || base?.pricingType || 'Freemium';
  const startingPrice = ex.startingPrice || base?.startingPrice || '';
  const websiteUrl = ex.websiteUrl || base?.websiteUrl || '';
  const canonicalUrl = `${SITE}/tool/${encodeURIComponent(ex.slug || base?.slug || slug)}`;
  const metaTitle = ov?.meta_title || `${name}: Features, Pricing and Alternatives | Online AI Tools Directory`;
  const metaDesc = ov?.meta_description || shortDesc || `${name} overview, pricing, features, and alternatives.`;
  const metaKeywords = ex.metaKeywords || '';

  let html = await getShellHtml(req.headers.host);
  html = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escXml(metaTitle)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${escXml(metaDesc)}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${escXml(metaTitle)}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${escXml(metaDesc)}" />`)
    .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${escXml(canonicalUrl)}" />`);

  if (metaKeywords) {
    html = html.replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i, `<meta name="keywords" content="${escXml(metaKeywords)}" />`);
  }

  const ssrPayload = ov ? {
    tool_id: ov.tool_id,
    name: ov.name,
    tagline: ov.tagline,
    short_description: ov.short_description,
    full_description: ov.full_description,
    meta_title: ov.meta_title,
    meta_description: ov.meta_description,
    extra_json: ex,
    published
  } : null;
  const safeSsrJson = ssrPayload
    ? JSON.stringify(ssrPayload).replace(/</g, '\\u003c')
    : 'null';

  html = html.replace(
    '</head>',
    `<link rel="canonical" href="${escXml(canonicalUrl)}" />\n<script>window.__SSR_TOOL__=${safeSsrJson};</script>\n</head>`
  );

  const ssrBody = `<main style="max-width:920px;margin:2rem auto;padding:0 1.25rem;font-family:Inter,sans-serif">
  <p>${escXml(category)} · ${escXml(pricing)}${startingPrice ? ` · ${escXml(startingPrice)}` : ''}</p>
  <h1>${escXml(name)}</h1>
  <p>${escXml(tagline)}</p>
  <p>${escXml(shortDesc)}</p>
  ${websiteUrl ? `<p><a href="${escXml(websiteUrl)}" rel="noopener noreferrer">${escXml(websiteUrl)}</a></p>` : ''}
  <article>${mdToBasicHtml(fullDesc)}</article>
</main>`;

  html = html.replace('<div id="root"></div>', `<div id="root">${ssrBody}</div>`);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  return res.end(html);
}

async function handleBlogSsr(req, res, slug) {
  const sql = getSql();
  const [blogRows, authorRows] = await Promise.all([
    sql`
      SELECT blog_id, slug, title, excerpt, category, author, published, featured, meta_title, meta_description, extra_json, updated_at
      FROM blog_posts
      WHERE slug = ${slug} OR blog_id = ${slug}
      LIMIT 1
    `,
    sql`SELECT author_id, name, bio, avatar, updated_at FROM authors ORDER BY updated_at DESC`
  ]).catch(() => [[], []]);

  const post = blogRows[0] || null;
  if (!post || post.published === false || post?.extra_json?.deleted) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end('<!doctype html><html><head><title>Article Not Found | Online AI Tools Directory</title><meta name="robots" content="noindex" /></head><body><h1>404 - Article Not Found</h1></body></html>');
  }

  const ex = post.extra_json && typeof post.extra_json === 'object' ? post.extra_json : {};
  const canonicalUrl = `${SITE}/blog/${encodeURIComponent(post.slug || slug)}`;
  const metaTitle = ex.seoTitle || post.meta_title || `${post.title} | Online AI Tools Directory`;
  const metaDesc = ex.seoDescription || post.meta_description || post.excerpt || '';
  const metaKeywords = ex.seoKeywords || '';

  let html = await getShellHtml(req.headers.host);
  html = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escXml(metaTitle)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${escXml(metaDesc)}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${escXml(metaTitle)}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${escXml(metaDesc)}" />`)
    .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${escXml(canonicalUrl)}" />`);

  if (metaKeywords) {
    html = html.replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i, `<meta name="keywords" content="${escXml(metaKeywords)}" />`);
  }

  const safeBlogJson = JSON.stringify({ blogPosts: [post], authors: authorRows }).replace(/</g, '\\u003c');
  html = html.replace(
    '</head>',
    `<link rel="canonical" href="${escXml(canonicalUrl)}" />\n<script>window.__SSR_BLOG__=${safeBlogJson};</script>\n</head>`
  );

  const ssrBody = `<main style="max-width:920px;margin:2rem auto;padding:0 1.25rem;font-family:Inter,sans-serif">
  <p>${escXml(post.category || 'Guide')}</p>
  <h1>${escXml(post.title || '')}</h1>
  <p>${escXml(post.excerpt || '')}</p>
  <article>${mdToBasicHtml(ex.content || '')}</article>
</main>`;

  html = html.replace('<div id="root"></div>', `<div id="root">${ssrBody}</div>`);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  return res.end(html);
}

export default async function handler(req, res) {
  const ssrTool = String(req.query?.ssr_tool || '').trim();
  const ssrBlog = String(req.query?.ssr_blog || '').trim();
  const sitemapType = String(req.query?.sitemap || '').trim().toLowerCase();

  try {
    if (ssrTool) {
      return await handleToolSsr(req, res, ssrTool);
    }
    if (ssrBlog) {
      return await handleBlogSsr(req, res, ssrBlog);
    }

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
