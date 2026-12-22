import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = typeof window !== 'undefined' ? window.location.origin : 'https://onlineaitoolsdirectory.com';
const absolute = (path = '/') => `${SITE_URL}${path === '/' ? '/' : path}`;
const homeFaq = [
  ['What is an AI tools directory?', 'An AI tools directory groups software by task, category, pricing and use case so you can discover and compare relevant products in one place.'],
  ['How should I compare AI tools?', 'Compare the features you need, total subscription cost, free-plan limits, privacy terms, support and fit with your existing workflow.'],
  ['Does payment improve organic ranking?', 'No. Sponsored placements are clearly marked and kept separate from organic listings and editorial conclusions.'],
  ['Can I find free AI tools?', 'Yes. Use the pricing filters or Free Tools page to compare products with free or freemium access.'],
  ['Are prices available in USD and GBP?', 'Providers may display prices in US dollars, pounds sterling or local currency. Confirm taxes, exchange rates and regional availability on the official product website.'],
  ['How often are listings updated?', 'Listings are reviewed when product information changes, and recently added tools are displayed separately for easier discovery.']
];

function breadcrumbSchema(pathname, currentName) {
  const parts = pathname.split('/').filter(Boolean);
  if (!parts.length) return null;
  const parentNames = { tool: 'AI Tools', category: 'Categories', categories: 'Categories', industries: 'Industries', blog: 'Blog', compare: 'Compare', alternatives: 'Alternatives' };
  const parentPaths = { tool: '/categories', category: '/categories', categories: '/categories', industries: '/industries', blog: '/blog', compare: '/compare-ai-tools', alternatives: '/ai-tool-alternatives' };
  const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: absolute('/') }];
  const parent = parts[0];
  if (parts.length > 1 && parentNames[parent]) {
    items.push({ '@type': 'ListItem', position: 2, name: parentNames[parent], item: absolute(parentPaths[parent]) });
  }
  items.push({ '@type': 'ListItem', position: items.length + 1, name: currentName, item: absolute(pathname) });
  return { '@type': 'BreadcrumbList', itemListElement: items };
}

function itemList(name, pathname, entries, type, pathPrefix) {
  return {
    '@type': 'CollectionPage',
    name,
    url: absolute(pathname),
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: entries.length,
      itemListElement: entries.map((entry, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: { '@type': type, name: entry.name || `${entry.toolA} vs ${entry.toolB}`, url: absolute(`${pathPrefix}${entry.slug}`) }
      }))
    }
  };
}

