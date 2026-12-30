import { useEffect, useMemo, useState } from 'react';
import { tools as baseTools, categories as baseCategories, founderPricingPlans as basePricingPlans } from '../data/mockData';
import { blogArticles as baseBlogArticles, blogCategories as baseBlogCategories } from '../data/blogData';

let cachedPromise = null;
let cachedData = null;
let cachedBlogPromise = null;
let cachedBlogData = null;

export async function loadBlogIndex() {
  if (cachedData) return cachedData;
  if (cachedBlogData) return cachedBlogData;
  if (!cachedBlogPromise) {
    cachedBlogPromise = fetch('/api/catalog-overrides?blogs=1')
      .then((res) => (res.ok ? res.json() : { blogPosts: [], authors: [], blogCategories: [] }))
      .then((payload) => {
        const blogMap = {};
        for (const item of payload.blogPosts || []) {
          blogMap[item.blog_id] = item;
        }
        const authorMap = {};
        for (const item of payload.authors || []) {
          authorMap[item.author_id] = item;
        }
        const blogCategories = Array.isArray(payload.blogCategories) ? payload.blogCategories : [];
        cachedBlogData = { blogMap, authorMap, blogCategories };
        return cachedBlogData;
      })
      .catch(() => {
        cachedBlogPromise = null;
        return { blogMap: {}, authorMap: {}, blogCategories: [] };
      });
  }
  return cachedBlogPromise;
}

export async function loadCatalogOverrides() {
  if (cachedData) return cachedData;
  if (!cachedPromise) {
    cachedPromise = fetch('/api/catalog-overrides')
      .then((res) => (res.ok ? res.json() : { toolOverrides: [], categoryOverrides: [], toolFlags: [], blogPosts: [] }))
      .then((payload) => {
        const toolMap = {};
        for (const item of payload.toolOverrides || []) {
          toolMap[item.tool_id] = item;
        }
        const categoryMap = {};
        for (const item of payload.categoryOverrides || []) {
          categoryMap[item.category_id] = item;
        }
        const flagMap = {};
        for (const item of payload.toolFlags || []) {
          flagMap[item.tool_id] = item;
        }
        const blogMap = {};
        for (const item of payload.blogPosts || []) {
          blogMap[item.blog_id] = item;
        }
        const authorMap = {};
        for (const item of payload.authors || []) {
          authorMap[item.author_id] = item;
        }
        const blogCategories = Array.isArray(payload.blogCategories) ? payload.blogCategories : null;
        const pricingPlanMap = {};
        for (const item of payload.pricingPlans || []) {
          pricingPlanMap[item.plan_id] = item;
        }
        cachedData = { toolMap, categoryMap, flagMap, blogMap, authorMap, blogCategories, pricingPlanMap };
        return cachedData;
      })
      .catch(() => {
        cachedData = { toolMap: {}, categoryMap: {}, flagMap: {}, blogMap: {}, authorMap: {}, blogCategories: null, pricingPlanMap: {} };
        return cachedData;
      });
  }
  return cachedPromise;
}

const LOCAL_SCREENSHOT_BY_SLUG = {
  'adobe-express': '/assets/tools/adobe-express.webp',
  'adobe-firefly': '/assets/tools/adobe-firefly.webp',
  ahrefs: '/assets/tools/ahrefs.webp',
  canva: '/assets/tools/canva.webp',
  chatgpt: '/assets/tools/chatgpt.webp',
  claude: '/assets/tools/claude.webp',
  'clickup-brain': '/assets/tools/clickup-brain.webp',
  consensus: '/assets/tools/consensus.webp',
  copyleaks: '/assets/tools/copyleaks.webp',
  cursor: '/assets/tools/cursor.webp',
  elicit: '/assets/tools/elicit.webp',
  gamma: '/assets/tools/gamma.webp',
  'github-copilot': '/assets/tools/github-copilot.webp',
  'google-gemini': '/assets/tools/google-gemini.webp',
  gptzero: '/assets/tools/gptzero.webp',
  'humanizechecker-si': '/assets/tools/humanizechecker-si.webp',
  'hypotenuse-ai': '/assets/tools/hypotenuse-ai.webp',
  instantly: '/assets/tools/instantly.webp',
  jasper: '/assets/tools/jasper.webp',
  khanmigo: '/assets/tools/khanmigo.webp',
  later: '/assets/tools/later.webp',
  lavender: '/assets/tools/lavender.webp',
  make: '/assets/tools/make.webp',
  midjourney: '/assets/tools/midjourney.webp',
  'notion-ai': '/assets/tools/notion-ai.webp',
  'presentations-ai': '/assets/tools/presentations-ai.webp',
  quillbot: '/assets/tools/quillbot.webp',
  quizlet: '/assets/tools/quizlet.webp',
  semrush: '/assets/tools/semrush.webp',
  'shopify-magic': '/assets/tools/shopify-magic.webp',
  'sprout-social': '/assets/tools/sprout-social.webp',
  suno: '/assets/tools/suno.webp',
  tableau: '/assets/tools/tableau.webp',
  thoughtspot: '/assets/tools/thoughtspot.webp',
  udio: '/assets/tools/udio.webp',
  'wix-ai': '/assets/tools/wix-ai.webp',
  writesonic: '/assets/tools/writesonic.webp',
  zapier: '/assets/tools/zapier.webp'
};

