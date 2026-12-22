const prefetched = new Set();

const loaders = {
  '/categories': () => import('../pages/CategoriesPage'),
  '/compare-ai-tools': () => import('../pages/CompareHubPage'),
  '/ai-tool-alternatives': () => import('../pages/ToolAlternativesPage'),
  '/ai-finder': () => import('../pages/AiFinderPage'),
  '/blog': () => import('../pages/BlogPage'),
  '/free-ai-tools': () => import('../pages/FreeToolsPage'),
  '/trending-ai-tools': () => import('../pages/TrendingPage'),
  '/new-ai-tools': () => import('../pages/NewToolsPage'),
  '/ai-launches': () => import('../pages/LaunchesPage'),
  '/industries': () => import('../pages/IndustriesPage'),
  '/search': () => import('../pages/SearchResultsPage'),
  '/submit': () => import('../pages/SubmitPage'),
  '/login': () => import('../pages/LoginPage')
};

export function prefetchRoute(path) {
  if (!path || prefetched.has(path)) return;
  const loader = loaders[path];
  if (!loader) return;
  prefetched.add(path);
  loader().catch(() => {
    prefetched.delete(path);
  });
}
