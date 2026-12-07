import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  ChevronRight,
  CircleDollarSign,
  Code2,
  Compass,
  Gamepad2,
  GraduationCap,
  Headphones,
  HeartPulse,
  Home,
  Palette,
  Scale,
  Search,
  Shield,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  UsersRound,
  Video
} from 'lucide-react';
import ToolCard from '../components/cards/ToolCard';
import NotFoundPage from './NotFoundPage';
import { industriesMeta } from '../data/industriesData';
import { useCatalogData } from '../utils/catalogOverrides';

const iconByKey = {
  code: Code2,
  trending: TrendingUp,
  shopping: ShoppingBag,
  heart: HeartPulse,
  dollar: CircleDollarSign,
  scale: Scale,
  graduation: GraduationCap,
  home: Home,
  video: Video,
  palette: Palette,
  users: UsersRound,
  headphones: Headphones,
  building: Building2,
  compass: Compass,
  gamepad: Gamepad2,
  shield: Shield
};

export const industriesList = industriesMeta.map(item => ({
  ...item,
  icon: iconByKey[item.iconKey] || Building2
}));

export default function IndustriesPage() {
  const { tools } = useCatalogData();
  const { slug } = useParams();
  const [query, setQuery] = useState('');

  if (slug) {
    const industry = industriesList.find(i => i.slug === slug);
    if (!industry) return <NotFoundPage />;
    const industryTools = tools.filter(t => industry.categorySlugs.includes(t.categorySlug));
    const Icon = industry.icon;

    return (
      <div className="page-wrapper container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} className="breadcrumb-separator" />
          <Link to="/industries">Industries</Link>
          <ChevronRight size={14} className="breadcrumb-separator" />
          <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{industry.name}</span>
        </nav>

        <div className="page-feature-hero">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: industry.color, fontSize: '0.8rem', fontWeight: 750, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.5rem' }}>
            <Icon size={15} />
            Industry Stack
          </div>
          <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
            Best AI Tools for {industry.name}
          </h1>
          <p style={{ fontSize: '1.02rem', color: 'var(--text-secondary)', maxWidth: '760px', lineHeight: 1.65, marginBottom: '1.35rem' }}>
            {industry.description}
          </p>
          <div className="industry-workflows" style={{ marginBottom: 0 }}>
            {industry.workflows.map(w => <span key={w}>{w}</span>)}
          </div>
        </div>

        <div className="section-header" style={{ marginTop: '2rem', marginBottom: '1.25rem' }}>
          <h2 className="section-title" style={{ fontSize: '1.55rem' }}>
            Recommended Tools for {industry.name} ({industryTools.length})
          </h2>
        </div>

        {industryTools.length > 0 ? (
          <div className="grid-tools">
            {industryTools.map(tool => <ToolCard key={tool.id} tool={tool} />)}
          </div>
        ) : (
          <div className="category-awaiting-listings">
            <Sparkles size={26} />
            <h3>More {industry.name} listings coming soon</h3>
            <p>Browse all categories or submit a specialized AI product for this industry.</p>
            <div>
              <Link className="btn btn-secondary" to="/categories">Browse categories</Link>
              <Link className="btn btn-primary" to="/submit">Submit a tool</Link>
            </div>
          </div>
        )}

        <section className="content-section">
          <h2>Explore other industries</h2>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
            {industriesList.filter(i => i.id !== industry.id).slice(0, 6).map(item => (
              <Link key={item.id} to={`/industries/${item.slug}`} className="btn btn-secondary btn-sm">
                {item.name}
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const normalized = query.trim().toLowerCase();
  const visibleIndustries = industriesList.filter(item => (
    !normalized ||
    item.name.toLowerCase().includes(normalized) ||
    item.description.toLowerCase().includes(normalized) ||
    item.workflows.some(w => w.toLowerCase().includes(normalized))
  ));

  return (
    <div className="page-wrapper container">
      <div className="page-hero">
        <div className="industries-kicker">
          <Building2 size={14} />
          Industry Solutions
        </div>
        <h1 className="page-hero-title">AI Tools by Industry</h1>
        <p className="page-hero-desc">
          Explore practical AI software stacks organized by sector, compliance needs, and everyday team workflows.
        </p>
        <label className="industries-search">
          <Search size={17} />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search industries or workflows (e.g. Healthcare, SaaS, Legal)..."
            aria-label="Search industries"
          />
          <span>{visibleIndustries.length} industries</span>
        </label>
      </div>

      {visibleIndustries.length > 0 ? (
        <div className="industries-grid">
          {visibleIndustries.map(item => {
            const Icon = item.icon;
            return (
              <Link to={`/industries/${item.slug}`} key={item.id} className="industry-card" style={{ '--industry-color': item.color }}>
                <div className="industry-card-head">
                  <span className="industry-icon"><Icon size={20} /></span>
                  <h3>{item.name}</h3>
                </div>
                <p>{item.description}</p>
                <div className="industry-workflows">
                  {item.workflows.map(w => <span key={w}>{w}</span>)}
                </div>
                <span className="industry-cta">
                  Explore tools <ArrowRight size={14} />
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="categories-empty-state">
          <Search size={30} />
          <h3>No matching industries</h3>
          <p>Try a broader sector or workflow keyword, or browse all industries.</p>
          <button type="button" onClick={() => setQuery('')}>Show all industries</button>
        </div>
      )}
    </div>
  );
}