export default function StructuredData() {
  const { pathname } = useLocation();

  useEffect(() => {
    let cancelled = false;

    async function updateSchema() {
      const graph = [];
      let currentName = pathname.split('/').filter(Boolean).pop()?.replaceAll('-', ' ') || 'Online AI Tools Directory';

      if (pathname === '/industries' || pathname.startsWith('/industries/')) {
        const { industriesMeta } = await import('../../data/industriesData');
        if (pathname === '/industries') {
          graph.push(itemList('AI Tools by Industry', pathname, industriesMeta, 'CollectionPage', '/industries/'));
          currentName = 'Industries';
        } else {
          const industry = industriesMeta.find(entry => entry.slug === pathname.split('/')[2]);
          if (industry) currentName = industry.name;
        }
      } else if (pathname === '/blog' || pathname.startsWith('/blog/')) {
        const [{ loadCatalogOverrides, getMergedBlogArticles }] = await Promise.all([
          import('../../utils/catalogOverrides')
        ]);
        const data = await loadCatalogOverrides();
        const articles = getMergedBlogArticles(data.blogMap, data.authorMap).filter(
          (a) => a.published !== false && !a.deleted
        );

        if (pathname === '/blog') {
          graph.push(itemList('AI Tool Guides & Reviews', pathname, articles.slice(0, 12), 'BlogPosting', '/blog/'));
          currentName = 'Blog';
        } else {
          const slug = pathname.split('/')[2];
          const article = articles.find((a) => a.slug === slug);
          if (article) {
            currentName = article.title;
            const parsedDate = article.date ? new Date(article.date) : null;
            const isoDate = parsedDate && !Number.isNaN(parsedDate.getTime())
              ? parsedDate.toISOString()
              : undefined;
            const rawImg = article.image || '';
            const schemaImage = /^https?:\/\//i.test(rawImg)
              ? rawImg
              : rawImg.startsWith('/')
                ? absolute(rawImg)
                : absolute('/assets/brand-icon.jpg');
            const rawAvatar = article.authorAvatar || '';
            const schemaAvatar = /^https?:\/\//i.test(rawAvatar)
              ? rawAvatar
              : rawAvatar.startsWith('/')
                ? absolute(rawAvatar)
                : undefined;
            const wordCount = article.content
              ? String(article.content).trim().split(/\s+/).filter(Boolean).length
              : 0;

            graph.push({
              '@type': 'BlogPosting',
              headline: article.seoTitle || article.title,
              description: article.seoDescription || article.intro || '',
              image: schemaImage,
              ...(isoDate ? { datePublished: isoDate, dateModified: isoDate } : {}),
              author: {
                '@type': 'Person',
                name: article.author || 'Online AI Tools Directory Editorial',
                ...(article.authorBio ? { description: article.authorBio } : {}),
                ...(schemaAvatar ? { image: schemaAvatar } : {}),
              },
              publisher: {
                '@type': 'Organization',
                '@id': `${SITE_URL}/#organization`,
                name: 'Online AI Tools Directory',
                url: absolute('/'),
                logo: { '@type': 'ImageObject', url: absolute('/assets/brand-icon.jpg') },
              },
              mainEntityOfPage: { '@type': 'WebPage', '@id': absolute(pathname) },
              url: absolute(pathname),
              ...(article.category ? { articleSection: article.category } : {}),
              ...(article.seoKeywords ? { keywords: article.seoKeywords } : {}),
              ...(wordCount > 0 ? { wordCount } : {}),
              inLanguage: 'en',
            });

            const validFaqs = Array.isArray(article.faqs)
              ? article.faqs.filter((f) => f?.q && f?.a)
              : [];
            if (validFaqs.length > 0) {
              graph.push({
                '@type': 'FAQPage',
                mainEntity: validFaqs.map((f) => ({
                  '@type': 'Question',
                  name: f.q,
                  acceptedAnswer: { '@type': 'Answer', text: f.a },
                })),
              });
            }
          }
        }
      } else if (
        pathname === '/' ||
        pathname === '/categories' ||
        pathname === '/compare-ai-tools' ||
        pathname.startsWith('/tool/') ||
        pathname.startsWith('/categories/') ||
        pathname.startsWith('/category/')
      ) {
        const { tools, categories, comparisons } = await import('../../data/mockData');
        if (pathname === '/') {
          graph.push(
            { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Online AI Tools Directory', url: absolute('/'), description: 'An independent directory for professionals and businesses discovering and comparing AI software.' },
            { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'Online AI Tools Directory', url: absolute('/'), publisher: { '@id': `${SITE_URL}/#organization` }, inLanguage: 'en' },
            {
              '@type': 'ItemList',
              name: 'Featured AI tools',
              numberOfItems: tools.filter(tool => tool.featured).slice(0, 6).length,
              itemListElement: tools.filter(tool => tool.featured).slice(0, 6).map((tool, index) => ({
                '@type': 'ListItem', position: index + 1,
                item: { '@type': 'SoftwareApplication', name: tool.name, url: absolute(`/tool/${tool.slug}`), applicationCategory: tool.category }
              }))
            },
            {
              '@type': 'FAQPage',
              mainEntity: homeFaq.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } }))
            }
          );
          currentName = 'Online AI Tools Directory';
        } else if (pathname === '/categories') {
          graph.push(itemList('AI Tool Categories', pathname, categories, 'CollectionPage', '/categories/'));
          currentName = 'AI Tool Categories';
        } else if (pathname === '/compare-ai-tools') {
          graph.push(itemList('AI Tool Comparisons', pathname, comparisons, 'WebPage', '/compare/'));
          currentName = 'AI Tool Comparisons';
        } else if (pathname.startsWith('/tool/')) {
          const slug = pathname.split('/')[2];
          const tool = tools.find(entry => entry.slug === slug);
          if (tool) {
            currentName = tool.name;
            const numericPrice = tool.pricingType === 'Free' ? 0 : Number(tool.startingPrice.match(/[\d.]+/)?.[0] || 0);
            graph.push({
              '@type': 'SoftwareApplication',
              name: tool.name,
              url: absolute(pathname),
              description: tool.tagline,
              image: tool.logo,
              applicationCategory: tool.category,
              operatingSystem: 'Web',
              offers: { '@type': 'Offer', price: numericPrice, priceCurrency: 'USD', url: tool.websiteUrl, availability: 'https://schema.org/OnlineOnly' }
            });
          }
        } else if (pathname.startsWith('/categories/') || pathname.startsWith('/category/')) {
          const category = categories.find(entry => entry.slug === pathname.split('/')[2]);
          if (category) { currentName = category.name; graph.push(itemList(category.name, pathname, tools.filter(tool => tool.categorySlug === category.slug), 'SoftwareApplication', '/tool/')); }
        }
      }

      if (cancelled) return;
      const breadcrumb = breadcrumbSchema(pathname, currentName);
      if (breadcrumb) graph.push(breadcrumb);

      document.querySelectorAll('script[data-ai-directory-schema]').forEach(node => node.remove());
      if (graph.length) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.dataset.aiDirectorySchema = 'true';
        script.text = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
        document.head.appendChild(script);
      }
    }

    updateSchema();
    return () => {
      cancelled = true;
      document.querySelectorAll('script[data-ai-directory-schema]').forEach(node => node.remove());
    };
  }, [pathname]);

  return null;
}
