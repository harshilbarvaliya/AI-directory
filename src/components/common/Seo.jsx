import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE = typeof window !== 'undefined' ? window.location.origin : 'https://onlineaitoolsdirectory.com';

const staticSeo = {
  '/': ['Find and Compare AI Tools for Work | Online AI Tools Directory', 'Compare AI software for coding, writing, marketing, design, research and business. Explore features, pricing, free plans and practical limitations.'],
  '/categories': ['AI Tool Categories for Work and Creative Tasks | Online AI Tools Directory', 'Explore AI software categories including coding, writing, design, video, research, marketing, customer support and music.'],
  '/industries': ['AI Tools by Industry | Online AI Tools Directory', 'Explore practical AI software stacks organized by sector, compliance needs, and everyday team workflows.'],
  '/compare': ['Compare AI Tools: Features, Pricing and Best Use Cases', 'Compare AI tools side by side across features, pricing, strengths, limitations and ideal use cases before choosing a product.'],
  '/alternatives': ['AI Tool Alternatives: Free, Budget and Specialist Options', 'Find practical alternatives to popular AI tools based on price, features, workflow fit and free-plan availability.'],
  '/ai-finder': ['AI Tool Finder: Find Software for Your Workflow', 'Answer two questions about your role and budget to explore AI tools matched to your workflow.'],
  '/free-ai-tools': ['Free AI Tools & Open-Source Models | Online AI Tools Directory', 'Explore AI tools with free access for coding, content, research, design, audio, video and productivity.'],
  '/freemium-ai-tools': ['Freemium AI Tools | Online AI Tools Directory', 'Start with a free tier and scale as your needs grow across top freemium AI software.'],
  '/paid-ai-tools': ['Paid AI Software for Teams | Online AI Tools Directory', 'Compare commercial and paid AI platforms built for professional workflows and businesses.'],
  '/free-trial-ai-tools': ['AI Tools with Free Trial | Online AI Tools Directory', 'Test premium AI tools with free trials before committing to a paid subscription.'],
  '/trending': ['Trending AI Tools to Explore | Online AI Tools Directory', 'Explore AI tools currently highlighted across coding, research, creative work, productivity and business workflows.'],
  '/new': ['New AI Tools and Product Launches | Online AI Tools Directory', 'Discover recently added AI tools, product launches and emerging software across popular AI categories.'],
  '/launches': ['New AI Launches | Online AI Tools Directory', 'Discover the latest AI products launched by independent builders and research labs.'],
  '/reviews': ['Editorial AI Tool Reviews & Benchmarks | Online AI Tools Directory', 'Read independent AI software teardowns, practical workflow evaluations and transparent verdicts.'],
  '/blog': ['AI Tool Guides, Comparisons and Practical Workflows', 'Read independent AI software buying guides, practical comparisons and useful workflows for teams and individuals in the UK, US and beyond.'],
  '/submit': ['Submit an AI Tool to Online AI Tools Directory', 'Submit your AI product for editorial review. Compare free listing, fast-track review and clearly labeled promotion options.'],
  '/promote': ['Promote Your AI Tool | Online AI Tools Directory', 'Explore transparent featured placements, launch packages and sponsorship options for AI tools.'],
  '/pricing': ['AI Tool Listing and Promotion Pricing for Founders', 'Compare founder listing, review and promotional plans. Payment never guarantees a positive review or higher organic ranking.'],
  '/claim': ['Claim Your AI Tool Listing | Online AI Tools Directory', 'Verify ownership of your AI tool listing to request updates and supply approved product media.'],
  '/verified': ['Get Verified Partner Badge | Online AI Tools Directory', 'Learn how the $10 one-time verification review validates documentation, domain ownership and product details.'],
  '/advertise': ['Advertise & Sponsorship Opportunities | Online AI Tools Directory', 'Reach software engineers, AI builders and technology buyers with clearly labeled sponsorships.'],
  '/stack-builder': ['AI Stack Builder | Online AI Tools Directory', 'Multi-tool workflow recommendations preview and AI Finder access.'],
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
        } else if (
          pathname.startsWith('/tool/') ||
          pathname.startsWith('/categories/') ||
          pathname.startsWith('/category/') ||
          pathname.startsWith('/alternatives/') ||
          pathname.endsWith('-alternatives') ||
          pathname.startsWith('/compare/')
        ) {
          const [{ tools, categories, comparisons }, overrides] = await Promise.all([
            import('../../data/mockData'),
            import('../../utils/catalogOverrides').then(m => m.loadCatalogOverrides()).catch(() => ({ toolMap: {}, categoryMap: {} }))
          ]);
          if (pathname.startsWith('/tool/')) {
            const tool = tools.find(x => x.slug === pathname.split('/')[2]);
            if (tool) {
              const ov = overrides.toolMap?.[tool.id];
              const toolName = ov?.name || tool.name;
              seo = [
                ov?.meta_title || `${toolName}: Features, Pricing and Alternatives`,
                ov?.meta_description || `${toolName} overview with key features, pricing, free-trial information, best use cases, limitations and comparable AI tools.`
              ];
            }
          } else if (pathname.startsWith('/categories/') || pathname.startsWith('/category/')) {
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
            const tool = tools.find(x => x.slug === altSlug);
            if (tool) seo = [`Best ${tool.name} Alternatives: Free and Paid Options`, `Explore top alternatives to ${tool.name} compared by pricing, free plans, verification and capabilities.`];
          } else if (pathname.startsWith('/compare/')) {
            const compareSlug = pathname.split('/')[2] || '';
            const item = comparisons.find(x => x.slug === compareSlug);
            if (item) {
              seo = [`${item.toolA} vs ${item.toolB}: Features and Pricing`, `Compare ${item.toolA} and ${item.toolB} across pricing, features, strengths, limitations and best-fit use cases.`];
            } else {
              const [slugA, slugB] = compareSlug.split('-vs-');
              const tA = tools.find(x => x.slug === slugA);
              const tB = tools.find(x => x.slug === slugB);
              if (tA && tB) seo = [`${tA.name} vs ${tB.name}: Features and Pricing`, `Compare ${tA.name} and ${tB.name} side by side across pricing, features and use cases.`];
            }
          }
        }
      }

      if (cancelled) return;
      seo ||= ['Online AI Tools Directory', 'Discover and compare AI tools by task, category, features and pricing.'];
      const [title, description] = seo;
      const canonicalUrl = `${SITE}${pathname === '/' ? '/' : pathname}`;
      const isFilterOrSearch = pathname === '/search' || pathname.startsWith('/search/') || Boolean(search && search.trim().length > 1);
      // Filter/search query URLs and /search are always noindex, nofollow (and site-wide noindex while launch setup is in progress)
      const robotsContent = isFilterOrSearch ? 'noindex, nofollow' : 'noindex, nofollow';
      document.title = title;
      setMeta('meta[name="description"]', 'name', 'description').content = description;
      if (metaKeywords) {
        setMeta('meta[name="keywords"]', 'name', 'keywords').content = metaKeywords;
      }
      setMeta('meta[name="robots"]', 'name', 'robots').content = robotsContent;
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
    }

    updateSeo();
    return () => { cancelled = true; };
  }, [pathname, search]);
  return null;
}
