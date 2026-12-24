import React from 'react';
import { Link } from 'react-router-dom';
import { Tag } from 'lucide-react';
import ToolCard from '../components/cards/ToolCard';
import { useCatalogData } from '../utils/catalogOverrides';

const PLAN_CONFIG = {
  free: {
    badge: 'Zero Cost AI',
    color: '#0891b2',
    title: 'Free AI Tools Directory & Open-Source Models',
    desc: 'Explore our free AI tools directory to use core AI features completely free without a paid subscription.',
    filter: (t) => t.pricingType === 'Free',
    to: '/free-ai-tools',
    label: 'Free'
  },
  freemium: {
    badge: 'Start Free, Scale Later',
    color: '#4f46e5',
    title: 'Freemium AI Tools',
    desc: 'Start with a generous free tier and upgrade only when your workflow or team grows.',
    filter: (t) => t.pricingType === 'Freemium',
    to: '/freemium-ai-tools',
    label: 'Freemium'
  },
  paid: {
    badge: 'Pro & Enterprise',
    color: '#d97706',
    title: 'Paid AI Software',
    desc: 'Commercial AI platforms built for professional teams, agencies, and production workloads.',
    filter: (t) => t.pricingType === 'Paid',
    to: '/paid-ai-tools',
    label: 'Paid'
  },
  trial: {
    badge: 'Try Before You Buy',
    color: '#db2777',
    title: 'AI Tools with Free Trial',
    desc: 'Test premium AI capabilities on real tasks before committing to a paid plan.',
    filter: (t) => Boolean(t.freeTrial),
    to: '/free-trial-ai-tools',
    label: 'Free trial'
  }
};

export default function FreeToolsPage({ plan = 'free' }) {
  const { tools } = useCatalogData();
  const cfg = PLAN_CONFIG[plan] || PLAN_CONFIG.free;
  const filteredTools = tools.filter(cfg.filter);

  return (
    <div className="page-wrapper container">
      <div className="page-hero">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: cfg.color, fontSize: '0.8125rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          <Tag size={14} />
          {cfg.badge}
        </div>
        <h1 className="page-hero-title">{cfg.title}</h1>
        <p className="page-hero-desc">{cfg.desc}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1.25rem' }}>
          {Object.entries(PLAN_CONFIG).map(([key, item]) => (
            <Link
              key={key}
              to={item.to}
              className={`btn btn-sm ${key === plan ? 'btn-primary' : 'btn-secondary'}`}
            >
              {item.label} ({tools.filter(item.filter).length})
            </Link>
          ))}
        </div>
      </div>

      <div className="grid-tools">
        {filteredTools.map(tool => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </div>
  );
}