function resolveToolScreenshot(rawScreenshot, websiteUrl, slug = '') {
  const cleaned = typeof rawScreenshot === 'string' ? rawScreenshot.trim() : '';
  if (cleaned && !/\.svg(\?.*)?$/i.test(cleaned)) return cleaned;
  const key = String(slug || '').trim().toLowerCase();
  if (key && LOCAL_SCREENSHOT_BY_SLUG[key]) {
    return LOCAL_SCREENSHOT_BY_SLUG[key];
  }
  const site = typeof websiteUrl === 'string' ? websiteUrl.trim() : '';
  if (site && /^https?:\/\//i.test(site)) {
    return `https://s0.wp.com/mshots/v1/${encodeURIComponent(site)}?w=400`;
  }
  return '';
}

export function getCachedCatalogOverrides() {
  return cachedData;
}

export function clearCatalogOverridesCache() {
  cachedData = null;
  cachedPromise = null;
  cachedBlogData = null;
  cachedBlogPromise = null;
}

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

function resolveLocalLogoUrl(rawLogo) {
  if (typeof rawLogo !== 'string') return rawLogo;
  const match = /^https:\/\/www\.google\.com\/s2\/favicons\?domain=([^&]+)/i.exec(rawLogo);
  if (match && LOCAL_LOGO_BY_DOMAIN[match[1].toLowerCase()]) {
    return LOCAL_LOGO_BY_DOMAIN[match[1].toLowerCase()];
  }
  return rawLogo;
}

function sanitizeImageAlt(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+(?:website\s+preview|preview|logo)$/i, '').trim();
}

export function mergeToolOverride(tool, toolMap, flagMap) {
  if (!tool) return tool;
  const o = toolMap?.[tool.id];
  const f = flagMap?.[tool.id];
  const ex = o?.extra_json && typeof o.extra_json === 'object' ? o.extra_json : {};
  const pricingType = ex.pricing || tool.pricingType;
  const freeTrial = ex.pricing
    ? ['Free', 'Freemium', 'Free Trial'].includes(ex.pricing)
    : tool.freeTrial;

  const resolvedWebsiteUrl = ex.websiteUrl || tool.websiteUrl;
  const isRemovedBase64Logo = typeof ex.logo === 'string' && ex.logo.startsWith('data:image/webp;base64,UklGRgIZAABX');
  const sanitizedLogoMeta = isRemovedBase64Logo
    ? tool.logoMeta
    : (ex.logoMeta ? { ...ex.logoMeta, alt: sanitizeImageAlt(ex.logoMeta.alt) } : tool.logoMeta);
  const sanitizedScreenshotMeta = ex.screenshotMeta
    ? { ...ex.screenshotMeta, alt: sanitizeImageAlt(ex.screenshotMeta.alt) }
    : tool.screenshotMeta;

  return {
    ...tool,
    ...ex,
    logo: resolveLocalLogoUrl(isRemovedBase64Logo ? tool.logo : (ex.logo || tool.logo)),
    logoMeta: sanitizedLogoMeta,
    screenshotMeta: sanitizedScreenshotMeta,
    screenshot: resolveToolScreenshot(ex.screenshot ?? tool.screenshot, resolvedWebsiteUrl, ex.slug || tool.slug || tool.id),
    name: o?.name || tool.name,
    tagline: o?.tagline || tool.tagline,
    shortDescription: o?.short_description || tool.shortDescription,
    fullDescription: o?.full_description || tool.fullDescription,
    metaTitle: o?.meta_title || '',
    metaDescription: o?.meta_description || '',
    updatedAt: o?.updated_at || o?.updatedAt || '',
    pricingType,
    freeTrial,
    published: f ? Boolean(f.published) : true,
    verified: f ? Boolean(f.verified) : tool.verified,
    sponsored: f ? Boolean(f.sponsored) : tool.sponsored,
    featured: f ? Boolean(f.featured) : tool.featured
  };
}

