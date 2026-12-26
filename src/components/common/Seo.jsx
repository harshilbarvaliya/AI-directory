import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { isAdminHost } from '../../utils/adminHost';

const SITE = typeof window !== 'undefined' ? window.location.origin : 'https://onlineaitoolsdirectory.com';

const staticSeo = {
  '/': ['Online AI Tools Directory | Best AI Tools & Free AI Tools Directory List', 'Explore Online AI Tools Directory, your trusted AI tools website and curated AI tools list to find and compare the best AI tools, free plans, pricing and workflows.'],
  '/categories': ['AI Tools Directory List by Category | Online AI Tools Directory', 'Browse our complete AI tools directory list across coding, writing, design, video, research, marketing and customer support.'],
  '/industries': ['AI Tools Directory by Industry | Online AI Tools Directory', 'Explore the best AI tools organized by industry, compliance needs and everyday team workflows.'],
  '/compare-ai-tools': ['Compare AI Tools Side by Side: Features, Pricing & Reviews | Online AI Tools Directory', 'Compare AI tools and AI software side by side by features, pricing, pros and cons, and alternatives across free and paid AI platforms.'],
  '/ai-tool-alternatives': ['Best AI Tool Alternatives: Free & Paid AI Tools List', 'Find practical alternatives in our AI tools list based on price, features, workflow fit and free-plan availability.'],
  '/ai-finder': ['AI Tool Finder | Online AI Tools Directory', 'Answer two questions about your role and budget to discover the best AI tools in our AI tools directory.'],
  '/free-ai-tools': ['Free AI Tools Directory & Open-Source Models | AI Tools List', 'Browse our Free AI Tools Directory for zero-cost AI tools across coding, content, research, design, audio, video and productivity.'],
  '/freemium-ai-tools': ['Freemium AI Tools List | Online AI Tools Directory', 'Start with a free tier from our AI tools directory list and scale as your needs grow across top freemium AI software.'],
  '/paid-ai-tools': ['Best Paid AI Tools for Teams | Online AI Tools Directory', 'Compare commercial and paid platforms in our AI tools website built for professional workflows and businesses.'],
  '/free-trial-ai-tools': ['AI Tools with Free Trial | AI Tools Directory List', 'Test the best AI tools with free trials from our AI tool directory before committing to a paid subscription.'],
  '/trending-ai-tools': ['Trending & Best AI Tools | Online AI Tools Directory', 'Explore trending platforms in our AI tools directory across coding, research, creative work and business workflows.'],
  '/new-ai-tools': ['New AI Tools List & Launches | Online AI Tools Directory', 'Discover recently added platforms in our AI tools directory list across popular AI categories.'],
  '/ai-launches': ['New AI Launches | Online AI Tools Directory', 'Discover the latest AI products launched in our AI tools website by independent builders and research labs.'],
  '/blog': ['AI Tool Guides, Comparisons & Reviews | AI Tools Website', 'Read independent guides, comparisons of the best AI tools and practical workflows on Online AI Tools Directory.'],
  '/submit': ['Submit an AI Tool | Online AI Tools Directory', 'Submit your product to Online AI Tools Directory, a trusted AI tools website and curated AI tools directory list.'],
  '/promote': ['Promote Your AI Tool | Online AI Tools Directory', 'Explore transparent featured placements, launch packages and sponsorship options for AI tools.'],
  '/pricing': ['AI Tool Listing and Promotion Pricing for Founders', 'Compare founder listing, review and promotional plans. Payment never guarantees a positive review or higher organic ranking.'],
  '/claim': ['Claim Your AI Tool Listing | Online AI Tools Directory', 'Verify ownership of your AI tool listing to request updates and supply approved product media.'],
  '/verified': ['Get Verified Partner Badge | Online AI Tools Directory', 'Learn how the $10 one-time verification review validates documentation, domain ownership and product details.'],
  '/advertise': ['Advertise & Sponsorship Opportunities | Online AI Tools Directory', 'Reach software engineers, AI builders and technology buyers with clearly labeled sponsorships.'],
  '/ranking-methodology': ['How Online AI Tools Directory Rankings Work', 'Learn how Online AI Tools Directory separates organic discovery signals from paid placements and labels sponsored tools.'],
  '/review-methodology': ['AI Tool Review Methodology | Online AI Tools Directory', 'Learn how AI tools are selected, assessed and corrected, and how sponsorship is separated from editorial conclusions.'],
  '/sponsored-policy': ['Sponsored Content and Paid Placement Policy', 'Understand what paid AI tool promotion can buy, what it cannot influence and how sponsored placements are labeled.'],
  '/about': ['About Online AI Tools Directory and Our Editorial Principles', 'Learn why Online AI Tools Directory exists, how tool discovery works and the principles guiding rankings, reviews and sponsorship labels.'],
  '/contact': ['Contact Online AI Tools Directory', 'Contact Online AI Tools Directory for listing corrections, founder support, advertising questions or policy concerns.'],
  '/terms': ['Terms of Service | Online AI Tools Directory', 'Read the terms governing use of Online AI Tools Directory listings, submissions and editorial content.'],
  '/privacy': ['Privacy Policy | Online AI Tools Directory', 'Learn how Online AI Tools Directory handles data, cookies and user inquiries.'],
  '/cookies': ['Cookie Policy | Online AI Tools Directory', 'Learn how Online AI Tools Directory uses essential storage and preferences.'],
  '/refund-policy': ['Refund Policy | Online AI Tools Directory', 'Review eligibility and guidelines for listing and promotion fee refunds.'],
  '/community-guidelines': ['Community & UGC Guidelines | Online AI Tools Directory', 'Standards for reviews, submissions and respectful participation on Online AI Tools Directory.']
};

