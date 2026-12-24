import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import Button from '../components/common/Button';
import ToolCard from '../components/cards/ToolCard';
import { useCatalogData } from '../utils/catalogOverrides';

export default function AiFinderPage() {
  const { tools } = useCatalogData();
  const [role, setRole] = useState('developer');
  const [budget, setBudget] = useState('freemium');
  const [generated, setGenerated] = useState(false);

  const roleCategories = {
    developer: ['coding-dev'],
    marketer: ['content-writing', 'marketing-seo'],
    creator: ['image-design', 'video-voice', 'audio-music'],
    founder: ['productivity-search', 'customer-support', 'marketing-seo']
  };

  const roleTools = tools.filter(tool => roleCategories[role]?.includes(tool.categorySlug));
  const matchesBudget = (tool, targetBudget) => {
    if (targetBudget === 'free') return tool.pricingType === 'Free';
    if (targetBudget === 'freemium') return ['Free', 'Freemium'].includes(tool.pricingType);
    return tool.pricingType === 'Paid';
  };

  const exactMatches = roleTools.filter(tool => matchesBudget(tool, budget));
  const freemiumFallback = budget === 'free' ? roleTools.filter(tool => tool.pricingType === 'Freemium') : [];
  const recommendations = (exactMatches.length ? exactMatches : freemiumFallback.length ? freemiumFallback : roleTools).slice(0, 3);
  const isFallbackMatch = generated && exactMatches.length === 0;

  return (
    <div className="page-wrapper container">
      <div className="page-hero">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#0284c7', fontSize: '0.8125rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          <Sparkles size={14} />
          Interactive Matchmaker
        </div>
        <h1 className="page-hero-title">AI Tool Finder &amp; Matchmaker</h1>
        <p className="page-hero-desc">
          Answer 2 simple questions to generate a tailored recommendation stack matched to your specific role and budget requirements.
        </p>
      </div>

      {/* Matchmaker Interactive Card */}
      <div
        className="glass-card"
        style={{
          maxWidth: '720px',
          margin: '0 auto 3.5rem',
          padding: '2.5rem',
          borderRadius: '24px',
          border: '1px solid var(--border-glow)'
        }}
      >
        <div style={{ marginBottom: '2rem' }}>
          <label style={{ fontSize: '0.9375rem', fontWeight: '700', color: 'var(--text-primary)', display: 'block', marginBottom: '0.75rem' }}>
            1. What is your primary focus?
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
            {[
              { id: 'developer', label: 'Developer / Engineer' },
              { id: 'marketer', label: 'Marketer / Writer' },
              { id: 'creator', label: 'Designer / Creator' },
              { id: 'founder', label: 'Founder / Executive' }
            ].map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id)}
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  border: `1px solid ${role === item.id ? 'var(--accent-primary)' : 'var(--border-medium)'}`,
                  background: role === item.id ? 'rgba(99, 102, 241, 0.14)' : 'var(--bg-elevated)',
                  color: role === item.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <label style={{ fontSize: '0.9375rem', fontWeight: '700', color: 'var(--text-primary)', display: 'block', marginBottom: '0.75rem' }}>
            2. What is your preferred budget model?
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
            {[
              { id: 'free', label: '100% Free' },
              { id: 'freemium', label: 'Freemium / Flexible' },
              { id: 'paid', label: 'Paid Pro Tools ($20+/mo)' }
            ].map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setBudget(item.id)}
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  border: `1px solid ${budget === item.id ? 'var(--accent-primary)' : 'var(--border-medium)'}`,
                  background: budget === item.id ? 'rgba(99, 102, 241, 0.14)' : 'var(--bg-elevated)',
                  color: budget === item.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <Button onClick={() => setGenerated(true)} variant="primary" size="lg" icon={Sparkles} iconPosition="left" style={{ width: '100%' }}>
            Generate Recommended Stack
          </Button>
        </div>
      </div>

      {/* Suggested Matches */}
      <div className="section-header">
        <h2 className="section-title" style={{ fontSize: '1.75rem' }}>
          {generated ? 'Your Recommended AI Stack' : 'Choose your profile to generate matches'}
        </h2>
        {isFallbackMatch && (
          <p role="status" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
            No exact match was found for that budget in this role, so we are showing the closest role-matched tools available.
          </p>
        )}
      </div>

      <div className="grid-tools">
        {(generated ? recommendations : tools.slice(0, 3)).map(tool => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </div>
  );
}
