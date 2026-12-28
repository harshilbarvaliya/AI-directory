import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  GitCompare,
  Home,
  Sparkles,
  UserRound,
  WandSparkles
} from 'lucide-react';
import BlogVisual from '../components/common/BlogVisual';
import { getMergedBlogArticles, useBlogData } from '../utils/catalogOverrides';
import { renderMarkdown, splitMarkdownByH2 } from '../utils/renderMarkdown';

export default function BlogArticlePage() {
  const { slug } = useParams();
  const { articles: blogArticles, loading } = useBlogData();
  const [fullArticle, setFullArticle] = useState(() => {
    const ssr = typeof window !== 'undefined' ? window.__SSR_BLOG__ : null;
    if (ssr?.blogPosts?.length) {
      const blogMap = {};
      for (const item of ssr.blogPosts) blogMap[item.blog_id] = item;
      const authorMap = {};
      for (const item of ssr.authors || []) authorMap[item.author_id] = item;
      const merged = getMergedBlogArticles(blogMap, authorMap);
      return merged.find((a) => a.slug === slug) || null;
    }
    return null;
  });
  const [singleLoading, setSingleLoading] = useState(() => {
    const ssr = typeof window !== 'undefined' ? window.__SSR_BLOG__ : null;
    return !(ssr?.blogPosts?.some((p) => p.slug === slug || p.blog_id === slug));
  });
  const article = fullArticle || blogArticles.find(item => item.slug === slug);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const ssr = typeof window !== 'undefined' ? window.__SSR_BLOG__ : null;
    if (ssr?.blogPosts?.length) {
      const blogMap = {};
      for (const item of ssr.blogPosts) blogMap[item.blog_id] = item;
      const authorMap = {};
      for (const item of ssr.authors || []) authorMap[item.author_id] = item;
      const merged = getMergedBlogArticles(blogMap, authorMap);
      const ssrMatch = merged.find((a) => a.slug === slug);
      if (ssrMatch) {
        setFullArticle(ssrMatch);
        setSingleLoading(false);
        return () => { cancelled = true; };
      }
    }

    setFullArticle(null);
    setSingleLoading(true);
    fetch(`/api/catalog-overrides?blog=${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (cancelled || !payload?.blogPosts?.length) return;
        const blogMap = {};
        for (const item of payload.blogPosts) blogMap[item.blog_id] = item;
        const authorMap = {};
        for (const item of payload.authors || []) authorMap[item.author_id] = item;
        const merged = getMergedBlogArticles(blogMap, authorMap);
        const found = merged.find((a) => a.slug === slug);
        if (found) setFullArticle(found);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setSingleLoading(false);
      });
    return () => { cancelled = true; };
  }, [slug]);

  const mdSections = article?.content ? splitMarkdownByH2(article.content) : [];
  const tocItems = mdSections.length > 0
    ? [
        ...mdSections.map(s => ({ id: s.id, text: s.heading || 'Overview' })),
        { id: 'faqs', text: 'FAQs' },
        { id: 'author', text: 'About the author' },
      ]
    : [
        { id: 'overview', text: 'Overview' },
        ...(Array.isArray(article?.points) && article.points.length > 0 ? [{ id: 'checklist', text: 'Practical checklist' }] : []),
        { id: 'faqs', text: 'FAQs' },
        { id: 'author', text: 'About the author' },
      ];

  const [activeTocId, setActiveTocId] = useState(tocItems[0]?.id || 'overview');
  const [readProgress, setReadProgress] = useState(0);
  const tocListRef = useRef(null);
  const articleBodyRef = useRef(null);

  useEffect(() => {
    if (!article) return;
    const ids = tocItems.map(t => t.id);
    if (!ids.length) return;
    setActiveTocId(ids[0]);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveTocId(visible[0].target.id);
        }
      },
      { rootMargin: '-15% 0px -65% 0px', threshold: 0 }
    );
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [article?.slug, article?.content]);

  useEffect(() => {
    if (!article) return;
    const onScroll = () => {
      const el = articleBodyRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.5);
      const passed = Math.min(total, Math.max(0, -rect.top + window.innerHeight * 0.2));
      setReadProgress(Math.round((passed / total) * 100));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [article?.slug]);

  useEffect(() => {
    const list = tocListRef.current;
    if (!list) return;
    const activeLink = list.querySelector('a.is-active');
    if (activeLink) {
      activeLink.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeTocId]);

  if ((!article && (loading || singleLoading)) || (singleLoading && !article?.content)) {
    return (
      <article className="blog-detail-page blog-minimal-article-page">
        <div className="container blog-minimal-shell">
          <div className="route-loader" role="status" aria-live="polite" style={{ minHeight: '55vh' }}>
            <span className="route-loader-spinner" aria-hidden="true" />
          </div>
        </div>
      </article>
    );
  }

  if (!article) return <Navigate to="/blog" replace />;

  const related = blogArticles
    .filter(item => item.slug !== article.slug && item.category === article.category)
    .concat(blogArticles.filter(item => item.slug !== article.slug && item.category !== article.category))
    .slice(0, 3);

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => { });
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const faqs = Array.isArray(article.faqs) && article.faqs.length > 0
    ? article.faqs
    : [
        {
          q: `How should I evaluate tools in ${(article.category || 'this category').toLowerCase()}?`,
          a: 'Start with a concrete real-world task from your workflow, test at least two shortlisted tools with identical inputs, and compare output quality, editing time, and total monthly cost.'
        },
        {
          q: 'Should I start with a free or paid plan?',
          a: 'Use free tiers or trials first to validate output quality and export limits before committing to an annual or team subscription.'
        },
        {
          q: 'What should teams check regarding data privacy?',
          a: 'Confirm whether your prompts and uploaded files are excluded from model training by default, and check SOC 2, GDPR, or workspace access controls.'
        }
      ];

  return (
    <article className="blog-detail-page blog-minimal-article-page">
      <div className="container blog-minimal-shell">
        <div className="blog-minimal-topbar">
          <Link to="/blog" className="blog-minimal-back">
            <ArrowLeft size={14} />
            <span>All Blogs</span>
          </Link>
          <button
            type="button"
            className="blog-minimal-share-btn"
            onClick={handleCopyLink}
            title={copied ? 'Link copied!' : 'Copy article link'}
            aria-label="Copy article link"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>
        </div>

        <header className="blog-minimal-header">
          {article.category && <span className="blog-header-pill">{article.category}</span>}
          <h1>{article.title}</h1>
          <div className="blog-minimal-meta">
            <span>Last Updated: <time>{article.date}</time></span>
            <span>·</span>
            <span><UserRound size={13} /> {article.author}</span>
            {article.readTime && (
              <>
                <span>·</span>
                <span><Clock3 size={13} /> {article.readTime}</span>
              </>
            )}
          </div>
        </header>

        <div className="blog-minimal-layout">
          {/* Left Sticky TOC */}
          <aside className="blog-minimal-left" aria-label="Table of contents">
            <div className="blog-toc-card">
              <div className="blog-toc-header">
                <strong>Table of Contents</strong>
                <span className="blog-toc-pct">{readProgress}%</span>
              </div>
              <div className="blog-toc-progress" aria-hidden="true">
                <span style={{ width: `${readProgress}%` }} />
              </div>
              <ul ref={tocListRef}>
                {tocItems.map(item => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={activeTocId === item.id ? 'is-active' : ''}
                      title={item.text}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveTocId(item.id);
                        document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Center Main Article */}
          <div className="blog-minimal-main" ref={articleBodyRef}>
            <div className="blog-minimal-cover">
              <BlogVisual article={article} large />
            </div>

            {mdSections.length > 0 ? (
              <>
                {mdSections.map((sec, sIdx) => (
                  <section key={sec.id} id={sec.id} className="blog-minimal-section blog-section-card">
                    <div className="tool-profile-markdown blog-markdown-prose" style={{ borderTop: 'none', paddingTop: 0, marginTop: 0 }}>
                      {sIdx === 0 && !sec.heading && article.intro && <p>{article.intro}</p>}
                      {sec.heading && <h2>{sec.heading}</h2>}
                      {sec.body && renderMarkdown(sec.body, { inlineImages: article.inlineImages })}
                    </div>
                  </section>
                ))}
              </>
            ) : (
            <>
            <section id="overview" className="blog-minimal-section blog-section-card">
              {article.intro && <p>{article.intro}</p>}
              {Array.isArray(article.contentBlocks) && article.contentBlocks.length > 0 ? (
                <div className="tool-profile-markdown" style={{ borderTop: 'none', paddingTop: 0, marginTop: article.intro ? '1rem' : 0 }}>
                  {article.contentBlocks.map((block, bIdx) => (
                    <div key={block.id || bIdx} style={{ marginBottom: '1.75rem' }}>
                      {block.heading && <h2>{block.heading}</h2>}
                      {block.markdown && renderMarkdown(block.markdown, { inlineImages: article.inlineImages })}
                      {block.image && (
                        <figure style={{ margin: '1.15rem 0 0', borderRadius: '14px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                          <img
                            src={block.image}
                            alt={block.imageAlt || block.heading || article.title}
                            loading="lazy"
                            decoding="async"
                            style={{ width: '100%', height: 'auto', display: 'block' }}
                          />
                        </figure>
                      )}
                    </div>
                  ))}
                </div>
              ) : article.content ? (
                <div className="tool-profile-markdown blog-markdown-prose" style={{ borderTop: 'none', paddingTop: 0, marginTop: article.intro ? '1rem' : 0 }}>
                  {renderMarkdown(article.content, { inlineImages: article.inlineImages })}
                </div>
              ) : (
                <>
                  <h2>Start with the workflow, not the feature list</h2>
                  <p>
                    Product pages are useful for understanding what a tool can do, but the final decision should reflect your own inputs, expected output quality, and the time required to review the result. Regional pricing and availability can also change, so confirm current terms directly with the provider.
                  </p>
                </>
              )}
            </section>

            {Array.isArray(article.points) && article.points.length > 0 && (
              <section id="checklist" className="blog-minimal-section blog-checklist-panel">
                <h2>What to check before you choose</h2>
                <ul>
                  {article.points.map(point => (
                    <li key={point}>
                      <CheckCircle2 size={18} />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section id="decision" className="blog-minimal-section">
              {!article.content && (
                <>
                  <h2>Run one fair, repeatable comparison</h2>
                  <p>
                    Use the same brief, source material, and success criteria across every tool. Record output quality, required edits, processing time, and plan limits. A product that performs consistently on your real task is usually a safer choice than one with the longest feature list.
                  </p>
                </>
              )}
              {(article.calloutText || !article.content) && (
                <div className="blog-callout">
                  <strong>{article.calloutTitle || 'Editorial reminder'}</strong>
                  <p>{article.calloutText || 'Online AI Tools Directory provides independent discovery information. Features, pricing, and provider terms can change, so verify important commercial details before purchasing.'}</p>
                </div>
              )}
            </section>
            </>
            )}

            <section id="faqs" className="blog-minimal-section blog-section-card">
              <h2>FAQs</h2>
              <div className="blog-faq-list">
                {faqs.map((faq, idx) => (
                  <details key={idx} className="blog-faq-item">
                    <summary>
                      <span>{faq.q}</span>
                      <ChevronDown size={16} />
                    </summary>
                    <p>{faq.a}</p>
                  </details>
                ))}
              </div>
            </section>

            <section id="author" className="blog-author-card">
              <div className="blog-author-avatar">
                {article.authorAvatar ? (
                  <img
                    src={article.authorAvatar}
                    alt={article.author}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                  />
                ) : (
                  <UserRound size={20} />
                )}
              </div>
              <div>
                <strong>{article.author}</strong>
                <p>{article.authorBio || 'Independent Online AI Tools Directory editorial team reviewing software workflows, pricing models, and practical tool trade-offs.'}</p>
              </div>
            </section>
          </div>

          {/* Right Sticky Action Cards */}
          <aside className="blog-minimal-right" aria-label="Recommended tools">
            <div className="blog-promo-card">
              <span className="blog-promo-icon"><WandSparkles size={18} /></span>
              <strong>Find the Right AI Tool</strong>
              <p>Match your task, team size, and budget to verified AI tools in seconds.</p>
              <Link to="/ai-finder" className="btn btn-primary btn-sm">
                Open AI Finder <ArrowRight size={14} />
              </Link>
              <Link to="/categories" className="btn btn-secondary btn-sm">
                Browse Categories
              </Link>
            </div>

            <div className="blog-promo-card">
              <span className="blog-promo-icon"><GitCompare size={18} /></span>
              <strong>Compare Tools Side by Side</strong>
              <p>Evaluate pricing, features, and limitations across 2 or 3 AI tools.</p>
              <Link to="/compare-ai-tools" className="btn btn-primary btn-sm">
                Compare AI Tools <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>

        <section className="blog-related" aria-labelledby="related-guides-title">
          <header>
            <div>
              <span className="blog-eyebrow">Keep reading</span>
              <h2 id="related-guides-title">Recent Articles</h2>
            </div>
            <Link to="/blog">View all posts <ArrowRight size={16} /></Link>
          </header>
          <div className="blog-related-grid">
            {related.map(item => (
              <Link to={`/blog/${item.slug}`} className="blog-related-card" key={item.slug}>
                <BlogVisual article={item} />
                <span>{item.category} · {item.readTime}</span>
                <strong>{item.title}</strong>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