function setMeta(selector, attribute, value) {
  let element = document.head.querySelector(selector);
  if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, value); document.head.appendChild(element); }
  return element;
}

export default function Seo() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    let cancelled = false;

    async function updateSeo() {
      let seo = staticSeo[pathname];
      let metaKeywords = '';
      let ogType = 'website';
      let ogImage = `${SITE}/assets/og-banner.jpg`;

      if (!seo) {
        if (pathname.startsWith('/industries/')) {
          const { industriesMeta } = await import('../../data/industriesData');
          const industry = industriesMeta.find(x => x.slug === pathname.split('/')[2]);
          if (industry) seo = [`Best AI Tools for ${industry.name} | Online AI Tools Directory`, industry.description];
        } else if (pathname.startsWith('/blog/')) {
          const { loadCatalogOverrides, getMergedBlogArticles } = await import('../../utils/catalogOverrides');
          const data = await loadCatalogOverrides();
          const articles = getMergedBlogArticles(data.blogMap, data.authorMap).filter(
            (a) => a.published !== false && !a.deleted
          );
          const slug = pathname.split('/')[2];
          const article = articles.find((a) => a.slug === slug);
          if (article) {
            const titleText = article.seoTitle || `${article.title} | Online AI Tools Directory`;
            const descText = article.seoDescription || article.intro || article.excerpt || '';
            seo = [titleText, descText];
            metaKeywords = article.seoKeywords || '';
            ogType = 'article';
            if (article.image) {
              if (/^https?:\/\//i.test(article.image)) ogImage = article.image;
              else if (article.image.startsWith('/')) ogImage = `${SITE}${article.image}`;
            }
          }
        } else if (pathname.startsWith('/tool/')) {
          const toolSlug = pathname.split('/')[2] || '';
          const [{ tools: baseTools }, { getMergedToolsList, loadCatalogOverrides }] = await Promise.all([
            import('../../data/mockData'),
            import('../../utils/catalogOverrides')
          ]);
          let overrides = null;
          try {
            const singleRes = await fetch(`/api/catalog-overrides?tool=${encodeURIComponent(toolSlug)}`);
            if (singleRes.ok) {
              const payload = await singleRes.json();
              const toolMap = {};
              for (const item of payload.toolOverrides || []) toolMap[item.tool_id] = item;
              const flagMap = {};
              for (const item of payload.toolFlags || []) flagMap[item.tool_id] = item;
              overrides = { toolMap, flagMap };
            }
          } catch {}
          if (!overrides || Object.keys(overrides.toolMap || {}).length === 0) {
            overrides = await loadCatalogOverrides().catch(() => ({ toolMap: {}, flagMap: {} }));
          }
          const mergedTools = getMergedToolsList(overrides.toolMap, overrides.flagMap);
          const tool = mergedTools.find(x => x.slug === toolSlug || x.id === toolSlug) || baseTools.find(x => x.slug === toolSlug || x.id === toolSlug);
          if (tool) {
            const ov = overrides.toolMap?.[tool.id];
            const toolName = ov?.name || tool.name;
            seo = [
              ov?.meta_title || tool.metaTitle || `${toolName}: Features, Pricing and Alternatives`,
              ov?.meta_description || tool.metaDescription || `${toolName} overview with key features, pricing, free-trial information, best use cases, limitations and comparable AI tools.`
            ];
            metaKeywords = ov?.extra_json?.metaKeywords || tool.metaKeywords || '';
            if (tool.screenshot && /^https?:\/\//i.test(tool.screenshot)) {
              ogImage = tool.screenshot;
            }
          }
        } else if (
          pathname.startsWith('/categories/') ||
          pathname.startsWith('/category/') ||
          pathname.startsWith('/alternatives/') ||
          pathname.endsWith('-alternatives') ||
          pathname.startsWith('/compare/')
        ) {
          const [{ categories, comparisons }, { loadCatalogOverrides, getMergedToolsList }] = await Promise.all([
            import('../../data/mockData'),
            import('../../utils/catalogOverrides')
          ]);
          const overrides = await loadCatalogOverrides().catch(() => ({ toolMap: {}, categoryMap: {}, flagMap: {} }));
          const mergedTools = getMergedToolsList(overrides.toolMap, overrides.flagMap);

          if (pathname.startsWith('/categories/') || pathname.startsWith('/category/')) {
            const item = categories.find(x => x.slug === pathname.split('/')[2]);
            if (item) {
              const ov = overrides.categoryMap?.[item.id];
              const catName = ov?.name || item.name;
              seo = [
                ov?.meta_title || `Best ${catName} AI Tools: Compare Features and Pricing`,
                ov?.meta_description || `Explore ${catName.toLowerCase()} AI tools. Compare pricing, features, free options and suitability for common ${catName.toLowerCase()} tasks.`
              ];
            }
          } else if (pathname.startsWith('/alternatives/') || pathname.endsWith('-alternatives')) {
            const altSlug = pathname.startsWith('/alternatives/')
              ? pathname.split('/')[2]
              : pathname.slice(1, -'-alternatives'.length);
            const tool = mergedTools.find(x => x.slug === altSlug || x.id === altSlug);
            if (tool) seo = [`Best ${tool.name} Alternatives: Free and Paid Options`, `Explore top alternatives to ${tool.name} compared by pricing, free plans, verification and capabilities.`];
          } else if (pathname.startsWith('/compare/')) {
            const compareSlug = pathname.split('/')[2] || '';
            const item = comparisons.find(x => x.slug === compareSlug);
            if (item) {
              seo = [`${item.toolA} vs ${item.toolB}: Features and Pricing`, `Compare ${item.toolA} and ${item.toolB} across pricing, features, strengths, limitations and best-fit use cases.`];
            } else {
              const [slugA, slugB] = compareSlug.split('-vs-');
              const tA = mergedTools.find(x => x.slug === slugA || x.id === slugA);
              const tB = mergedTools.find(x => x.slug === slugB || x.id === slugB);
              if (tA && tB) seo = [`${tA.name} vs ${tB.name}: Features and Pricing`, `Compare ${tA.name} and ${tB.name} side by side across pricing, features and use cases.`];
            }
          }
        }
      }

      if (cancelled) return;
      seo ||= ['Online AI Tools Directory', 'Discover and compare AI tools by task, category, features and pricing.'];
      const [title, description] = seo;
      const canonicalUrl = `${SITE}${pathname === '/' ? '/' : pathname}`;
      const robotsContent = isAdminHost() ? 'noindex, nofollow' : 'index, follow';
      document.title = title;
      setMeta('meta[name="description"]', 'name', 'description').content = description;
      if (metaKeywords) {
        setMeta('meta[name="keywords"]', 'name', 'keywords').content = metaKeywords;
      }
      setMeta('meta[name="robots"]', 'name', 'robots').content = robotsContent;
      setMeta('meta[name="geo.region"]', 'name', 'geo.region').content = 'IN-GJ';
      setMeta('meta[property="og:locale"]', 'property', 'og:locale').content = 'en_US';
      setMeta('meta[property="og:site_name"]', 'property', 'og:site_name').content = 'Online AI Tools Directory';
      setMeta('meta[property="og:title"]', 'property', 'og:title').content = title;
      setMeta('meta[property="og:description"]', 'property', 'og:description').content = description;
      setMeta('meta[property="og:type"]', 'property', 'og:type').content = ogType;
      setMeta('meta[property="og:url"]', 'property', 'og:url').content = canonicalUrl;
      setMeta('meta[property="og:image"]', 'property', 'og:image').content = ogImage;
      setMeta('meta[name="twitter:card"]', 'name', 'twitter:card').content = 'summary_large_image';
      setMeta('meta[name="twitter:image"]', 'name', 'twitter:image').content = ogImage;
      let canonical = document.head.querySelector('link[rel="canonical"]');
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
      canonical.href = canonicalUrl;

      const hreflangs = ['en-us', 'en-gb', 'en-au', 'x-default'];
      for (const lang of hreflangs) {
        let link = document.head.querySelector(`link[rel="alternate"][hreflang="${lang}"]`);
        if (!link) {
          link = document.createElement('link');
          link.rel = 'alternate';
          link.setAttribute('hreflang', lang);
          document.head.appendChild(link);
        }
        link.href = canonicalUrl;
      }
    }

    updateSeo();
    return () => { cancelled = true; };
  }, [pathname, search]);
  return null;
}
