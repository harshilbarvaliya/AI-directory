import React, { useState } from 'react';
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
import { blogArticles, getBlogArticle } from '../data/blogData';

export default function BlogArticlePage() {
  const { slug } = useParams();
  const article = getBlogArticle(slug);
  const [copied, setCopied] = useState(false);

  if (!article) return <Navigate to="/blog" replace />;

  const related = blogArticles
    .filter(item => item.slug !== article.slug && item.category === article.category)
    .concat(blogArticles.filter(item => item.slug !== article.slug && item.category !== article.category))
    .slice(0, 3);

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const faqs = [
    {
      q: `How should I evaluate tools in ${article.category.toLowerCase()}?`,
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
      <div className="container">
        <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/"><Home size={14} /> Home</Link>
          <span>/</span>
          <Link to="/blog">Blog</Link>
          <span>/</span>
          <span>{article.category}</span>
        </nav>

        <header className="blog-minimal-header">
          <span className="blog-category-pill">{article.category}</span>
          <h1>{article.title}</h1>
          <p>{article.excerpt}</p>
          <div className="blog-minimal-meta">
            <span><UserRound size={14} /> {article.author}</span>
            <span>·</span>
            <time>{article.date}</time>
            <span>·</span>
            <span><Clock3 size={14} /> {article.readTime}</span>
          </div>
        </header>

        <div className="blog-minimal-layout">
          {/* Left Sticky TOC & Share */}
          <aside className="blog-minimal-left" aria-label="Table of contents">
            <div className="blog-toc-card">
              <strong>Table of Contents</strong>
              <ul>
                <li><a href="#overview">Overview</a></li>
                <li><a href="#checklist">Practical checklist</a></li>
                <li><a href="#decision">Decision framework</a></li>
                <li><a href="#faqs">FAQs</a></li>
                <li><a href="#author">About the author</a></li>
              </ul>
            </div>

            <div className="blog-share-card">
              <strong>Share article</strong>
              <button type="button" onClick={handleCopyLink}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Link copied' : 'Copy link'}</span>
              </button>
              <Link to="/blog" className="blog-back-link">
                <ArrowLeft size={14} /> All blog posts
              </Link>
            </div>
          </aside>

          {/* Center Main Article */}
          <div className="blog-minimal-main">
            <div className="blog-minimal-cover">
              <BlogVisual article={article} large />
            </div>

            <section id="overview" className="blog-minimal-section">
              <h2>Start with the workflow, not the feature list</h2>
              <p>{article.intro}</p>
              <p>
                Product pages are useful for understanding what a tool can do, but the final decision should reflect your own inputs, expected output quality, and the time required to review the result. Regional pricing and availability can also change, so confirm current terms directly with the provider.
              </p>
            </section>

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

            <section id="decision" className="blog-minimal-section">
              <h2>Run one fair, repeatable comparison</h2>
              <p>
                Use the same brief, source material, and success criteria across every tool. Record output quality, required edits, processing time, and plan limits. A product that performs consistently on your real task is usually a safer choice than one with the longest feature list.
              </p>
              <div className="blog-callout">
                <strong>Editorial reminder</strong>
                <p>AI Directory provides independent discovery information. Features, pricing, and provider terms can change, so verify important commercial details before purchasing.</p>
              </div>
            </section>

            <section id="faqs" className="blog-minimal-section">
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
                <UserRound size={20} />
              </div>
              <div>
                <strong>{article.author}</strong>
                <p>Independent AI Directory editorial team reviewing software workflows, pricing models, and practical tool trade-offs.</p>
              </div>
            </section>
          </div>

          {/* Right Sticky Action Cards */}
          <aside className="blog-minimal-right" aria-label="Recommended tools">
            <div className="blog-promo-card">
              <span className="blog-promo-icon"><WandSparkles size={18} /></span>
              <strong>Need a tool recommendation?</strong>
              <p>Match your task, team size, and budget to shortlisted AI tools in seconds.</p>
              <Link to="/ai-finder" className="btn btn-primary btn-sm">
                Open AI Finder <ArrowRight size={14} />
              </Link>
            </div>

            <div className="blog-promo-card">
              <span className="blog-promo-icon"><GitCompare size={18} /></span>
              <strong>Compare tools side by side</strong>
              <p>Evaluate pricing, features, and limitations across 2 or 3 AI tools.</p>
              <Link to="/compare" className="btn btn-secondary btn-sm">
                Compare AI Tools <ArrowRight size={14} />
              </Link>
            </div>

            <div className="blog-promo-card">
              <span className="blog-promo-icon"><Sparkles size={18} /></span>
              <strong>Explore all categories</strong>
              <p>Browse 60+ focused AI software categories by workflow.</p>
              <Link to="/categories" className="btn btn-secondary btn-sm">
                Browse Categories <ArrowRight size={14} />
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
