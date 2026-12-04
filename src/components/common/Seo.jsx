import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE = typeof window !== 'undefined' ? window.location.origin : 'https://harshilbarvaliya.github.io/AI-directory';

const staticSeo = {
  '/': ['Find and Compare AI Tools for Work | AI Directory', 'Compare AI software for coding, writing, marketing, design, research and business. Explore features, pricing, free plans and practical limitations.'],
  '/categories': ['AI Tool Categories for Work and Creative Tasks | AI Directory', 'Explore AI software categories including coding, writing, design, video, research, marketing, customer support and music.'],
  '/industries': ['AI Tools by Industry | AI Directory', 'Explore practical AI software stacks organized by sector, compliance needs, and everyday team workflows.'],
  '/compare': ['Compare AI Tools: Features, Pricing and Best Use Cases', 'Compare AI tools side by side across features, pricing, strengths, limitations and ideal use cases before choosing a product.'],
  '/alternatives': ['AI Tool Alternatives: Free, Budget and Specialist Options', 'Find practical alternatives to popular AI tools based on price, features, workflow fit and free-plan availability.'],
  '/ai-finder': ['AI Tool Finder: Find Software for Your Workflow', 'Answer two questions about your role and budget to explore AI tools matched to your workflow.'],
  '/free-ai-tools': ['Free AI Tools and Freemium Software | AI Directory', 'Explore AI tools with free or freemium access for coding, content, research, design, audio, video and productivity.'],
  '/trending': ['Trending AI Tools to Explore | AI Directory', 'Explore AI tools currently highlighted across coding, research, creative work, productivity and business workflows.'],
  '/new': ['New AI Tools and Product Launches | AI Directory', 'Discover recently added AI tools, product launches and emerging software across popular AI categories.'],
  '/launches': ['New AI Launches | AI Directory', 'Discover the latest AI products launched by independent builders and research labs.'],
  '/reviews': ['Editorial AI Tool Reviews & Benchmarks | AI Directory', 'Read independent AI software teardowns, practical workflow evaluations and transparent verdicts.'],
  '/blog': ['AI Tool Guides, Comparisons and Practical Workflows', 'Read independent AI software buying guides, practical comparisons and useful workflows for teams and individuals in the UK, US and beyond.'],
  '/submit': ['Submit an AI Tool to AI Directory', 'Submit your AI product for editorial review. Compare free listing, fast-track review and clearly labeled promotion options.'],
  '/promote': ['Promote Your AI Tool | AI Directory', 'Explore transparent featured placements, launch packages and sponsorship options for AI tools.'],
  '/pricing': ['AI Tool Listing and Promotion Pricing for Founders', 'Compare founder listing, review and promotional plans. Payment never guarantees a positive review or higher organic ranking.'],
  '/claim': ['Claim Your AI Tool Listing | AI Directory', 'Verify ownership of your AI tool listing to request updates and supply approved product media.'],
  '/verified': ['Get Verified Partner Badge | AI Directory', 'Learn how the $10 one-time verification review validates documentation, domain ownership and product details.'],
  '/advertise': ['Advertise & Sponsorship Opportunities | AI Directory', 'Reach software engineers, AI builders and technology buyers with clearly labeled sponsorships.'],
  '/stack-builder': ['AI Stack Builder | AI Directory', 'Multi-tool workflow recommendations preview and AI Finder access.'],
  '/ranking-methodology': ['How AI Directory Rankings Work', 'Learn how AI Directory separates organic discovery signals from paid placements and labels sponsored tools.'],
  '/review-methodology': ['AI Tool Review Methodology | AI Directory', 'Learn how AI tools are selected, assessed and corrected, and how sponsorship is separated from editorial conclusions.'],
  '/sponsored-policy': ['Sponsored Content and Paid Placement Policy', 'Understand what paid AI tool promotion can buy, what it cannot influence and how sponsored placements are labeled.'],
  '/about': ['About AI Directory and Our Editorial Principles', 'Learn why AI Directory exists, how tool discovery works and the principles guiding rankings, reviews and sponsorship labels.'],
  '/contact': ['Contact AI Directory', 'Contact AI Directory for listing corrections, founder support, advertising questions or policy concerns.'],
  '/terms': ['Terms of Service | AI Directory', 'Read the terms governing use of AI Directory listings, submissions and editorial content.'],
  '/privacy': ['Privacy Policy | AI Directory', 'Learn how AI Directory handles data, cookies and user inquiries.'],
  '/cookies': ['Cookie Policy | AI Directory', 'Learn how AI Directory uses essential storage and preferences.'],
  '/refund-policy': ['Refund Policy | AI Directory', 'Review eligibility and guidelines for listing and promotion fee refunds.'],
  '/community-guidelines': ['Community & UGC Guidelines | AI Directory', 'Standards for reviews, submissions and respectful participation on AI Directory.']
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

      if (!seo) {
        if (pathname.startsWith('/industries/')) {
          const { industriesMeta } = await import('../../data/industriesData');
          const industry = industriesMeta.find(x => x.slug === pathname.split('/')[2]);
          if (industry) seo = [`Best AI Tools for ${industry.name} | AI Directory`, industry.description];
        } else if (pathname.startsWith('/blog/')) {
          const { getBlogArticle } = await import('../../data/blogData');
          const article = getBlogArticle(pathname.split('/')[2]);
          if (article) seo = [`${article.title} | AI Directory`, article.excerpt];
        } else if (
          pathname.startsWith('/tool/') ||
          pathname.startsWith('/categories/') ||
          pathname.startsWith('/category/') ||
          pathname.startsWith('/alternatives/') ||
          pathname.endsWith('-alternatives') ||
          pathname.startsWith('/compare/')
        ) {
          const { tools, categories, comparisons } = await import('../../data/mockData');
          if (pathname.startsWith('/tool/')) {
            const tool = tools.find(x => x.slug === pathname.split('/')[2]);
            if (tool) seo = [`${tool.name}: Features, Pricing and Alternatives`, `${tool.name} overview with key features, pricing, free-trial information, best use cases, limitations and comparable AI tools.`];
          } else if (pathname.startsWith('/categories/') || pathname.startsWith('/category/')) {
            const item = categories.find(x => x.slug === pathname.split('/')[2]);
            if (item) seo = [`Best ${item.name} AI Tools: Compare Features and Pricing`, `Explore ${item.name.toLowerCase()} AI tools. Compare pricing, features, free options and suitability for common ${item.name.toLowerCase()} tasks.`];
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
      seo ||= ['AI Directory', 'Discover and compare AI tools by task, category, features and pricing.'];
      const [title, description] = seo;
      const canonicalUrl = `${SITE}${pathname === '/' ? '/' : pathname}`;
      const isNoIndex =
        pathname.startsWith('/admin') ||
        pathname.startsWith('/login') ||
        pathname.startsWith('/signup') ||
        pathname.startsWith('/forgot-password') ||
        pathname.startsWith('/reset-password') ||
        pathname.startsWith('/submit/new') ||
        pathname.startsWith('/submit/success') ||
        pathname === '/search' ||
        pathname === '/404';
      document.title = title;
      setMeta('meta[name="description"]', 'name', 'description').content = description;
      setMeta('meta[name="robots"]', 'name', 'robots').content = isNoIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';
      setMeta('meta[property="og:title"]', 'property', 'og:title').content = title;
      setMeta('meta[property="og:description"]', 'property', 'og:description').content = description;
      setMeta('meta[property="og:type"]', 'property', 'og:type').content = 'website';
      setMeta('meta[property="og:url"]', 'property', 'og:url').content = canonicalUrl;
      setMeta('meta[name="twitter:card"]', 'name', 'twitter:card').content = 'summary';
      let canonical = document.head.querySelector('link[rel="canonical"]');
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
      canonical.href = canonicalUrl;
    }

    updateSeo();
    return () => { cancelled = true; };
  }, [pathname, search]);
  return null;
}
