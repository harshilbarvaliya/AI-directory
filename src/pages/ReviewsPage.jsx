import React from 'react';
import { Award, Star, CheckCircle2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCatalogData } from '../utils/catalogOverrides';

export default function ReviewsPage() {
  const { tools } = useCatalogData();
  return (
    <div className="page-wrapper container">
      <div className="page-hero">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#fbbf24', fontSize: '0.8125rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          <Award size={14} />
          Editorial Teardowns
        </div>
        <h1 className="page-hero-title">Editorial Reviews & Benchmarks</h1>
        <p className="page-hero-desc">
          In-depth hands-on evaluations, real workflow test scores, and transparent verdict breakdowns.
        </p>
      </div>

      <div className="editorial-review-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {tools.slice(0, 6).map(tool => (
          <div key={tool.id} className="glass-card" style={{ padding: '1.75rem', borderRadius: '20px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <img src={tool.logo} alt={tool.name} width="48" height="48" loading="lazy" decoding="async" style={{ width: '48px', height: '48px', borderRadius: '12px', objectFit: 'cover' }} />
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: 'var(--text-primary)' }}>{tool.name}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#d97706', fontSize: '0.8125rem', fontWeight: '700' }}>
                  <Star size={13} fill="#f59e0b" stroke="none" />
                  <span>{tool.rating} / 5.0 Editorial Score</span>
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '1.25rem', flex: 1 }}>
              {tool.tagline}
            </p>

            <div style={{ padding: '0.875rem', borderRadius: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              <strong>Best For:</strong> {tool.bestFor}
            </div>

            <Link to={`/tool/${tool.slug}`} className="btn btn-primary btn-sm" style={{ width: '100%' }}>
              Read Full Breakdown
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
