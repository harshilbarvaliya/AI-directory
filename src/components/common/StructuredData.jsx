import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { staticSeo } from './Seo';
import { isAdminHost } from '../../utils/adminHost';

const SITE_URL = typeof window !== 'undefined' ? window.location.origin : 'https://onlineaitoolsdirectory.com';
const absolute = (path = '/') => `${SITE_URL}${path === '/' ? '/' : path}`;
const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const homeFaq = [
  ['What is an AI tools directory?', 'An AI tools directory groups software by task, category, pricing and use case so you can discover and compare relevant products in one place.'],
  ['How should I compare AI tools?', 'Compare the features you need, total subscription cost, free-plan limits, privacy terms, support and fit with your existing workflow.'],
  ['Does payment improve organic ranking?', 'No. Sponsored placements are clearly marked and kept separate from organic listings and editorial conclusions.'],
  ['Can I find free AI tools?', 'Yes. Use the pricing filters or Free Tools page to compare products with free or freemium access.'],
  ['Are prices available in USD and GBP?', 'Providers may display prices in US dollars, pounds sterling or local currency. Confirm taxes, exchange rates and regional availability on the official product website.'],
  ['How often are listings updated?', 'Listings are reviewed when product information changes, and recently added tools are displayed separately for easier discovery.']
];

const ORGANIZATION_NODE = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'Online AI Tools Directory',
  alternateName: 'AI Tools Directory',
  url: absolute('/'),
  logo: {
    '@type': 'ImageObject',
    url: absolute('/assets/brand-icon.png')
  },
  image: absolute('/assets/og-banner.jpg'),
  description: 'An independent directory for professionals and businesses discovering and comparing AI software.',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: 'onlineaitoolsdirectory@gmail.com',
    url: absolute('/contact')
  }
};

const POLICY_TITLES = {
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms & Conditions',
  '/cookies': 'Cookie Policy & Disclaimer',
  '/refund-policy': 'Refund Policy & Billing Disclaimer',
  '/ranking-methodology': 'Ranking Methodology',
  '/review-methodology': 'Editorial Review Policy',
  '/sponsored-policy': 'Advertising & Sponsored Policy',
  '/community-guidelines': 'Community Guidelines'
};

function breadcrumbSchema(pathname, currentName) {
  const parts = pathname.split('/').filter(Boolean);
  if (!parts.length) return null;
  const parentNames = {
    tool: 'AI Tools',
    category: 'Categories',
    categories: 'Categories',
    industries: 'Industries',
    blog: 'Blog',
    compare: 'Compare AI Tools',
    alternatives: 'Alternatives',
    submit: 'Submit AI Tool'
  };
  const parentPaths = {
    tool: '/categories',
    category: '/categories',
    categories: '/categories',
    industries: '/industries',
    blog: '/blog',
    compare: '/compare-ai-tools',
    alternatives: '/ai-tool-alternatives',
    submit: '/submit'
  };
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
    '@type': ['CollectionPage', 'WebPage'],
    '@id': `${absolute(pathname)}#webpage`,
    name,
    url: absolute(pathname),
    isPartOf: { '@id': WEBSITE_ID },
    inLanguage: 'en',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: entries.length,
      itemListElement: entries.map((entry, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': type,
          name: entry.name || entry.title || `${entry.toolA} vs ${entry.toolB}`,
          url: absolute(`${pathPrefix}${entry.slug}`)
        }
      }))
    }
  };
}

