import React, { useState } from 'react';
import { Sparkles, WandSparkles } from 'lucide-react';
import ToolCard from '../components/cards/ToolCard';
import { tools } from '../data/mockData';

const roles = [
  { id: 'developer', label: 'Developer & Code' },
  { id: 'marketer', label: 'Marketing & Writing' },
  { id: 'creator', label: 'Design & Media' },
  { id: 'founder', label: 'Founder & Ops' }
];

const budgets = [
  { id: 'free', label: '100% Free' },
  { id: 'freemium', label: 'Freemium' },
  { id: 'paid', label: 'Paid Pro' }
];

const roleCategories = {
  developer: ['coding-dev'],
  marketer: ['content-writing', 'marketing-seo'],
  creator: ['image-design', 'video-voice', 'audio-music'],
  founder: ['productivity-search', 'customer-support', 'marketing-seo']
};

export default function AiFinderPage() {
  const [role, setRole] = useState('developer');
  const [budget, setBudget] = useState('freemium');
  const [generated, setGenerated] = useState(false);

  const matches = tools.filter(tool => {
    const roleMatch = roleCategories[role]?.includes(tool.categorySlug);
    const budgetMatch =
      budget === 'free'
        ? tool.pricingType === 'Free' || tool.pricingType === 'Freemium'
        : budget === 'paid'
        ? tool.pricingType === 'Paid'
        : ['Free', 'Freemium'].includes(tool.pricingType);
    return roleMatch && budgetMatch;
  });

  const recommendations = (
    matches.length ? matches : tools.filter(tool => roleCategories[role]?.includes(tool.categorySlug))
  ).slice(0, 6);

  return (
    <div className="page-wrapper container">
      <div className="page-hero">
        <div className="finder-kicker">
          <Sparkles size={14} />
          Interactive Matchmaker
        </div>
        <h1 className="page-hero-title">AI Tool Finder &amp; Matchmaker</h1>
        <p className="page-hero-desc">
          Pick your primary focus and budget model to generate a tailored shortlist of AI tools.
        </p>
      </div>

      {/* Minimal Full-Width Matchmaker Panel */}
      <section className="finder-panel" aria-label="Filter preferences">
        <div className="finder-grid">
          <div className="finder-group">
            <span className="finder-label">1. Primary Focus</span>
            <div className="finder-pills">
              {roles.map(item => (
                <button
                  key={item.id}
                  type="button"
                  className={`finder-pill${role === item.id ? ' is-active' : ''}`}
                  onClick={() => { setRole(item.id); setGenerated(true); }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="finder-group">
            <span className="finder-label">2. Budget Model</span>
            <div className="finder-pills">
              {budgets.map(item => (
                <button
                  key={item.id}
                  type="button"
                  className={`finder-pill${budget === item.id ? ' is-active' : ''}`}
                  onClick={() => { setBudget(item.id); setGenerated(true); }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="finder-footer">
          <span className="finder-count">
            Showing <strong>{recommendations.length}</strong> recommended tools
          </span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setGenerated(true)}
          >
            <WandSparkles size={16} /> Generate Recommended Stack
          </button>
        </div>
      </section>

      {/* Suggested Matches */}
      <div className="finder-results-header">
        <h2>{generated ? 'Your Recommended AI Stack' : 'Popular Matches to Start With'}</h2>
      </div>

      <div className="grid-tools">
        {(generated ? recommendations : tools.slice(0, 3)).map(tool => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </div>
  );
}
