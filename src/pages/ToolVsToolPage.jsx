import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { GitCompare, ChevronRight, Check, X, Star, ExternalLink } from 'lucide-react';
import Button from '../components/common/Button';
import NotFoundPage from './NotFoundPage';
import { comparisons, tools } from '../data/mockData';
import { loadCatalogOverrides, mergeToolOverride } from '../utils/catalogOverrides';

export default function ToolVsToolPage() {
  const { compareSlug = '' } = useParams();
  const [overrides, setOverrides] = useState({ toolMap: null, flagMap: null });

  useEffect(() => {
    let cancelled = false;
    loadCatalogOverrides().then((data) => {
      if (!cancelled) setOverrides({ toolMap: data.toolMap, flagMap: data.flagMap });
    });
    return () => { cancelled = true; };
  }, []);

  const comp = comparisons.find(c => c.slug === compareSlug);

  const [slugA, slugB] = compareSlug.split('-vs-');
  const baseA =
    (comp ? tools.find(t => t.slug === comp.toolASlug || t.name.toLowerCase() === comp.toolA.toLowerCase()) : null) ||
    tools.find(t => t.slug === slugA);
  const baseB =
    (comp ? tools.find(t => t.slug === comp.toolBSlug || t.name.toLowerCase() === comp.toolB.toLowerCase()) : null) ||
    tools.find(t => t.slug === slugB);

  const toolA = useMemo(() => mergeToolOverride(baseA, overrides.toolMap, overrides.flagMap), [baseA, overrides]);
  const toolB = useMemo(() => mergeToolOverride(baseB, overrides.toolMap, overrides.flagMap), [baseB, overrides]);

  if (!toolA || !toolB || toolA.id === toolB.id) {
    return <NotFoundPage />;
  }

  const titleA = toolA?.name || comp?.toolA || 'Tool A';
  const titleB = toolB?.name || comp?.toolB || 'Tool B';

  return (
    <div className="page-wrapper container">
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <Link to="/compare-ai-tools">Compare</Link>
        <ChevronRight size={14} className="breadcrumb-separator" />
        <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{titleA} vs {titleB}</span>
      </nav>

      {/* Comparison Hero */}
      <div className="page-hero page-feature-hero comparison-page-hero">
        <div className="compare-kicker">
          <GitCompare size={14} />
          Direct Comparison Breakdown
        </div>
        <h1 className="page-hero-title">
          {titleA} <span className="text-gradient">vs</span> {titleB}
        </h1>
        <p className="page-hero-desc">
          {comp?.summary || `Compare ${titleA} and ${titleB} side by side across pricing, features, ratings, strengths and limitations.`}
        </p>
      </div>

      {/* Side-by-Side Matrix */}
      <section className="compare-matrix-section" style={{ marginBottom: '2.5rem' }}>
        <div className="compare-matrix-wrap">
          <table className="compare-matrix-table">
            <thead>
              <tr>
                <th className="compare-matrix-dim">Feature / Dimension</th>
                {[toolA, toolB].map(tool => (
                  <th key={tool.id}>
                    <div className="compare-th-tool">
                      <img src={tool.logo} alt={`${tool.name} logo`} />
                      <div>
                        <Link to={`/tool/${tool.slug}`} className="compare-th-name">{tool.name}</Link>
                        <span className="compare-th-cat">{tool.category}</span>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Summary</th>
                <td>{toolA.tagline}</td>
                <td>{toolB.tagline}</td>
              </tr>
              <tr>
                <th>Use Cases & Tasks</th>
                {[toolA, toolB].map(tool => (
                  <td key={tool.id}>
                    <div className="compare-task-chips">
                      {(tool.tasks && tool.tasks.length > 0) ? (
                        tool.tasks.map((task, idx) => <span key={idx}>{task}</span>)
                      ) : (
                        <span>{tool.category}</span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <th>Rating</th>
                {[toolA, toolB].map(tool => (
                  <td key={tool.id}>
                    <span className="compare-rating-pill">
                      <Star size={14} fill="#f59e0b" stroke="none" />
                      <strong>{tool.rating}</strong> / 5.0
                      <small>({tool.reviewsCount} reviews)</small>
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <th>Pricing Model</th>
                <td><span className="compare-pricing-badge">{toolA.pricingType}</span></td>
                <td><span className="compare-pricing-badge">{toolB.pricingType}</span></td>
              </tr>
              <tr>
                <th>Starting Price</th>
                <td><strong>{toolA.startingPrice}</strong></td>
                <td><strong>{toolB.startingPrice}</strong></td>
              </tr>
              <tr>
                <th>Free Trial</th>
                {[toolA, toolB].map(tool => (
                  <td key={tool.id}>
                    {tool.freeTrial ? (
                      <span className="compare-bool is-yes"><Check size={14} /> Yes</span>
                    ) : (
                      <span className="compare-bool is-no"><X size={14} /> No</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <th>Key Features</th>
                {[toolA, toolB].map(tool => (
                  <td key={tool.id}>
                    <ul className="compare-feature-list">
                      {(tool.features || []).slice(0, 4).map((feat, idx) => (
                        <li key={idx}><Check size={13} /> <span>{feat}</span></li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <th>Best For</th>
                <td>{toolA.bestFor}</td>
                <td>{toolB.bestFor}</td>
              </tr>
              <tr>
                <th>Limitations</th>
                <td>{toolA.notIdealFor}</td>
                <td>{toolB.notIdealFor}</td>
              </tr>
              <tr>
                <th>Links</th>
                {[toolA, toolB].map(tool => (
                  <td key={tool.id}>
                    <div className="compare-row-links">
                      <Link to={`/tool/${tool.slug}`} className="btn btn-secondary btn-sm">View details</Link>
                      {tool.websiteUrl && (
                        <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                          Visit <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div style={{ textAlign: 'center' }}>
        <Button to={`/compare?tools=${toolA.slug},${toolB.slug}`} variant="primary" size="lg">
          Customize Comparison on Compare Hub
        </Button>
      </div>
    </div>
  );
}
