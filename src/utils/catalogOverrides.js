import { useEffect, useMemo, useState } from 'react';
import { tools as baseTools, categories as baseCategories } from '../data/mockData';

let cachedPromise = null;
let cachedData = null;

export async function loadCatalogOverrides() {
  if (cachedData) return cachedData;
  if (!cachedPromise) {
    cachedPromise = fetch('/api/catalog-overrides', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { toolOverrides: [], categoryOverrides: [], toolFlags: [] }))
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
        cachedData = { toolMap, categoryMap, flagMap };
        return cachedData;
      })
      .catch(() => {
        cachedData = { toolMap: {}, categoryMap: {}, flagMap: {} };
        return cachedData;
      });
  }
  return cachedPromise;
}

export function clearCatalogOverridesCache() {
  cachedData = null;
  cachedPromise = null;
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

  return {
    ...tool,
    ...ex,
    name: o?.name || tool.name,
    tagline: o?.tagline || tool.tagline,
    shortDescription: o?.short_description || tool.shortDescription,
    fullDescription: o?.full_description || tool.fullDescription,
    metaTitle: o?.meta_title || '',
    metaDescription: o?.meta_description || '',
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
        name: o.name || o.tool_id,
        tagline: o.tagline || '',
        shortDescription: o.short_description || '',
        fullDescription: o.full_description || '',
        metaTitle: o.meta_title || '',
        metaDescription: o.meta_description || '',
        pricingType,
        freeTrial: ['Free', 'Freemium', 'Free Trial'].includes(pricingType),
        published: f ? Boolean(f.published) : true,
        verified: f ? Boolean(f.verified) : false,
        sponsored: f ? Boolean(f.sponsored) : false,
        featured: f ? Boolean(f.featured) : false
      };
    });

  return [...mergedBase, ...customEntries];
}

export function useCatalogData() {
  const [overrides, setOverrides] = useState(() => cachedData || { toolMap: {}, categoryMap: {}, flagMap: {} });

  useEffect(() => {
    let cancelled = false;
    loadCatalogOverrides().then((data) => {
      if (!cancelled) setOverrides(data);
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

  return { tools, categories, overrides };
}