export function mergeCategoryOverride(category, categoryMap) {
  if (!category) return category;
  const o = categoryMap?.[category.id];
  if (!o) return category;
  const ex = o.extra_json && typeof o.extra_json === 'object' ? o.extra_json : {};
  return {
    ...category,
    ...ex,
    name: o.name || category.name,
    description: o.description || category.description,
    metaTitle: o.meta_title || '',
    metaDescription: o.meta_description || ''
  };
}

export function getMergedToolsList(toolMap, flagMap) {
  const baseIds = new Set(baseTools.map((t) => t.id));
  const mergedBase = baseTools.map((t) => mergeToolOverride(t, toolMap, flagMap));
  const customEntries = Object.values(toolMap || {})
    .filter((o) => o && o.tool_id && !baseIds.has(o.tool_id))
    .map((o) => {
      const ex = o.extra_json && typeof o.extra_json === 'object' ? o.extra_json : {};
      const f = flagMap?.[o.tool_id];
      const pricingType = ex.pricing || 'Freemium';
      return {
        id: o.tool_id,
        slug: ex.slug || o.tool_id,
        category: ex.category || 'Productivity & Research',
        categorySlug: ex.categorySlug || 'productivity-search',
        rating: ex.rating ?? 4.8,
        reviewsCount: ex.reviewsCount ?? 1,
        startingPrice: ex.startingPrice || 'Free',
        trending: false,
        new: true,
        features: ex.features || [],
        tasks: ex.tasks || [],
        bestFor: ex.bestFor || '',
        notIdealFor: ex.notIdealFor || '',
        websiteUrl: ex.websiteUrl || '',
        ...ex,
        screenshot: resolveToolScreenshot(ex.screenshot, ex.websiteUrl, ex.slug || id),
        name: o.name || o.tool_id,
        tagline: o.tagline || '',
        shortDescription: o.short_description || '',
        fullDescription: o.full_description || '',
        metaTitle: o.meta_title || '',
        metaDescription: o.meta_description || '',
        updatedAt: o.updated_at || o.updatedAt || '',
        pricingType,
        freeTrial: ['Free', 'Freemium', 'Free Trial'].includes(pricingType),
        published: f ? Boolean(f.published) : true,
        verified: f ? Boolean(f.verified) : false,
        sponsored: f ? Boolean(f.sponsored) : false,
        featured: f ? Boolean(f.featured) : false
      };
    })
    .sort((a, b) => {
      const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return tb - ta;
    });

  return [...mergedBase, ...customEntries];
}

