import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import ToolCard from '../components/cards/ToolCard';
import NotFoundPage from './NotFoundPage';
import { categories, tools } from '../data/mockData';
import { useCatalogData } from '../utils/catalogOverrides';

export default function CategoryDetailPage() {
  const { slug } = useParams();
  const { tools: liveTools, categories: liveCategories } = useCatalogData();
  const baseBySlug = categories.find(c => c.slug === slug);
  const category = liveCategories.find(c => c.slug === slug) || (baseBySlug ? liveCategories.find(c => c.id === baseBySlug.id) : null);

  if (!category) return <NotFoundPage />;
  const baseCategory = categories.find(c => c.id === category.id);
  const categoryTools = liveTools.filter(
    t =>
      t.categorySlug === category.slug ||
      t.relatedCategory === category.slug ||
      (baseCategory && (t.categorySlug === baseCategory.slug || t.relatedCategory === baseCategory.slug))
  );

  return (
    <div className="page-wrapper container">
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span className="breadcrumb-separator" aria-hidden="true">/</span>
        <Link to="/categories">Categories</Link>
        <span className="breadcrumb-separator" aria-hidden="true">/</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{category.name}</span>
      </nav>

      {/* Category Hero */}
      <div className="page-feature-hero">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: category.color || 'var(--accent-primary)', fontSize: '0.8125rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          <Sparkles size={14} />
          Category Spotlight
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
          Best {category.name} AI Tools
        </h1>
        <p style={{ fontSize: '1.0625rem', color: 'var(--text-secondary)', maxWidth: '780px', lineHeight: '1.6', marginBottom: '1.5rem' }}>
          {category.description}
        </p>

        {category.popularTasks && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: '600' }}>Popular Tasks:</span>
            {category.popularTasks.map((t, idx) => (
              <span key={idx} style={{ fontSize: '0.75rem', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', padding: '0.2rem 0.6rem', borderRadius: '9999px', color: 'var(--text-secondary)' }}>
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Category Tools Grid */}
      <div className="section-header">
        <h2 className="section-title" style={{ fontSize: '1.75rem' }}>
          Top Rated Tools in {category.name} ({categoryTools.length})
        </h2>
      </div>

      {categoryTools.length > 0 ? (
        <div className="grid-tools">
          {categoryTools.map(tool => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="category-awaiting-listings">
          <Sparkles size={26} />
          <h3>This category is open for new listings</h3>
          <p>We have not published a reviewed product in this category yet. Browse the full directory or submit a relevant tool for consideration.</p>
          <div><Link className="btn btn-secondary" to="/categories">Browse categories</Link><Link className="btn btn-primary" to="/submit">Submit a tool</Link></div>
        </div>
      )}
      <section className="content-section"><h2>Browse and compare</h2><div className="simple-grid">
        <div className="simple-panel"><h3>Filters</h3><p>Explore free, freemium, and popular AI software across categories.</p><Link className="btn btn-secondary btn-sm" to="/categories">All categories</Link></div>
        <div className="simple-panel"><h3>Featured tools</h3><p>Promotional placements appear separately and always carry a visible Sponsored label.</p></div>
        <div className="simple-panel"><h3>Compare options</h3><p>Review pricing, core features, and ideal users side by side.</p><Link className="btn btn-secondary btn-sm" to="/compare-ai-tools">View comparisons</Link></div>
        <div className="simple-panel"><h3>Alternatives</h3><p>Explore lower-cost, free, and specialist options.</p><Link className="btn btn-secondary btn-sm" to="/ai-tool-alternatives">Find alternatives</Link></div>
      </div></section>
      <section className="content-section"><h2>Frequently asked questions</h2><div className="simple-grid"><div className="simple-panel"><h3>How are tools ordered?</h3><p>Tools are ordered by relevance, listing completeness, freshness and editorial signals. Payment does not affect organic ranking.</p></div><div className="simple-panel"><h3>Are all tools verified?</h3><p>No. Verification appears only when ownership and listing details have been checked.</p></div></div></section>
      <section className="content-section"><h2>Related categories</h2><div style={{display:'flex',gap:'.5rem',flexWrap:'wrap'}}>{categories.filter(c=>c.id!==category.id).slice(0,4).map(c=><Link className="btn btn-secondary btn-sm" to={`/categories/${c.slug}`} key={c.id}>{c.name}</Link>)}</div></section>
    </div>
  );
}
