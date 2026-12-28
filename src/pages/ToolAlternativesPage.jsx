import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Zap, ChevronRight, ArrowRight, Search, RefreshCw } from 'lucide-react';
import ToolCard from '../components/cards/ToolCard';
import NotFoundPage from './NotFoundPage';
import { useCatalogData } from '../utils/catalogOverrides';

function parseStartingPrice(price = '') {
  const lower = price.toLowerCase();
  if (lower.includes('free')) return 0;
  const match = price.match(/[\d.]+/);
  return match ? parseFloat(match[0]) : Number.POSITIVE_INFINITY;
}

export default function ToolAlternativesPage() {
  const { tools } = useCatalogData();
  const params = useParams();
  const wildcardSegment = params['slug-alternatives'];
  const isHubRoute = !params.slug && !wildcardSegment;
  const resolvedSlug = params.slug ?? (wildcardSegment?.endsWith('-alternatives') ? wildcardSegment.slice(0, -'-alternatives'.length) : null);

  const [query, setQuery] = useState('');
  const [reason, setReason] = useState('More features');

  if (isHubRoute) {
    const normalized = query.trim().toLowerCase();
    const visibleTools = tools.filter(t => (
      !normalized ||
      t.name.toLowerCase().includes(normalized) ||
      t.category.toLowerCase().includes(normalized) ||
      t.tagline.toLowerCase().includes(normalized)
    ));

    return (
      <div className="page-wrapper container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} className="breadcrumb-separator" />
          <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>Alternatives</span>
        </nav>

        <div className="page-hero">
          <div className="alt-hub-kicker">
            <RefreshCw size={14} />
            Tool Alternatives Directory
          </div>
          <h1 className="page-hero-title">Find AI Tool Alternatives</h1>
          <p className="page-hero-desc">
            Pick any AI product below to explore free, lower-cost, or more capable alternatives tailored to your workflow.
          </p>
          <label className="alt-hub-search">
            <Search size={17} />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search tool to find alternatives (e.g. ChatGPT, Cursor, Canva)..."
              aria-label="Search tool for alternatives"
            />
            <span>{visibleTools.length} tools</span>
          </label>
        </div>

        <div className="alt-hub-grid">
          {visibleTools.map(tool => (
            <Link to={`/alternatives/${tool.slug}`} key={tool.id} className="alt-hub-card">
              <div className="alt-hub-card-top">
                <img src={tool.logo} alt={tool.name} width="40" height="40" loading="lazy" decoding="async" />
                <div>
                  <h3>{tool.name}</h3>
                  <small>{tool.category}</small>
                </div>
                <span className="alt-hub-badge">{tool.pricingType}</span>
              </div>
              <p>{tool.tagline}</p>
              <span className="alt-hub-cta">
                View {tool.name} alternatives <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const targetTool = resolvedSlug ? tools.find(t => t.slug === resolvedSlug) : null;
  if (!targetTool) return <NotFoundPage />;

  const targetTasks = new Set(Array.isArray(targetTool.tasks) ? targetTool.tasks : []);
  const scoredCandidates = tools
    .filter(t => t.id !== targetTool.id)
    .map(t => {
      let score = 0;
      if (t.categorySlug && t.categorySlug === targetTool.categorySlug) score += 100;
      if (targetTool.relatedCategory && t.categorySlug === targetTool.relatedCategory) score += 50;
      if (t.relatedCategory && t.relatedCategory === targetTool.categorySlug) score += 50;
      if (targetTool.industrySlug && t.industrySlug === targetTool.industrySlug) score += 30;
      if (Array.isArray(t.tasks) && targetTasks.size > 0) {
        for (const task of t.tasks) {
          if (targetTasks.has(task)) score += 15;
        }
      }
      return { tool: t, score };
    })
    .sort((a, b) => b.score - a.score || (b.tool.rating || 0) - (a.tool.rating || 0));

  const relevantOnly = scoredCandidates.filter(item => item.score > 0).map(item => item.tool);
  const alternatives = (relevantOnly.length >= 3
    ? relevantOnly.slice(0, 9)
    : scoredCandidates.slice(0, 6).map(item => item.tool)
  );
  const scoreMap = new Map(scoredCandidates.map(item => [item.tool.id, item.score]));

  const rankedAlternatives = [...alternatives].sort((a, b) => {
    if (reason === 'Free option') {
      const diff = Number(['Free', 'Freemium'].includes(b.pricingType)) - Number(['Free', 'Freemium'].includes(a.pricingType));
      if (diff !== 0) return diff;
    } else if (reason === 'Lower price') {
      const diff = parseStartingPrice(a.startingPrice) - parseStartingPrice(b.startingPrice);
      if (diff !== 0) return diff;
    } else if (reason === 'Better privacy') {
      const diff = Number(b.verified) - Number(a.verified);
      if (diff !== 0) return diff;
    } else if (reason === 'More features') {
      const diff = (b.features?.length || 0) - (a.features?.length || 0);
      if (diff !== 0) return diff;
    }
    return (scoreMap.get(b.id) || 0) - (scoreMap.get(a.id) || 0);
  });
  const bestFreeTool = rankedAlternatives.find(x => x.pricingType === 'Free')
    || rankedAlternatives.find(x => x.pricingType === 'Freemium')
    || rankedAlternatives[0];
  const bestBudgetTool = [...rankedAlternatives]
    .filter(x => parseStartingPrice(x.startingPrice) > 0 && Number.isFinite(parseStartingPrice(x.startingPrice)))
    .sort((a, b) => parseStartingPrice(a.startingPrice) - parseStartingPrice(b.startingPrice))[0] || rankedAlternatives[1] || rankedAlternatives[0];

  return (
    <div className="page-wrapper container">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <Link to="/ai-tool-alternatives">Alternatives</Link>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{targetTool.name} Alternatives</span>
      </div>

      <div className="page-hero">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#06b6d4', fontSize: '0.8125rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          <Zap size={14} />
          High-Intent Alternatives
        </div>
        <h1 className="page-hero-title">Best {targetTool.name} Alternatives</h1>
        <p className="page-hero-desc">
          Looking for better pricing, self-hosting options, or specialized features? Explore the top verified alternatives to {targetTool.name}.
        </p>
      </div>

      <section className="content-section alternatives-reason-section"><h2>Why are you switching?</h2><p className="content-section-intro">Choose the main reason so the shortlist prioritises the right trade-off.</p><div className="choice-chip-row">{['Lower price', 'Free option', 'Simpler workflow', 'More features', 'Better privacy'].map(x => <button onClick={() => setReason(x)} className={`btn btn-sm ${reason === x ? 'btn-primary' : 'btn-secondary'}`} key={x}>{x}</button>)}</div></section>
      <section className="content-section"><h2>Top picks for your shortlist</h2><div className="simple-grid"><div className="simple-panel"><h3>Best overall</h3><p>{rankedAlternatives[0]?.name}. A strong {targetTool.category.toLowerCase()} alternative.</p></div><div className="simple-panel"><h3>Best free</h3><p>{bestFreeTool?.name}. A useful entry point ({bestFreeTool?.pricingType}).</p></div><div className="simple-panel"><h3>Best budget</h3><p>{bestBudgetTool?.name}. A lower starting cost ({bestBudgetTool?.startingPrice}).</p></div></div></section>

      <div className="grid-tools">
        {rankedAlternatives.map(tool => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
      <section className="content-section"><h2>Alternative comparison</h2><table className="data-table"><thead><tr><th>Alternative</th><th>Pricing model</th><th>Starts at</th><th>Free trial</th></tr></thead><tbody>{rankedAlternatives.slice(0, 5).map(x => <tr key={x.id}><td>{x.name}</td><td>{x.pricingType}</td><td>{x.startingPrice}</td><td>{x.freeTrial ? 'Yes' : 'No'}</td></tr>)}</tbody></table></section>
      <section className="content-section"><h2>FAQ</h2><div className="simple-panel"><h3>How should I evaluate an alternative?</h3><p>Run the same real task through your shortlist, compare output and total cost, then review privacy and export terms on each provider’s site.</p></div></section>
    </div>
  );
}
