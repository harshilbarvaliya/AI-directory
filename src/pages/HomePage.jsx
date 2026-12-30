import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BadgeCheck, BadgePercent, BriefcaseBusiness, Camera,
  ChevronLeft, ChevronRight, CircleDollarSign,
  CircleHelp, ClipboardCheck, Code2,
  Gift, GraduationCap, LayoutGrid, Megaphone, Palette, Rocket,
  ShieldCheck, Sparkles, Users, WandSparkles
} from 'lucide-react';
import TaskCard from '../components/cards/TaskCard';
import BlogVisual from '../components/common/BlogVisual';
import Button from '../components/common/Button';
import SearchBar from '../components/common/SearchBar';
import { tasks, comparisons } from '../data/mockData';
import { useBlogData, useCatalogData } from '../utils/catalogOverrides';

export default function HomePage() {
  const { tools, categories, loading: catalogLoading } = useCatalogData();
  const { articles: blogArticles, loading: blogsLoading } = useBlogData();
  const latestBlogs = blogArticles.slice(0, 3);
  const heroRef = useRef(null);
  const heroPointerFrame = useRef(null);
  const categoryScrollRef = useRef(null);
  const navigate = useNavigate();

  const scrollCategories = (direction) => {
    const el = categoryScrollRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.8);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };
  const [popularOffset, setPopularOffset] = useState(() => Math.floor(Math.random() * 100));
  const [isPopularHovered, setIsPopularHovered] = useState(false);

  useEffect(() => {
    if (tools.length <= 8 || isPopularHovered) return undefined;
    const timer = window.setInterval(() => {
      setPopularOffset(prev => (prev + 4) % tools.length);
    }, 12000);
    return () => window.clearInterval(timer);
  }, [tools.length, isPopularHovered]);

  const popularTools = tools.length <= 8
    ? tools
    : Array.from({ length: 8 }, (_, idx) => tools[(popularOffset + idx) % tools.length]);
  const latestTools = [...tools]
    .filter(tool => tool.new || tool.updatedAt)
    .sort((a, b) => {
      const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return tb - ta;
    })
    .slice(0, 6);
  const marqueeTools = tools.filter(tool => !['jasper', 'canva-magic-studio'].includes(tool.id));
  const populatedCategories = categories
    .filter(category => category.status !== 'HIDDEN')
    .map(category => ({
      ...category,
      matches: tools
        .filter(tool => tool.categorySlug === category.slug || tool.relatedCategory === category.slug)
        .slice(0, 7)
    }));
  const roles = [
    { name: 'Software developers', description: 'Code generation, debugging and application development', label: 'Build better', color: '#6366f1', icon: Code2, query: 'coding' },
    { name: 'Marketers', description: 'SEO, paid campaigns, analytics and content marketing', label: 'Grow your reach', color: '#10b981', icon: Megaphone, query: 'marketing' },
    { name: 'Content creators', description: 'Writing, image, video and voice production', label: 'Create content', color: '#ec4899', icon: Palette, query: 'content' },
    { name: 'Startup founders', description: 'Market research, automation, customer support and growth', label: 'Scale smarter', color: '#f59e0b', icon: BriefcaseBusiness, query: 'productivity' },
    { name: 'Students & researchers', description: 'Literature review, source analysis and research synthesis', label: 'Research faster', color: '#0ea5e9', icon: GraduationCap, query: 'research' },
    { name: 'Teams & operations', description: 'Documentation, collaboration and repeatable business processes', label: 'Work efficiently', color: '#8b5cf6', icon: Users, query: 'automation' }
  ];
  const pricingOptions = [
    { id: 'free', to: '/free-ai-tools', title: 'Free', description: 'Use core features without a paid plan.', icon: Gift, color: '#0891b2', count: tools.filter(tool => tool.pricingType === 'Free').length },
    { id: 'freemium', to: '/freemium-ai-tools', title: 'Freemium', description: 'Start free, then upgrade as your needs grow.', icon: Sparkles, color: '#4f46e5', count: tools.filter(tool => tool.pricingType === 'Freemium').length },
    { id: 'paid', to: '/paid-ai-tools', title: 'Paid', description: 'Premium software for professional and business use.', icon: CircleDollarSign, color: '#d97706', count: tools.filter(tool => tool.pricingType === 'Paid').length },
    { id: 'trial', to: '/free-trial-ai-tools', title: 'Free trial', description: 'Test premium features before purchasing a plan.', icon: BadgePercent, color: '#db2777', count: tools.filter(tool => tool.freeTrial).length }
  ];

  useEffect(() => {
    const sections = document.querySelectorAll('.home-page.directory-home .directory-section');
    sections.forEach(section => section.classList.add('home-scroll-reveal'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px' });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const pointerQuery = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!pointerQuery.matches) return undefined;
    let cancelled = false;
    let effectsObserver = null;
    const cleanups = [];

    const setupEffects = () => {
      if (cancelled) return;
      const sections = document.querySelectorAll('.home-page.directory-home section:not(.interactive-hero)');
      effectsObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          entry.target.classList.toggle('effects-in-view', entry.isIntersecting);
        });
      }, { rootMargin: '260px 0px' });
      sections.forEach(section => {
        section.classList.add('section-jelly-zone');
        effectsObserver.observe(section);
        const field = document.createElement('div');
        field.className = 'section-clone-field';
        field.setAttribute('aria-hidden', 'true');
        for (let index = 1; index <= 5; index += 1) {
          const clone = document.createElement('span');
          clone.className = `section-clone section-clone-${index}`;
          field.appendChild(clone);
        }
        section.prepend(field);
        let pointerFrame = null;
        const move = event => {
          const clientX = event.clientX;
          const clientY = event.clientY;
          if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
          pointerFrame = window.requestAnimationFrame(() => {
            const rect = section.getBoundingClientRect();
            section.style.setProperty('--section-mouse-x', `${clientX - rect.left}px`);
            section.style.setProperty('--section-mouse-y', `${clientY - rect.top}px`);
            section.classList.add('section-pointer-active');
            pointerFrame = null;
          });
        };
        const leave = () => {
          if (pointerFrame) {
            window.cancelAnimationFrame(pointerFrame);
            pointerFrame = null;
          }
          section.classList.remove('section-pointer-active');
        };
        section.addEventListener('pointermove', move, { passive: true });
        section.addEventListener('pointerleave', leave);
        cleanups.push(() => {
          section.removeEventListener('pointermove', move);
          section.removeEventListener('pointerleave', leave);
          field.remove();
        });
      });
    };

    const idleHandle = typeof window.requestIdleCallback === 'function'
      ? window.requestIdleCallback(setupEffects, { timeout: 600 })
      : window.setTimeout(setupEffects, 180);

    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
      } else {
        window.clearTimeout(idleHandle);
      }
      effectsObserver?.disconnect();
      cleanups.forEach(cleanup => cleanup());
    };
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return undefined;
    const setInitialPointerPosition = () => {
      hero.style.setProperty('--mouse-x', `${hero.clientWidth / 2}px`);
      hero.style.setProperty('--mouse-y', `${hero.clientHeight * 0.45}px`);
    };
    setInitialPointerPosition();
    window.addEventListener('resize', setInitialPointerPosition, { passive: true });
    return () => {
      window.removeEventListener('resize', setInitialPointerPosition);
      if (heroPointerFrame.current) window.cancelAnimationFrame(heroPointerFrame.current);
    };
  }, []);

  const moveHeroEffect = event => {
    const hero = heroRef.current;
    if (!hero) return;
    const clientX = event.clientX;
    const clientY = event.clientY;
    if (heroPointerFrame.current) window.cancelAnimationFrame(heroPointerFrame.current);
    heroPointerFrame.current = window.requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const mouseX = clientX - rect.left;
      const mouseY = clientY - rect.top;
      hero.style.setProperty('--mouse-x', `${mouseX}px`);
      hero.style.setProperty('--mouse-y', `${mouseY}px`);
      hero.style.setProperty('--tilt-x', `${(mouseX / rect.width - 0.5) * 6}px`);
      hero.style.setProperty('--tilt-y', `${(mouseY / rect.height - 0.5) * 4}px`);
      heroPointerFrame.current = null;
    });
  };

  const pulseHero = () => {
    const hero = heroRef.current;
    if (!hero) return;
    hero.classList.remove('hero-clicked');
    window.requestAnimationFrame(() => {
      hero.classList.add('hero-clicked');
    });
  };

  return (
    <div className="home-page directory-home">
      <section className="home-hero interactive-hero" ref={heroRef} onMouseMove={moveHeroEffect} onClick={pulseHero}>
        <div className="hero-clone-field" aria-hidden="true">
          <span className="hero-clone clone-one" />
          <span className="hero-clone clone-two" />
          <span className="hero-clone clone-three" />
          <span className="hero-clone clone-four" />
          <span className="hero-clone clone-five" />
        </div>
        <div className="hero-fluid-field" aria-hidden="true">
          <span className="hero-fluid-blob fluid-blob-one" />
          <span className="hero-fluid-blob fluid-blob-two" />
          <span className="hero-fluid-blob fluid-blob-three" />
        </div>
        <div className="hero-mouse-light" />
        <div className="hero-particle hero-particle-one" />
        <div className="hero-particle hero-particle-two" />
        <div className="hero-particle hero-particle-three" />
        <div className="container home-hero-inner">
          <h1><span className="hero-title-main">The <span>Online AI Tools Directory</span></span><span className="hero-accent-line">to Find &amp; Compare the Best AI Tools</span></h1>
          <p>Explore our curated AI tools list and free AI tools directory for writing, coding, marketing, design and research. Compare features, pricing and limitations in one place.</p>
          <SearchBar className="home-hero-search" placeholder="Search AI tools by name, task or category..." showChips={false} />
        </div>
      </section>

      <section className="home-tool-marquee" aria-label="Popular AI software available in the directory">
        <div className="home-tool-marquee-viewport">
          <div className="home-tool-marquee-track">
            <div className="home-tool-marquee-group">
              {marqueeTools.map(tool => (
                <Link to={`/tool/${tool.slug}`} key={tool.id}>
                  <img src={tool.logo} alt="" aria-hidden="true" width="24" height="24" loading="lazy" decoding="async" />
                  <span>{tool.name}</span>
                </Link>
              ))}
            </div>
            <div className="home-tool-marquee-group" aria-hidden="true">
              {marqueeTools.map(tool => (
                <span className="home-tool-marquee-copy" key={`copy-${tool.id}`}>
                  <img src={tool.logo} alt="" aria-hidden="true" width="24" height="24" loading="lazy" decoding="async" />
                  <span>{tool.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section directory-section directory-section-alt home-category-explorer-section">
        <div className="container">
          <div className="home-category-explorer-head">
            <span>Curated AI Tools Directory List</span>
            <h2>Browse the <span>AI tools list</span> by category</h2>
            <p>Navigate our structured AI tool directory across coding, writing, research, design, video and everyday business workflows.</p>
          </div>
          <div className="home-category-carousel-wrap">
            <button
              type="button"
              className="home-category-arrow is-prev"
              onClick={() => scrollCategories(-1)}
              aria-label="Previous categories"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="home-category-explorer home-category-explorer-populated" ref={categoryScrollRef}>
              {populatedCategories.map(category => {
                const matches = category.matches;
                return (
                  <article className="home-category-panel" key={category.id} style={{ '--category-color': category.color }}>
                    <header>
                      <span><LayoutGrid size={15} /></span>
                      <h3>{category.name}</h3>
                      <small>{matches.length} {matches.length === 1 ? 'tool' : 'tools'}</small>
                    </header>
                    <div className="home-category-panel-accent" />
                    <div className={`home-category-panel-list ${matches.length ? '' : 'is-empty'}`}>
                      {matches.length ? matches.map(tool => (
                        <Link to={`/tool/${tool.slug}`} key={tool.id}>
                          <img src={tool.logo} alt="" aria-hidden="true" width="22" height="22" loading="lazy" decoding="async" />
                          <span>{tool.name}</span>
                          <ArrowRight size={12} />
                        </Link>
                      )) : <div><strong>No published tools yet</strong><span>This category is ready for future listings.</span></div>}
                    </div>
                    <Link className="home-category-panel-action" to={`/categories/${category.slug}`} aria-label={`View ${category.name} category`}>View category <ArrowRight size={14} aria-hidden="true" /></Link>
                  </article>
                );
              })}
            </div>
            <button
              type="button"
              className="home-category-arrow is-next"
              onClick={() => scrollCategories(1)}
              aria-label="Next categories"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="home-category-all"><Button to="/categories" variant="primary" icon={ArrowRight} iconPosition="right">View all categories</Button></div>
        </div>
      </section>

      <section className="section directory-section popular-tools-section">
        <div className="container">
          <div className="popular-tools-head">
            <div>
              <span>Top picks on our AI tools website</span>
              <h2>Best AI tools for work and business</h2>
              <p>Discover widely used platforms in our Online AI Tools Directory for professional work, creative projects and growing businesses.</p>
            </div>
            <Link to="/categories">View all <ArrowRight size={17} /></Link>
          </div>
          <div
            className="popular-tools-grid"
            onMouseEnter={() => setIsPopularHovered(true)}
            onMouseLeave={() => setIsPopularHovered(false)}
          >
            {popularTools.map(tool => {
              const domain = tool.websiteUrl ? tool.websiteUrl.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : '';
              return (
              <Link className="popular-tool-card" to={`/tool/${tool.slug}`} key={tool.id}>
                <div className="popular-tool-preview">
                  {tool.screenshot ? (
                    <img
                      src={tool.screenshot}
                      alt={tool.screenshotMeta?.alt || `${tool.name} - ${tool.category}`}
                      width="800"
                      height="450"
                      loading="lazy"
                      decoding="async"
                      fetchPriority="low"
                      onError={event => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = createToolFallback(tool.name, true);
                      }}
                    />
                  ) : (
                    <div className="popular-tool-ui-preview" aria-hidden="true">
                      <div className="popular-tool-ui-bar">
                        <span className="popular-tool-ui-dots"><i /><i /><i /></span>
                        {domain && <span className="popular-tool-ui-domain">{domain}</span>}
                        {tool.pricingType && <span className="popular-tool-ui-badge">{tool.pricingType}</span>}
                      </div>
                      <div className="popular-tool-ui-body">
                        <p>{tool.tagline}</p>
                        {Array.isArray(tool.tasks) && tool.tasks.length > 0 && (
                          <div className="popular-tool-ui-tags">
                            {tool.tasks.slice(0, 2).map(t => <span key={t}>{t}</span>)}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <div className="popular-tool-identity">
                  <img
                    src={tool.logo}
                    alt={tool.name}
                    width="44"
                    height="44"
                    loading="lazy"
                    decoding="async"
                    onError={event => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = createToolFallback(tool.name);
                    }}
                  />
                  <div><h3>{tool.name}{tool.verified && <BadgeCheck size={15} aria-hidden="true" />}</h3><span>{tool.category}</span></div>
                </div>
              </Link>
              );
            })}
            {catalogLoading && popularTools.length < 8 && Array.from({ length: 8 - popularTools.length }, (_, idx) => (
              <div className="popular-tool-card is-skeleton" aria-hidden="true" key={`pop-skel-${idx}`} />
            ))}
          </div>
        </div>
      </section>

      <section className="section directory-section directory-section-alt home-pricing-browse-section" id="pricing">
        <div className="container">
          <SectionHeader label="Free AI Tools Directory & Plans" title="Browse free and paid AI tools by budget" description="Compare free, freemium, paid and trial options before choosing a software plan." to="/free-ai-tools" action="View free tools" />
          <div className="home-pricing-browse-grid">
            {pricingOptions.map(option => {
              const Icon = option.icon;
              return (
                <Link
                  to={option.to}
                  className="home-pricing-browse-card"
                  style={{ '--pricing-color': option.color, textDecoration: 'none' }}
                  aria-label={`Browse ${option.title} AI tools`}
                  key={option.id}
                >
                  <span className="home-pricing-browse-icon"><Icon size={22} /></span>
                  <span className="home-pricing-browse-copy"><strong>{option.title}</strong><small>{option.description}</small></span>
                  <span className="home-pricing-browse-count">{option.count} {option.count === 1 ? 'tool' : 'tools'}</span>
                  <ArrowRight size={17} />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section directory-section home-tasks-section">
        <div className="container">
          <SectionHeader label="Start with your goal" title="What do you want to achieve?" description="Choose a task to compare AI tools designed for that type of work." />
          <div className="grid-tasks home-task-grid">
            {tasks.map(task => <TaskCard key={task.id} task={task} />)}
          </div>
        </div>
      </section>

      <section className="section directory-section directory-section-alt" id="professions">
        <div className="container">
          <SectionHeader label="Built for your role" title="AI tools for professionals and teams" description="Find practical AI software for developers, marketers, creators, founders, researchers and operations teams." to="/ai-finder" action="Get tailored matches" />
          <div className="role-grid">
            {roles.map((role, index) => {
              const Icon = role.icon;
              return (
                <button
                  className="role-card"
                  style={{ '--role-color': role.color }}
                  type="button"
                  onClick={() => navigate(`/search?q=${encodeURIComponent(role.query)}`)}
                  aria-label={`Search AI tools for ${role.name}`}
                  key={role.name}
                >
                  <span className="role-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="role-icon"><Icon size={21} /></span>
                  <span className="role-content"><strong>{role.name}</strong><small>{role.description}</small></span>
                  <span className="role-cta">{role.label} <ArrowRight size={15} /></span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section directory-section home-tasks-section">
        <div className="container home-finder-panel">
          <div className="home-finder-copy">
            <span className="directory-eyebrow"><WandSparkles size={14} /> AI Tool Finder</span>
            <h2>Build the right AI software stack in minutes.</h2>
            <p>Choose your role and budget to get a focused shortlist of tools for your day-to-day work and business goals.</p>
            <Button to="/ai-finder" variant="primary" size="lg" icon={Sparkles} iconPosition="left">Find tools for me</Button>
          </div>
          <div className="home-finder-preview" role="region" aria-label="AI Finder preview">
            <div><span>1</span><p><strong>Select your role</strong><small>Developer, marketer, creator, founder or researcher</small></p></div>
            <div><span>2</span><p><strong>Choose your budget</strong><small>Free, freemium, trial or paid software</small></p></div>
            <div><span>3</span><p><strong>Compare your matches</strong><small>Review tools aligned with your workflow</small></p></div>
          </div>
        </div>
      </section>

      <section className="section directory-section directory-section-alt home-latest-section">
        <div className="container">
          <SectionHeader label="New to the directory" title="Recently added AI tools" description="Explore new software listings and recently published product updates." to="/new-ai-tools" action="View new tools" />
          <div className="directory-latest-list">
            {latestTools.map(tool => (
              <Link to={`/tool/${tool.slug}`} className="directory-latest-row" key={tool.id}>
                <img src={tool.logo} alt={tool.name} width="36" height="36" loading="lazy" decoding="async" />
                <span className="directory-latest-name"><strong>{tool.name}</strong><small>{tool.tagline}</small></span>
                <span className="directory-latest-category">{tool.category}</span>
                <span className="directory-latest-price">{tool.pricingType}</span>
                <ArrowRight size={16} />
              </Link>
            ))}
            {catalogLoading && latestTools.length < 6 && Array.from({ length: 6 - latestTools.length }, (_, idx) => (
              <div className="directory-latest-row is-skeleton" aria-hidden="true" key={`latest-skel-${idx}`} />
            ))}
          </div>
        </div>
      </section>

      <section className="section directory-section home-comparison-section">
        <div className="container">
          <SectionHeader label="Compare AI software" title="Compare leading AI tools side by side" description="Review features, pricing, strengths and limitations before choosing a product." to="/compare-ai-tools" action="View all comparisons" />
          <div className="directory-comparison-grid">
            {comparisons.slice(0, 4).map(item => (
              <Link to={`/compare/${item.slug}`} className="directory-comparison-card" key={item.id}>
                <span>{item.category}</span>
                <div><strong>{item.toolA}</strong><small>vs</small><strong>{item.toolB}</strong></div>
                <p>{item.summary}</p>
                <b>View comparison <ArrowRight size={14} /></b>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section directory-section directory-section-alt home-guides-section">
        <div className="container">
          <SectionHeader label="Best AI Tools Directory" title="Choose the Best AI Tools" description="Use our Online AI Tools Directory to compare features, check real pricing, and pick the right AI tools for your workflow." to="/blog" action="View all guides" />
          <div className="home-guide-grid">
            <Link to="/compare-ai-tools" className="home-guide-card">
              <div className="home-guide-card-top"><i><LayoutGrid size={23} /></i><small>01</small></div>
              <span>AI Tools List</span><h3>Compare features, pricing and limitations</h3><p>Review leading AI tools side by side inside our directory of AI tools and look beyond marketing claims.</p><b>Explore comparisons <ArrowRight size={16} /></b>
            </Link>
            <Link to="/blog" className="home-guide-card">
              <div className="home-guide-card-top"><i><ClipboardCheck size={23} /></i><small>02</small></div>
              <span>Buying guide</span><h3>How to choose AI software for work</h3><p>Use a practical checklist covering output quality, privacy, pricing, support and workflow fit.</p><b>Read the guide <ArrowRight size={16} /></b>
            </Link>
            <Link to="/free-ai-tools" className="home-guide-card">
              <div className="home-guide-card-top"><i><Sparkles size={23} /></i><small>03</small></div>
              <span>Free AI Tools</span><h3>Find AI software with a free plan</h3><p>Browse free and freemium options for development, content, research, marketing and design.</p><b>Browse free tools <ArrowRight size={16} /></b>
            </Link>
          </div>
        </div>
      </section>

      <section className="section directory-section home-about-section">
        <div className="container home-about-directory">
          <div className="home-about-heading">
            <span className="directory-eyebrow">About the directory</span>
            <h2>What is Online AI Tools Directory?</h2>
            <p className="home-about-kicker">A practical way for professionals and businesses to compare AI software.</p>
            <div className="home-about-highlights">
              <div><ShieldCheck size={20} /><span><strong>Independent by design</strong><small>Paid promotion never changes organic results.</small></span></div>
              <div><ClipboardCheck size={20} /><span><strong>Built for comparison</strong><small>Compare tools by task, role, use case and pricing.</small></span></div>
              <div><CircleDollarSign size={20} /><span><strong>Real pricing labels</strong><small>Spot Free, Freemium, Trial and Paid plans upfront.</small></span></div>
              <div><Rocket size={20} /><span><strong>Updated regularly</strong><small>New AI tools and plan changes are reviewed weekly.</small></span></div>
            </div>
          </div>
          <div className="home-about-copy">
            <span className="home-about-copy-label"><Sparkles size={15} /> Better software decisions</span>
            <p>Online AI Tools Directory is an independent AI tools website built for people who want clear answers without digging through twenty open browser tabs. Whether you are a solo freelancer, a product manager, a student, or a growing team in the United States, the United Kingdom, Australia, or India, finding dependable software should take minutes, not an entire afternoon.</p>
            <p>Search engines are crowded with listicles that copy the same ten names and skip the details that actually matter. When you open our AI tools directory, you see what each product actually does, who it is built for, what the free plan allows, and where the tool falls short before you ever type in your email address.</p>
            <p>Our AI tools list is grouped by real-world tasks, industry workflows, and transparent pricing models—including a dedicated section for free and freemium apps. Every listing pulls core details from official product pages or verified founder submissions, and paid sponsorships are always kept separate from organic rankings.</p>
            <p>Software pricing, word credits, and regional availability change often, so we encourage you to confirm current plan limits on the provider's official website before buying an annual subscription.</p>
            <div className="home-about-actions"><Link to="/about">Learn about our standards <ArrowRight size={15} /></Link><Link to="/contact">Suggest a correction <ArrowRight size={15} /></Link></div>
          </div>
        </div>
      </section>

      <section className="section directory-section directory-section-alt home-why-section">
        <div className="container home-why-layout">
          <div className="home-why-intro">
            <span className="directory-eyebrow">Why use our directory</span>
            <h2>Why Use Our Online AI Tools Directory</h2>
            <p>Most people waste hours clicking through random ads and outdated reviews just to find one reliable app. Our Online AI Tools Directory puts verified pricing, real capabilities, and honest limitations in one clean place so you can decide fast.</p>
            <div className="home-why-actions">
              <Link to="/categories" className="btn btn-primary btn-sm">Browse categories <ArrowRight size={14} /></Link>
              <Link to="/submit" className="btn btn-secondary btn-sm">Submit a tool</Link>
            </div>
          </div>
          <div className="home-why-stack">
            <div className="home-why-item">
              <span className="home-why-badge is-indigo"><BriefcaseBusiness size={20} /></span>
              <div>
                <h3>Organized Directory of AI Tools</h3>
                <p>Skip dozens of messy browser tabs. Our curated AI tools list groups verified AI tools by everyday task, profession, and real pricing tier so you can narrow down your options in seconds.</p>
              </div>
            </div>
            <div className="home-why-item">
              <span className="home-why-badge is-sky"><CircleDollarSign size={20} /></span>
              <div>
                <h3>Upfront Pricing &amp; Free Plan Clarity</h3>
                <p>See Free, Freemium, Free Trial, and Paid labels before you click away. You know upfront whether a tool lets you export clean files, requires a credit card, or caps your monthly credits.</p>
              </div>
            </div>
            <div className="home-why-item">
              <span className="home-why-badge is-violet"><ShieldCheck size={20} /></span>
              <div>
                <h3>Independent &amp; Transparent Listings</h3>
                <p>As a trusted AI tools directory, we clearly label any sponsored spots and never let paid placements change organic listings, editorial reviews, or honest pros and cons.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section directory-section home-benefit-section">
        <div className="container">
          <div className="home-benefit-head">
            <span className="directory-eyebrow">Who it is built for</span>
            <h2>Benefit from AI Tools</h2>
            <p>Whether you are scaling a business, publishing content or studying, our best AI tools directory helps you pick software that saves hours every week.</p>
          </div>
          <div className="home-benefit-grid">
            <article className="home-benefit-card is-warm">
              <span className="home-benefit-icon"><BriefcaseBusiness size={20} /></span>
              <h3>Founders &amp; Business Teams</h3>
              <p>Automate repetitive admin, support and outreach using vetted AI tools that fit your team budget and security needs.</p>
              <ul>
                <li><BadgeCheck size={15} /> Compare per-seat and team pricing</li>
                <li><BadgeCheck size={15} /> Spot API and workflow integrations</li>
                <li><BadgeCheck size={15} /> Avoid overlapping subscriptions</li>
              </ul>
            </article>
            <article className="home-benefit-card is-violet">
              <span className="home-benefit-icon"><Megaphone size={20} /></span>
              <h3>Writers, Creators &amp; SEO Teams</h3>
              <p>Find reliable AI tools for drafting, editing, design and video production without sacrificing quality or originality.</p>
              <ul>
                <li><BadgeCheck size={15} /> Test top writing and video tools</li>
                <li><BadgeCheck size={15} /> Check watermark and export rules</li>
                <li><BadgeCheck size={15} /> Discover niche alternatives fast</li>
              </ul>
            </article>
            <article className="home-benefit-card is-sky">
              <span className="home-benefit-icon"><GraduationCap size={20} /></span>
              <h3>Students, Developers &amp; Researchers</h3>
              <p>Explore coding copilots, citation helpers and study apps from our free AI tools list before paying for a plan.</p>
              <ul>
                <li><BadgeCheck size={15} /> Filter zero-cost and freemium tools</li>
                <li><BadgeCheck size={15} /> Find open-source developer stacks</li>
                <li><BadgeCheck size={15} /> Compare capabilities in minutes</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="section directory-section directory-section-alt home-editorial-guide-section">
        <div className="container">
          <div className="home-benefit-head">
            <span className="directory-eyebrow">How we keep listings useful</span>
            <h2>Inside Our Best AI Tools Directory</h2>
            <p>More than a list of links—every listing is structured around real pricing, clear capabilities, and honest limitations.</p>
          </div>
          <div className="home-editorial-prose-card">
            <div className="home-editorial-prose-col">
              <p>New AI apps launch every single day, and plenty of them look great in a short social media clip while falling short during real work. That is why a good directory of AI tools has to do more than collect links.</p>
              <p>When we add or update a product in our AI tools list, we look at the things you actually care about before signing up: what the free tier really gives you, how much the paid plans cost per month, what file formats you can export, and which tasks the software handles well.</p>
            </div>
            <div className="home-editorial-prose-col">
              <p>Instead of writing vague praise, every profile in our Online AI Tools Directory lists both strengths and honest drawbacks. If an app has strict word limits, requires a credit card for a trial, or works better for small teams than solo users, we say so plainly.</p>
              <p>We also keep our Directory of AI Tools practical for everyday buyers, explaining what each tool creates and which comparable alternatives are worth checking before you commit to a monthly bill.</p>
            </div>
            <div className="home-editorial-prose-cta">
              <Link to="/categories" className="btn btn-primary btn-sm">Explore AI Tools List <ArrowRight size={14} /></Link>
              <Link to="/compare-ai-tools" className="btn btn-secondary btn-sm">Compare Tools</Link>
            </div>
          </div>
          <div className="home-editorial-cards">
            <div className="home-editorial-card">
              <span className="home-editorial-icon"><CircleDollarSign size={18} /></span>
              <strong>Real Pricing Checks</strong>
              <p>We check official pricing pages so you know starting rates, free-plan caps, and per-seat costs before clicking through.</p>
            </div>
            <div className="home-editorial-card">
              <span className="home-editorial-icon"><ShieldCheck size={18} /></span>
              <strong>Honest Trade-Offs</strong>
              <p>Every tool has limits. Listing both pros and cons helps you avoid paying for software that misses a key feature.</p>
            </div>
            <div className="home-editorial-card">
              <span className="home-editorial-icon"><LayoutGrid size={18} /></span>
              <strong>Clear Alternatives</strong>
              <p>If one product feels too pricey or complex, each profile links to comparable AI tools in the exact same category.</p>
            </div>
            <div className="home-editorial-card">
              <span className="home-editorial-icon"><Rocket size={18} /></span>
              <strong>Direct Official Links</strong>
              <p>Every listing sends you straight to the official product website with zero sketchy redirects or hidden tracking hoops.</p>
            </div>
            <div className="home-editorial-card">
              <span className="home-editorial-icon"><Gift size={18} /></span>
              <strong>Free-Tier Clarity</strong>
              <p>Spot which apps offer truly usable free plans versus short trials that lock exports or require a credit card.</p>
            </div>
            <div className="home-editorial-card">
              <span className="home-editorial-icon"><ClipboardCheck size={18} /></span>
              <strong>Regular Updates</strong>
              <p>New launches and plan changes are reviewed regularly so our Best AI Tools Directory stays accurate and helpful.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section directory-section home-playbook-section">
        <div className="container">
          <div className="home-benefit-head" style={{ maxWidth: '820px' }}>
            <span className="directory-eyebrow">10-minute buyer routine</span>
            <h2>How to Pick the Best AI Tools for Your Work</h2>
            <p>You do not need to test twenty apps to build a reliable stack. Follow this simple three-step routine inside our AI Tools Directory to make a confident pick in ten minutes.</p>
          </div>
          <div className="home-playbook-grid">
            <article className="home-playbook-card is-step">
              <div className="home-playbook-top">
                <span className="home-playbook-step">Step 01</span>
                <span className="home-playbook-icon"><LayoutGrid size={17} /></span>
              </div>
              <h3>Start With One Clear Task</h3>
              <p>Skip broad searches like "best AI app" and name the exact job you want help with—such as drafting cold emails, editing short videos, checking code, or summarizing research PDFs. Then open that specific category in our directory of AI tools to see software built for that exact job.</p>
            </article>
            <article className="home-playbook-card is-step">
              <div className="home-playbook-top">
                <span className="home-playbook-step">Step 02</span>
                <span className="home-playbook-icon"><CircleDollarSign size={17} /></span>
              </div>
              <h3>Filter by Budget and Limits</h3>
              <p>Decide upfront whether you want a zero-cost app, a freemium plan to test at your own pace, or a paid business plan. Checking starting prices, watermark rules, and export formats right inside our AI tools list eliminates bad fits immediately and saves you from surprise paywalls.</p>
            </article>
            <article className="home-playbook-card is-step">
              <div className="home-playbook-top">
                <span className="home-playbook-step">Step 03</span>
                <span className="home-playbook-icon"><ClipboardCheck size={17} /></span>
              </div>
              <h3>Test Two or Three Finalists</h3>
              <p>Line up your top two or three picks side by side, then run the exact same prompt or sample file through each one. Keep the tool that gives you clean, usable results with the least amount of manual fixing, and start on a monthly plan before paying for a full year.</p>
            </article>
          </div>
          <div className="home-playbook-grid" style={{ marginTop: '1.4rem' }}>
            <article className="home-playbook-card is-tip">
              <div className="home-playbook-top">
                <span className="home-playbook-step is-tip">Tip 01</span>
                <span className="home-playbook-icon is-tip"><Gift size={17} /></span>
              </div>
              <h3>Check Free-Tier Caps Carefully</h3>
              <p>Many AI tools advertise a free plan that only covers a few test runs or locks high-resolution exports. Our AI Tools Directory notes those limits clearly so you know whether a free tier actually works for daily tasks or is just a quick preview.</p>
            </article>
            <article className="home-playbook-card is-tip">
              <div className="home-playbook-top">
                <span className="home-playbook-step is-tip">Tip 02</span>
                <span className="home-playbook-icon is-tip"><ShieldCheck size={17} /></span>
              </div>
              <h3>Look at Data &amp; Privacy Terms</h3>
              <p>Before pasting client notes, source code, or private business documents into any app, check whether the provider trains on user inputs or offers opt-out controls. Comparing those details side by side in our Best AI Tools Directory keeps your team safe.</p>
            </article>
            <article className="home-playbook-card is-tip">
              <div className="home-playbook-top">
                <span className="home-playbook-step is-tip">Tip 03</span>
                <span className="home-playbook-icon is-tip"><Sparkles size={17} /></span>
              </div>
              <h3>Avoid Paying for Overlapping Apps</h3>
              <p>It is easy to end up with three separate subscriptions that all do the same writing or image work. Review our Online AI Tools Directory categories first so you can pick one flexible tool that covers your main workflow cleanly.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section directory-section directory-section-alt home-submit-process-section">
        <div className="container">
          <div className="home-submit-process-head">
            <span className="directory-eyebrow">For AI founders &amp; makers</span>
            <h2>Submit Your AI Tool to Our Directory</h2>
            <p>Get your product listed in our Online AI Tools Directory so buyers, teams and creators can discover and compare it.</p>
          </div>
          <div className="home-submit-steps">
            <article className="home-submit-step is-step-1">
              <span className="home-step-num">1</span>
              <span className="home-step-icon"><Rocket size={19} /></span>
              <h3>Submit your product</h3>
              <p>Share your official website URL, category, core features and transparent pricing details in a few minutes.</p>
            </article>
            <span className="home-step-arrow" aria-hidden="true"><ArrowRight size={18} /></span>
            <article className="home-submit-step is-step-2">
              <span className="home-step-num">2</span>
              <span className="home-step-icon"><Camera size={19} /></span>
              <h3>Pricing &amp; visual check</h3>
              <p>We verify your live homepage, free plan limits, screenshots and product description for accuracy.</p>
            </article>
            <span className="home-step-arrow" aria-hidden="true"><ArrowRight size={18} /></span>
            <article className="home-submit-step is-step-3">
              <span className="home-step-num">3</span>
              <span className="home-step-icon"><ClipboardCheck size={19} /></span>
              <h3>Directory listing review</h3>
              <p>Our editorial team reviews strengths, limitations and category placement in our AI tools list.</p>
            </article>
            <span className="home-step-arrow" aria-hidden="true"><ArrowRight size={18} /></span>
            <article className="home-submit-step is-step-4">
              <span className="home-step-num">4</span>
              <span className="home-step-icon"><ShieldCheck size={19} /></span>
              <h3>Go live &amp; reach buyers</h3>
              <p>Your listing goes live in the Best AI Tools Directory with optional featured or verified placement.</p>
            </article>
          </div>
          <div className="home-submit-process-cta">
            <Link to="/submit" className="btn btn-primary btn-md">Submit Your AI Tool <ArrowRight size={15} /></Link>
            <Link to="/pricing" className="btn btn-secondary btn-md">View Listing Plans</Link>
          </div>
        </div>
      </section>

      <section className="section directory-section directory-faq-section">
        <div className="container directory-faq-layout">
          <div className="directory-faq-intro">
            <span className="directory-eyebrow">Common questions</span>
            <h2>Questions about choosing AI tools</h2>
            <p>Clear answers about using our Online AI Tools Directory, comparing software, checking prices and finding free AI tools.</p>
            <div className="directory-faq-visual" aria-hidden="true">
              <div className="directory-faq-visual-top"><i /><i /><i /></div>
              <div className="directory-faq-visual-body">
                <span className="directory-faq-visual-icon"><CircleHelp size={40} /></span>
                <div><b>Need help choosing?</b><small>Practical answers for better software decisions.</small></div>
                <span className="directory-faq-visual-line is-wide" />
                <span className="directory-faq-visual-line" />
                <span className="directory-faq-visual-line is-short" />
              </div>
            </div>
          </div>
          <div className="directory-faq-list">
            <details open><summary>What is an AI tools directory?</summary><p>An AI tools directory (or directory of AI tools) is an organized AI tools website that groups the best AI tools into a searchable AI tools list by task, category, pricing, and use case so you can compare software without opening dozens of tabs.</p></details>
            <details><summary>How should I compare AI tools?</summary><p>Compare the features you actually need, total monthly cost, free-plan limits, export options, privacy terms, support, and how well the app fits your existing workflow. You can line up two or three products side by side on our comparison page.</p></details>
            <details><summary>Does payment improve organic ranking?</summary><p>No. Sponsored placements are always clearly labeled and kept completely separate from organic listings, comparison tables, and editorial conclusions.</p></details>
            <details><summary>Can I find free AI tools?</summary><p>Yes. Use the pricing filters or visit our Free AI Tools page to browse products with zero-cost or freemium access across coding, writing, research, design, and video.</p></details>
            <details><summary>What is the difference between Free and Freemium AI tools?</summary><p>Free AI tools let you use core features without paying, while Freemium tools offer a free starter plan with daily or monthly usage limits and optional paid upgrades for heavier use or team seats.</p></details>
            <details><summary>Are prices available in USD and GBP?</summary><p>Providers may display prices in US dollars, pounds sterling, or local currency. Always confirm taxes, exchange rates, and regional availability on the official product website before purchasing.</p></details>
            <details><summary>How can founders submit a product to this Best AI Tools Directory?</summary><p>Founders can submit their product in a few minutes from the Submit Tool page. Our team checks the official website, pricing details, and product summary before publishing it to the AI tools list.</p></details>
            <details><summary>How often are listings updated?</summary><p>Listings are reviewed whenever product details or pricing plans change, and recently added AI tools appear in their own section for easy discovery.</p></details>
          </div>
        </div>
      </section>

      {(blogsLoading || latestBlogs.length > 0) && (
        <section className="section directory-section directory-section-alt home-blog-section">
          <div className="container">
            <SectionHeader
              label="From the blog"
              title="Latest AI guides & tool reviews"
              description="In-depth reviews, feature comparisons, and practical workflows from our editorial team."
              to="/blog"
              action="View all posts"
            />
            <div className="blog-related-grid">
              {latestBlogs.length > 0 ? latestBlogs.map(article => (
                <Link to={`/blog/${article.slug}`} className="blog-related-card home-blog-card" key={article.slug}>
                  <BlogVisual article={article} />
                  <span>{article.category}{article.readTime ? ` · ${article.readTime}` : ''}</span>
                  <strong>{article.title}</strong>
                  {(article.intro || article.excerpt) && (
                    <p>{article.intro || article.excerpt}</p>
                  )}
                  <b>Read article <ArrowRight size={14} /></b>
                </Link>
              )) : Array.from({ length: 3 }, (_, idx) => (
                <div className="blog-related-card home-blog-card is-skeleton" aria-hidden="true" key={`blog-skel-${idx}`} />
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}

function createToolFallback(name, wide = false) {
  const width = wide ? 900 : 120;
  const height = wide ? 506 : 120;
  const label = wide ? 'AI TOOL PREVIEW' : (name?.trim()?.charAt(0) || 'A').toUpperCase();
  const fontSize = wide ? 52 : 54;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#171b2b"/><stop offset="1" stop-color="#090b12"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="${wide ? 720 : 90}" cy="${wide ? 70 : 25}" r="${wide ? 190 : 38}" fill="#4f46e5" opacity=".22"/><text x="50%" y="50%" fill="#c7d2fe" font-family="Arial,sans-serif" font-size="${fontSize}" font-weight="700" text-anchor="middle" dominant-baseline="middle" letter-spacing="3">${label}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function SectionHeader({ label, title, description, to, action }) {
  return (
    <div className="directory-section-head">
      <div><span>{label}</span><h2>{title}</h2><p>{description}</p></div>
      {to && action && <Link to={to}>{action}<ArrowRight size={15} /></Link>}
    </div>
  );
}