export default function StructuredData() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    let cancelled = false;

    async function updateSchema() {
      if (isAdminHost()) {
        document.querySelectorAll('script[data-ai-directory-schema]').forEach(node => node.remove());
        return;
      }
      const graph = [];
      let currentName = pathname.split('/').filter(Boolean).pop()?.replaceAll('-', ' ') || 'Online AI Tools Directory';

      if (pathname === '/industries' || pathname.startsWith('/industries/')) {
        const { industriesMeta } = await import('../../data/industriesData');
        if (pathname === '/industries') {
          graph.push(itemList('AI Tools by Industry', pathname, industriesMeta, 'CollectionPage', '/industries/'));
          currentName = 'Industries';
        } else {
          const industry = industriesMeta.find(entry => entry.slug === pathname.split('/')[2]);
          if (industry) {
            currentName = industry.name;
            graph.push({
              '@type': 'WebPage',
              '@id': `${absolute(pathname)}#webpage`,
              name: industry.name,
              description: industry.description || '',
              url: absolute(pathname),
              isPartOf: { '@id': WEBSITE_ID },
              inLanguage: 'en'
            });
          }
        }
      } else if (pathname === '/blog' || pathname.startsWith('/blog/')) {
        const { loadBlogIndex, getMergedBlogArticles } = await import('../../utils/catalogOverrides');
        const data = await loadBlogIndex();
        const articles = getMergedBlogArticles(data.blogMap, data.authorMap).filter(
          (a) => a.published !== false && !a.deleted
        );

        if (pathname === '/blog') {
          const blogSlice = articles.slice(0, 12);
          graph.push({
            '@type': ['CollectionPage', 'WebPage'],
            '@id': `${absolute(pathname)}#webpage`,
            name: 'AI Tool Guides & Reviews',
            url: absolute(pathname),
            isPartOf: { '@id': WEBSITE_ID },
            inLanguage: 'en'
          });
          graph.push({
            '@type': 'ItemList',
            name: 'AI Tool Guides & Reviews',
            numberOfItems: blogSlice.length,
            itemListElement: blogSlice.map((entry, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              item: { '@type': 'BlogPosting', headline: entry.title, url: absolute(`/blog/${entry.slug}`) }
            }))
          });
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
                : absolute('/assets/brand-icon.png');
            const rawAvatar = article.authorAvatar || '';
            const schemaAvatar = /^https?:\/\//i.test(rawAvatar)
              ? rawAvatar
              : rawAvatar.startsWith('/')
                ? absolute(rawAvatar)
                : undefined;
            const wordCount = article.content
              ? String(article.content).trim().split(/\s+/).filter(Boolean).length
              : 0;
            const imageId = `${absolute(pathname)}#primaryimage`;
            const personNode = {
              '@type': 'Person',
              '@id': `${absolute(pathname)}#author`,
              name: article.author || 'Online AI Tools Directory Editorial',
              ...(article.authorBio ? { description: article.authorBio } : {}),
              ...(schemaAvatar ? { image: schemaAvatar } : {})
            };

            graph.push(ORGANIZATION_NODE);
            graph.push(personNode);
            graph.push({
              '@type': 'ImageObject',
              '@id': imageId,
              url: schemaImage,
              contentUrl: schemaImage,
              caption: article.imageAlt || article.title
            });

            const videoMatch = String(article.content || '').match(/https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|vimeo\.com\/)([\w-]+)/i);
            if (article.videoUrl || videoMatch) {
              const videoUrl = article.videoUrl || videoMatch[0];
              graph.push({
                '@type': 'VideoObject',
                name: article.title,
                description: article.seoDescription || article.intro || article.title,
                thumbnailUrl: schemaImage,
                ...(isoDate ? { uploadDate: isoDate } : {}),
                contentUrl: videoUrl,
                embedUrl: videoUrl
              });
            }

            graph.push({
              '@type': 'WebPage',
              '@id': absolute(pathname),
              name: article.seoTitle || `${article.title} | Online AI Tools Directory`,
              description: article.seoDescription || article.intro || article.excerpt || '',
              url: absolute(pathname),
              isPartOf: { '@id': WEBSITE_ID },
              primaryImageOfPage: { '@id': imageId },
              inLanguage: 'en'
            });

            graph.push({
              '@type': 'BlogPosting',
              headline: article.seoTitle || article.title,
              description: article.seoDescription || article.intro || '',
              image: { '@id': imageId },
              ...(isoDate ? { datePublished: isoDate, dateModified: isoDate } : {}),
              author: { '@id': personNode['@id'] },
              publisher: { '@id': ORG_ID },
              mainEntityOfPage: { '@type': 'WebPage', '@id': absolute(pathname) },
              url: absolute(pathname),
              ...(article.category ? { articleSection: article.category } : {}),
              ...(article.seoKeywords ? { keywords: article.seoKeywords } : {}),
              ...(wordCount > 0 ? { wordCount } : {}),
              inLanguage: 'en'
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
                  acceptedAnswer: { '@type': 'Answer', text: f.a }
                }))
              });
            }
          }
        }
      } else if (pathname === '/about') {
        currentName = 'About Us';
        graph.push(
          ORGANIZATION_NODE,
          {
            '@type': ['AboutPage', 'WebPage'],
            '@id': `${absolute(pathname)}#webpage`,
            name: 'About Online AI Tools Directory',
            url: absolute(pathname),
            description: 'Editorial standards, independence policy, and mission of Online AI Tools Directory.',
            isPartOf: { '@id': WEBSITE_ID },
            mainEntity: { '@id': ORG_ID },
            inLanguage: 'en'
          }
        );
      } else if (pathname === '/contact') {
        currentName = 'Contact Us';
        graph.push(
          ORGANIZATION_NODE,
          {
            '@type': ['ContactPage', 'WebPage'],
            '@id': `${absolute(pathname)}#webpage`,
            name: 'Contact Online AI Tools Directory',
            url: absolute(pathname),
            description: 'Get in touch with Online AI Tools Directory for listing updates, partnerships, or support.',
            isPartOf: { '@id': WEBSITE_ID },
            mainEntity: { '@id': ORG_ID },
            inLanguage: 'en'
          }
        );
      } else if (pathname === '/submit' || pathname === '/submit/new') {
        currentName = pathname === '/submit/new' ? 'Submit Tool Form' : 'Submit AI Tool';
        graph.push({
          '@type': 'WebPage',
          '@id': `${absolute(pathname)}#webpage`,
          name: 'Submit an AI Tool | Online AI Tools Directory',
          url: absolute(pathname),
          description: 'Submit your AI software product for editorial review and listing in Online AI Tools Directory.',
          isPartOf: { '@id': WEBSITE_ID },
          inLanguage: 'en'
        });
      } else if (POLICY_TITLES[pathname]) {
        currentName = POLICY_TITLES[pathname];
        graph.push({
          '@type': 'WebPage',
          '@id': `${absolute(pathname)}#webpage`,
          name: `${POLICY_TITLES[pathname]} | Online AI Tools Directory`,
          url: absolute(pathname),
          isPartOf: { '@id': WEBSITE_ID },
          inLanguage: 'en'
        });
      } else if (pathname === '/search') {
        const [{ loadCatalogOverrides, getMergedToolsList }] = await Promise.all([
          import('../../utils/catalogOverrides')
        ]);
        const data = await loadCatalogOverrides();
        const mergedTools = getMergedToolsList(data.toolMap, data.flagMap).filter(t => t.published !== false);
        const q = new URLSearchParams(search).get('q')?.trim().toLowerCase() || '';
        const matched = (q
          ? mergedTools.filter(t => `${t.name} ${t.tagline} ${t.category}`.toLowerCase().includes(q))
          : mergedTools
        ).slice(0, 12);
        currentName = q ? `Search: ${q}` : 'Search AI Tools';
        graph.push(
          {
            '@type': ['SearchResultsPage', 'WebPage'],
            '@id': `${absolute(pathname)}#webpage`,
            name: currentName,
            url: absolute(`${pathname}${search}`),
            isPartOf: { '@id': WEBSITE_ID },
            inLanguage: 'en'
          },
          {
            '@type': 'ItemList',
            name: currentName,
            numberOfItems: matched.length,
            itemListElement: matched.map((tool, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              item: {
                '@type': 'SoftwareApplication',
                name: tool.name,
                url: absolute(`/tool/${tool.slug}`),
                applicationCategory: tool.category
              }
            }))
          }
        );
      } else if (
        pathname === '/' ||
        pathname === '/categories' ||
        pathname === '/compare-ai-tools' ||
        pathname.startsWith('/compare/') ||
        pathname.startsWith('/tool/') ||
        pathname.startsWith('/categories/') ||
        pathname.startsWith('/category/') ||
        pathname.startsWith('/alternatives/') ||
        pathname.endsWith('-alternatives')
      ) {
        const [{ categories, comparisons }, { loadCatalogOverrides, getMergedToolsList }] = await Promise.all([
          import('../../data/mockData'),
          import('../../utils/catalogOverrides')
        ]);
        const data = await loadCatalogOverrides();
        const mergedTools = getMergedToolsList(data.toolMap, data.flagMap).filter(t => t.published !== false);

        if (pathname === '/') {
          const featuredList = mergedTools.filter(tool => tool.featured).slice(0, 8);
          const homeItems = featuredList.length > 0 ? featuredList : mergedTools.slice(0, 8);
          graph.push(
            ORGANIZATION_NODE,
            {
              '@type': 'WebSite',
              '@id': WEBSITE_ID,
              name: 'Online AI Tools Directory',
              url: absolute('/'),
              publisher: { '@id': ORG_ID },
              inLanguage: 'en',
              potentialAction: {
                '@type': 'SearchAction',
                target: `${SITE_URL}/search?q={search_term_string}`,
                'query-input': 'required name=search_term_string'
              }
            },
            {
              '@type': 'WebPage',
              '@id': `${absolute('/')}#webpage`,
              name: 'Online AI Tools Directory | Compare the Best AI Tools',
              url: absolute('/'),
              isPartOf: { '@id': WEBSITE_ID },
              about: { '@id': ORG_ID },
              inLanguage: 'en'
            },
            {
              '@type': 'ItemList',
              name: 'Featured AI tools',
              numberOfItems: homeItems.length,
              itemListElement: homeItems.map((tool, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item: {
                  '@type': 'SoftwareApplication',
                  name: tool.name,
                  url: absolute(`/tool/${tool.slug}`),
                  applicationCategory: tool.category
                }
              }))
            },
            {
              '@type': 'FAQPage',
              mainEntity: homeFaq.map(([name, text]) => ({
                '@type': 'Question',
                name,
                acceptedAnswer: { '@type': 'Answer', text }
              }))
            }
          );
          currentName = 'Online AI Tools Directory';
        } else if (pathname === '/categories') {
          graph.push(itemList('AI Tool Categories', pathname, categories, 'CollectionPage', '/categories/'));
          currentName = 'AI Tool Categories';
        } else if (pathname === '/compare-ai-tools' || pathname.startsWith('/compare/')) {
          const compareSlug = pathname.startsWith('/compare/') ? pathname.split('/')[2] : '';
          const activeComp = compareSlug ? comparisons.find(c => c.slug === compareSlug) : null;
          const compareTools = activeComp
            ? mergedTools.filter(t => t.slug === activeComp.toolASlug || t.slug === activeComp.toolBSlug)
            : mergedTools.slice(0, 8);
          currentName = activeComp ? `${activeComp.toolA} vs ${activeComp.toolB}` : 'Compare AI Tools';
          graph.push(
            {
              '@type': 'WebPage',
              '@id': `${absolute(pathname)}#webpage`,
              name: currentName,
              url: absolute(pathname),
              description: activeComp?.summary || 'Compare AI tools side by side by features, pricing, pros and cons, and alternatives.',
              isPartOf: { '@id': WEBSITE_ID },
              inLanguage: 'en'
            },
            {
              '@type': 'ItemList',
              name: activeComp ? `${activeComp.toolA} vs ${activeComp.toolB}` : 'AI Tools Side-by-Side Comparison',
              numberOfItems: compareTools.length,
              itemListElement: compareTools.map((tool, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item: {
                  '@type': 'SoftwareApplication',
                  name: tool.name,
                  url: absolute(`/tool/${tool.slug}`),
                  applicationCategory: tool.category
                }
              }))
            }
          );
          if (pathname === '/compare-ai-tools') {
            graph.push(
              {
                '@type': 'HowTo',
                name: 'How to compare AI tools by features and pricing',
                description: 'Use this practical 3-step framework to compare different AI tools online, weigh pros and cons, and choose the best AI software for your workflow.',
                step: [
                  {
                    '@type': 'HowToStep',
                    position: 1,
                    name: 'Compare AI tools by features on real tasks',
                    text: 'Run the same prompt, codebase, or video brief through 2 or 3 shortlisted platforms in our AI tools comparison chart to test real output quality and speed.',
                    url: absolute('/compare-ai-tools')
                  },
                  {
                    '@type': 'HowToStep',
                    position: 2,
                    name: 'Run an AI tools pricing comparison',
                    text: 'Compare free and paid AI tools beyond headline monthly rates. Check credit caps, per-seat costs, watermark rules, and annual billing terms.',
                    url: absolute('/free-ai-tools')
                  },
                  {
                    '@type': 'HowToStep',
                    position: 3,
                    name: 'Review pros, cons & alternatives',
                    text: 'Check verified AI tools reviews and comparison notes, data-privacy guarantees, and dedicated AI tools alternatives before committing your team.',
                    url: absolute('/ai-tool-alternatives')
                  }
                ]
              },
              {
                '@type': 'FAQPage',
                mainEntity: [
                  {
                    '@type': 'Question',
                    name: 'How do I compare multiple AI tools side by side?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Pick any 2 or 3 products in the interactive selector above to generate a live AI tools comparison chart covering pricing model, starting price, directory rating, key features, strengths, and limitations.'
                    }
                  },
                  {
                    '@type': 'Question',
                    name: 'How to choose the best AI tool for my needs?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Start with your primary workflow (writing, coding, research, or video), then compare AI tools based on features and pricing. If you want a fast shortlist first, try our guided AI Tool Finder.'
                    }
                  },
                  {
                    '@type': 'Question',
                    name: 'Can I compare free and paid AI tools?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Yes. Every tool picker slot shows whether a product is Free, Freemium, Free Trial, or Paid so you can compare free AI tools alongside paid business plans.'
                    }
                  },
                  {
                    '@type': 'Question',
                    name: 'What makes this a reliable place to compare AI software?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'We keep paid promotion separate from organic comparison tables and editorial verdicts, and link directly to each provider\'s official website so you can verify live plan limits.'
                    }
                  },
                  {
                    '@type': 'Question',
                    name: 'Can I see dedicated AI tools alternatives and reviews?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Yes. Click any tool in the comparison table to open its full profile with pros, cons, FAQs, and similar alternatives in the same category.'
                    }
                  }
                ]
              }
            );
          }
        } else if (pathname.startsWith('/tool/')) {
          const slug = pathname.split('/')[2];
          const tool = mergedTools.find(entry => entry.slug === slug);
          if (tool) {
            currentName = tool.name;
            const numericPrice = tool.pricingType === 'Free' ? 0 : Number(String(tool.startingPrice || '').match(/[\d.]+/)?.[0] || 0);
            const ratingValue = Number(tool.rating || 4.8);
            const reviewCount = Math.max(1, Number(tool.reviewsCount || 1));
            const appId = `${absolute(pathname)}#software`;

            graph.push(
              {
                '@type': 'WebPage',
                '@id': `${absolute(pathname)}#webpage`,
                name: tool.metaTitle || `${tool.name} | Online AI Tools Directory`,
                description: tool.metaDescription || tool.shortDescription || tool.tagline,
                url: absolute(pathname),
                isPartOf: { '@id': WEBSITE_ID },
                mainEntity: { '@id': appId },
                inLanguage: 'en'
              },
              {
                '@type': 'SoftwareApplication',
                '@id': appId,
                name: tool.name,
                url: absolute(pathname),
                description: tool.shortDescription || tool.tagline,
                image: tool.logo,
                applicationCategory: tool.category,
                operatingSystem: 'Web',
                offers: {
                  '@type': 'Offer',
                  price: numericPrice,
                  priceCurrency: 'USD',
                  url: tool.websiteUrl || absolute(pathname),
                  availability: 'https://schema.org/OnlineOnly'
                },
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue,
                  reviewCount,
                  bestRating: 5,
                  worstRating: 1
                },
                review: {
                  '@type': 'Review',
                  author: { '@type': 'Organization', name: 'Online AI Tools Directory Editorial' },
                  reviewBody: tool.shortDescription || tool.tagline,
                  reviewRating: {
                    '@type': 'Rating',
                    ratingValue,
                    bestRating: 5,
                    worstRating: 1
                  }
                }
              }
            );
          }
        } else if (pathname.startsWith('/categories/') || pathname.startsWith('/category/')) {
          const category = categories.find(entry => entry.slug === pathname.split('/')[2]);
          if (category) {
            currentName = category.name;
            const catTools = mergedTools.filter(
              tool => tool.categorySlug === category.slug || tool.relatedCategory === category.slug
            );
            graph.push(itemList(category.name, pathname, catTools, 'SoftwareApplication', '/tool/'));
          }
        } else if (pathname.startsWith('/alternatives/') || pathname.endsWith('-alternatives')) {
          const altSlug = pathname.startsWith('/alternatives/')
            ? pathname.split('/')[2]
            : pathname.slice(1, -'-alternatives'.length);
          const tool = mergedTools.find(entry => entry.slug === altSlug || entry.id === altSlug);
          if (tool) {
            currentName = `${tool.name} Alternatives`;
            graph.push({
              '@type': 'WebPage',
              '@id': `${absolute(pathname)}#webpage`,
              name: `Best ${tool.name} Alternatives: Free and Paid Options`,
              description: `Explore top alternatives to ${tool.name} compared by pricing, free plans, verification and capabilities.`,
              url: absolute(pathname),
              isPartOf: { '@id': WEBSITE_ID },
              inLanguage: 'en'
            });
          }
        }
      }

      if (cancelled) return;
      const hasWebPage = graph.some((node) => {
        const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
        return types.includes('WebPage');
      });
      if (!hasWebPage) {
        const staticEntry = staticSeo[pathname];
        const fallbackName = staticEntry?.[0] || document.title || `${currentName} | Online AI Tools Directory`;
        const fallbackDesc =
          staticEntry?.[1] ||
          document.querySelector('meta[name="description"]')?.getAttribute('content') ||
          'Explore Online AI Tools Directory to discover and compare the best AI tools.';
        graph.unshift({
          '@type': 'WebPage',
          '@id': `${absolute(pathname)}#webpage`,
          name: fallbackName,
          description: fallbackDesc,
          url: absolute(`${pathname}${search}`),
          isPartOf: { '@id': WEBSITE_ID },
          inLanguage: 'en'
        });
      }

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
  }, [pathname, search]);

  return null;
}
