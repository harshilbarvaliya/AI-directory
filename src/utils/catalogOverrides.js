let cachedPromise = null;
let cachedData = null;

export async function loadCatalogOverrides() {
  if (cachedData) return cachedData;
  if (!cachedPromise) {
    cachedPromise = fetch('/api/catalog-overrides')
      .then((res) => (res.ok ? res.json() : { toolOverrides: [], categoryOverrides: [] }))
      .then((payload) => {
        const toolMap = {};
        for (const item of payload.toolOverrides || []) {
          toolMap[item.tool_id] = item;
        }
        const categoryMap = {};
        for (const item of payload.categoryOverrides || []) {
          categoryMap[item.category_id] = item;
        }
        cachedData = { toolMap, categoryMap };
        return cachedData;
      })
      .catch(() => {
        cachedData = { toolMap: {}, categoryMap: {} };
        return cachedData;
      });
  }
  return cachedPromise;
}

export function clearCatalogOverridesCache() {
  cachedData = null;
  cachedPromise = null;
}

export function mergeToolOverride(tool, toolMap) {
  if (!tool) return tool;
  const o = toolMap?.[tool.id];
  if (!o) return tool;
  const ex = o.extra_json && typeof o.extra_json === 'object' ? o.extra_json : {};
  return {
    ...tool,
    ...ex,
    name: o.name || tool.name,
    tagline: o.tagline || tool.tagline,
    shortDescription: o.short_description || tool.shortDescription,
    fullDescription: o.full_description || tool.fullDescription,
    metaTitle: o.meta_title || '',
    metaDescription: o.meta_description || ''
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