export function useCatalogData() {
  const [overrides, setOverrides] = useState(() => cachedData || { toolMap: {}, categoryMap: {}, flagMap: {} });
  const [loading, setLoading] = useState(() => !cachedData);

  useEffect(() => {
    let cancelled = false;
    loadCatalogOverrides().then((data) => {
      if (!cancelled) {
        setOverrides(data);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const tools = useMemo(
    () => getMergedToolsList(overrides.toolMap, overrides.flagMap).filter((t) => t.published !== false),
    [overrides]
  );

  const categories = useMemo(
    () => baseCategories
      .map((c) => mergeCategoryOverride(c, overrides.categoryMap))
      .filter((c) => c.status !== 'HIDDEN'),
    [overrides]
  );

  return { tools, categories, overrides, loading };
}

function mapBlogRecord(record, fallback = {}, authorMap = {}) {
  const ex = record?.extra_json && typeof record.extra_json === 'object' ? record.extra_json : {};
  const linkedAuthor = ex.authorId ? authorMap?.[ex.authorId] : null;
  return {
    ...fallback,
    ...ex,
    id: record?.blog_id || fallback.id || fallback.slug,
    slug: record?.slug || ex.slug || fallback.slug,
    title: record?.title || fallback.title || '',
    excerpt: record?.excerpt || fallback.excerpt || '',
    category: record?.category || fallback.category || 'Buying guides',
    author: linkedAuthor?.name || record?.author || fallback.author || 'Online AI Tools Directory Editorial',
    authorBio: linkedAuthor?.bio || ex.authorBio || fallback.authorBio || '',
    authorAvatar: linkedAuthor?.avatar || ex.authorAvatar || '',
    published: record ? Boolean(record.published) : (fallback.published ?? true),
    featured: record ? Boolean(record.featured) : Boolean(fallback.featured),
    updatedAt: record?.updated_at || fallback.updatedAt || '',
    metaTitle: record?.meta_title || fallback.metaTitle || '',
    metaDescription: record?.meta_description || fallback.metaDescription || '',
    points: Array.isArray(ex.points) ? ex.points : (fallback.points || []),
    faqs: Array.isArray(ex.faqs) ? ex.faqs : (fallback.faqs || []),
    logos: Array.isArray(ex.logos) ? ex.logos : (fallback.logos || [])
  };
}

export function getMergedBlogArticles(blogMap, authorMap = {}) {
  const baseIds = new Set(baseBlogArticles.map((b) => b.slug));
  const mergedBase = baseBlogArticles.map((b) => {
    const rec = blogMap?.[b.slug];
    return rec ? mapBlogRecord(rec, { ...b, id: b.slug }, authorMap) : { ...b, id: b.slug, published: true };
  });
  const customPosts = Object.values(blogMap || {})
    .filter((rec) => rec && rec.blog_id && !baseIds.has(rec.blog_id))
    .map((rec) => mapBlogRecord(rec, { accent: 'indigo', icon: 'sparkles', date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), readTime: '5 min read' }, authorMap));

  return [...customPosts, ...mergedBase].sort((a, b) => {
    const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.date ? Date.parse(a.date) || 0 : 0);
    const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.date ? Date.parse(b.date) || 0 : 0);
    return tb - ta;
  });
}

export function useBlogData() {
  const [overrides, setOverrides] = useState(() => cachedData || cachedBlogData || { blogMap: {}, authorMap: {}, blogCategories: null });
  const [loading, setLoading] = useState(() => !(cachedData || cachedBlogData));

  useEffect(() => {
    let cancelled = false;
    loadBlogIndex()
      .then((data) => {
        if (!cancelled) {
          setOverrides(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const articles = useMemo(
    () => getMergedBlogArticles(overrides.blogMap, overrides.authorMap).filter((a) => a.published !== false && !a.deleted),
    [overrides.blogMap, overrides.authorMap]
  );

  const blogCategories = useMemo(() => {
    if (!Array.isArray(overrides.blogCategories)) return ['All guides'];
    const names = overrides.blogCategories.map((c) => c.name).filter(Boolean);
    return ['All guides', ...names];
  }, [overrides.blogCategories]);

  return { articles, blogCategories, blogMap: overrides.blogMap, authorMap: overrides.authorMap, loading };
}

export function getMergedPricingPlans(pricingPlanMap = {}) {
  return basePricingPlans.map((plan) => {
    const ov = pricingPlanMap?.[plan.id];
    if (!ov) return { ...plan, active: true };
    return {
      ...plan,
      name: ov.name || plan.name,
      price: ov.price || plan.price,
      period: ov.period || plan.period,
      description: ov.description || plan.description,
      badge: ov.badge ?? plan.badge,
      cta: ov.cta || plan.cta,
      features: Array.isArray(ov.features) && ov.features.length > 0 ? ov.features : plan.features,
      popular: ov.popular !== undefined ? Boolean(ov.popular) : Boolean(plan.popular),
      active: ov.active !== undefined ? Boolean(ov.active) : true
    };
  });
}

export function usePricingPlans() {
  const [overrides, setOverrides] = useState(() => cachedData || { pricingPlanMap: {} });

  useEffect(() => {
    let cancelled = false;
    loadCatalogOverrides().then((data) => {
      if (!cancelled) setOverrides(data);
    });
    return () => { cancelled = true; };
  }, []);

  return useMemo(
    () => getMergedPricingPlans(overrides.pricingPlanMap).filter((p) => p.active !== false),
    [overrides.pricingPlanMap]
  );
}
