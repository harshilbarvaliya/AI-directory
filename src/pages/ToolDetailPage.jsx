import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  ExternalLink,
  GitCompareArrows,
  Layers3,
  MonitorPlay,
  Star,
  X
} from 'lucide-react';
import Badge from '../components/common/Badge';
import NotFoundPage from './NotFoundPage';
import { categories, tools } from '../data/mockData';
import { getCachedCatalogOverrides, getMergedToolsList, loadCatalogOverrides } from '../utils/catalogOverrides';
import { renderMarkdown } from '../utils/renderMarkdown';

const pricingCopy = {
  Free: 'Free access is listed for this product.',
  Freemium: 'A free option is listed, with paid upgrades available.',
  Paid: 'Paid access is required to use this product.',
  'Free Trial': 'A trial is listed before a paid subscription is required.'
};

export default function ToolDetailPage() {
  const { slug } = useParams();
  const [screenshotFailed, setScreenshotFailed] = useState(false);
  const [overrideData, setOverrideData] = useState(() => {
    const ssr = typeof window !== 'undefined' ? window.__SSR_TOOL__ : null;
    if (ssr && (ssr.tool_id === slug || ssr.extra_json?.slug === slug)) {
      return {
        toolMap: { [ssr.tool_id]: ssr },
        flagMap: { [ssr.tool_id]: { tool_id: ssr.tool_id, published: ssr.published !== false } }
      };
    }
    const cached = getCachedCatalogOverrides();
    if (cached?.toolMap) {
      return { toolMap: cached.toolMap, flagMap: cached.flagMap || {} };
    }
    return { toolMap: null, flagMap: null };
  });
  const mergedTools = useMemo(
    () => getMergedToolsList(overrideData.toolMap, overrideData.flagMap),
    [overrideData]
  );
  const tool = useMemo(
    () => mergedTools.find((entry) => entry.slug === slug) || null,
    [mergedTools, slug]
  );

  useEffect(() => {
    let cancelled = false;
    let fetchedFullTool = null;

    fetch(`/api/catalog-overrides?tool=${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (cancelled || !payload) return;
        const incomingMap = {};
        for (const item of payload.toolOverrides || []) {
          incomingMap[item.tool_id] = item;
          fetchedFullTool = item;
        }
        const incomingFlags = {};
        for (const item of payload.toolFlags || []) {
          incomingFlags[item.tool_id] = item;
        }
        setOverrideData((prev) => ({
          toolMap: { ...(prev.toolMap || {}), ...incomingMap },
          flagMap: { ...(prev.flagMap || {}), ...incomingFlags }
        }));
      })
      .catch(() => {});

    loadCatalogOverrides().then((data) => {
      if (cancelled) return;
      setOverrideData((prev) => {
        const mergedToolMap = { ...(data.toolMap || {}) };
        if (fetchedFullTool?.tool_id) {
          mergedToolMap[fetchedFullTool.tool_id] = fetchedFullTool;
        } else if (prev.toolMap) {
          for (const [id, existing] of Object.entries(prev.toolMap)) {
            if (existing?.full_description || existing?.extra_json?.screenshot) {
              mergedToolMap[id] = existing;
            }
          }
        }
        return {
          toolMap: mergedToolMap,
          flagMap: { ...(data.flagMap || {}), ...(prev.flagMap || {}) }
        };
      });
    });
    return () => { cancelled = true; };
  }, [slug]);

  const relatedTools = useMemo(
    () => (tool
      ? mergedTools
          .filter((entry) => entry.id !== tool.id && entry.categorySlug === tool.categorySlug && entry.published !== false)
          .slice(0, 3)
      : []),
    [tool, mergedTools]
  );

  useEffect(() => {
    setScreenshotFailed(false);
  }, [tool?.id]);

  if (!tool && overrideData.toolMap === null) {
    return (
      <div className="route-loader" role="status" aria-live="polite" style={{ minHeight: '55vh' }}>
        <span className="route-loader-spinner" aria-hidden="true" />
        <span>Loading tool…</span>
      </div>
    );
  }

  if (!tool || tool.published === false) {
    return <NotFoundPage />;
  }

  const useCases = tool.tasks?.length ? tool.tasks : tool.features?.slice(0, 3) || [];
  const featureList = tool.features?.length ? tool.features : ['Core product information is being reviewed.'];
  const priceSummary = pricingCopy[tool.pricingType] || `${tool.pricingType} access is currently listed.`;
  const screenshotUrl = tool.screenshot || `https://image.thum.io/get/width/1200/crop/800/noanimate/${tool.websiteUrl}`;
  const liveCandidates = mergedTools.filter(t => t.published !== false && t.id !== tool.id);
  const explicitPromoted = liveCandidates.filter(t => t.sponsored);
  const promotedTools = (explicitPromoted.length > 0 ? explicitPromoted : liveCandidates.filter(t => t.featured)).slice(0, 6);
  const hasExplicitPromoted = explicitPromoted.length > 0;
  const sidebarCategories = categories.filter(c => c.status !== 'HIDDEN').slice(0, 8);

  return (
    <div className="tool-profile-page">
      <div className="container tool-profile-container">
        <nav className="tool-profile-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <Link to="/categories">Categories</Link>
          <ChevronRight size={14} />
          <Link to={`/categories/${tool.categorySlug}`}>{tool.category}</Link>
          <ChevronRight size={14} />
          <span>{tool.name}</span>
        </nav>

        <section className="tool-profile-hero" aria-labelledby="tool-profile-title">
          <div className="tool-profile-hero-intro">
            <span className="tool-profile-eyebrow">{tool.category}</span>
            <div className="tool-profile-hero-name">
              <div className="tool-profile-logo">
                <img
                  src={tool.logo}
                  alt={tool.logoMeta?.alt || tool.name}
                  width="64"
                  height="64"
                  decoding="async"
                />
              </div>
              <div className="tool-profile-title-line">
                <h1 id="tool-profile-title">{tool.name}</h1>
                {tool.verified && (
                  <span className="tool-profile-verified-mark" title="Verified tool">
                    <img src="/assets/meta-verified-badge.webp" alt="verified AI tools Directory" />
                  </span>
                )}
              </div>
            </div>
            <div className="tool-profile-logo-row">
              <div className="tool-profile-badges">
                {tool.sponsored && <Badge type="sponsored" />}
                {tool.new && <Badge type="new" />}
                <span className="tool-profile-price-badge">{tool.pricingType}</span>
              </div>
            </div>
            <p className="tool-profile-tagline">{tool.tagline}</p>
          </div>

          <aside className="tool-profile-hero-aside" aria-label={`${tool.name} quick facts`}>
            <span className="tool-profile-section-label">At a glance</span>
            <dl>
              <div><dt><Star size={16} fill="currentColor" /> Directory score</dt><dd>{tool.rating}</dd></div>
              <div><dt><Layers3 size={16} /> Pricing model</dt><dd>{tool.pricingType}</dd></div>
              <div><dt><Clock3 size={16} /> Starting price</dt><dd>{tool.startingPrice}</dd></div>
              <div><dt><CheckCircle2 size={16} /> Free access</dt><dd>{tool.freeTrial ? 'Listed' : 'Not listed'}</dd></div>
            </dl>
            <div className="tool-profile-actions">
              <a
                className="tool-profile-primary-action"
                href={tool.websiteUrl}
                target="_blank"
                rel={tool.followType === 'Do-follow' ? 'noopener noreferrer' : 'noopener noreferrer nofollow'}
              >
                Visit official website <ExternalLink size={17} />
              </a>
            </div>
          </aside>
        </section>

        <section className="tool-profile-media-stage" aria-labelledby="tool-preview-title">
          <div className="tool-profile-media-heading">
            <div>
              <span className="tool-profile-section-label">Product interface</span>
              <h2 id="tool-preview-title">See {tool.name} in context</h2>
            </div>
          </div>
          <div className="tool-profile-visual" aria-label={`${tool.name} website preview`}>
            {!screenshotFailed ? (
              <figure className="tool-profile-screenshot">
                <img
                  key={tool.id}
                  src={screenshotUrl}
                  alt={tool.screenshotMeta?.alt || `${tool.name} - ${tool.category}`}
                  width="1200"
                  height="800"
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  referrerPolicy="no-referrer"
                  onError={() => setScreenshotFailed(true)}
                />
              </figure>
            ) : (
              <div className="tool-profile-visual-canvas tool-profile-image-fallback">
                <div className="tool-profile-visual-orbit tool-profile-visual-orbit-one" />
                <div className="tool-profile-visual-orbit tool-profile-visual-orbit-two" />
                <div className="tool-profile-visual-logo">
                  <img src={tool.logo} alt="" aria-hidden="true" />
                </div>
                <strong>{tool.name}</strong>
                <span>Product image unavailable</span>
              </div>
            )}
          </div>
        </section>

        <div className="tool-profile-content-grid">
          <div className="tool-profile-main-column">
            <section className="tool-profile-section" id="overview">
              <span className="tool-profile-section-label">Product overview</span>
              <h2>What is {tool.name}?</h2>
              <p className="tool-profile-lead">
                {tool.shortDescription || `${tool.name} is an AI product in the ${tool.category.toLowerCase()} category. ${tool.tagline}.`}
              </p>
              <div className="tool-profile-markdown">
                {tool.fullDescription
                  ? renderMarkdown(tool.fullDescription)
                  : <p>This profile brings the main decision points into one place: what the product does, who it may suit, its listed pricing model and the practical limitations to check before signing up.</p>}
              </div>
            </section>

            <section className="tool-profile-section" id="features">
              <span className="tool-profile-section-label">Key capabilities</span>
              <h2>What you can do with {tool.name}</h2>
              <div className="tool-profile-feature-grid">
                {(Array.isArray(tool.keyFeatures) && tool.keyFeatures.length > 0
                  ? tool.keyFeatures.map(f => typeof f === 'string' ? { title: f, description: '' } : f)
                  : featureList.map(f => ({ title: f, description: '' }))
                ).map((feature, index) => (
                  <article key={`${feature?.title || index}-${index}`}>
                    <h3>{feature?.title || ''}</h3>
                    {feature?.description && <p>{feature.description}</p>}
                  </article>
                ))}
              </div>
            </section>

            <section className="tool-profile-section" id="fit">
              <span className="tool-profile-section-label">Decision guide</span>
              <h2>Who should consider {tool.name}?</h2>
              <div className="tool-profile-fit-grid">
                <article className="is-positive">
                  <div><Check size={19} /><strong>Best suited to</strong></div>
                  <p>{Array.isArray(tool.bestFor) ? tool.bestFor.join('. ') : tool.bestFor}</p>
                </article>
                <article className="is-caution">
                  <div><X size={19} /><strong>May not suit</strong></div>
                  <p>{Array.isArray(tool.notIdealFor) ? tool.notIdealFor.join('. ') : tool.notIdealFor}</p>
                </article>
              </div>
            </section>

            <section className="tool-profile-section">
              <span className="tool-profile-section-label">Popular workflows</span>
              <h2>Common use cases</h2>
              <div className="tool-profile-use-cases">
                {useCases.map((useCase, index) => (
                  <div key={useCase}>
                    <span>{index + 1}</span>
                    <p>{useCase}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="tool-profile-section">
              <span className="tool-profile-section-label">Editorial summary</span>
              <h2>Pros and practical limits</h2>
              <div className="tool-profile-pros-cons">
                <article>
                  <h3><CheckCircle2 size={20} /> What stands out</h3>
                  <ul>
                    {(tool.pros?.length ? tool.pros : featureList.slice(0, 3)).map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </article>
                <article>
                  <h3><AlertCircle size={20} /> What to check</h3>
                  <ul>
                    {(tool.cons?.length ? tool.cons : [
                      tool.notIdealFor,
                      'Pricing, usage limits and feature access can vary by plan or region.',
                      'Confirm data handling and commercial-use terms for your workflow.'
                    ].filter(Boolean)).map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </article>
              </div>
            </section>

            <section className="tool-profile-faq" aria-labelledby="tool-faq-title">
              <div>
                <span className="tool-profile-section-label">Quick answers</span>
                <h2 id="tool-faq-title">Questions about {tool.name}</h2>
                <p>Useful checks before you create an account or choose a plan.</p>
              </div>
              <div className="tool-profile-faq-list">
                {(Array.isArray(tool.faqs) && tool.faqs.length > 0
                  ? tool.faqs
                  : [
                      { q: `Is ${tool.name} free to use?`, a: `${priceSummary} Confirm the current plan limits with the provider before relying on a specific feature.` },
                      { q: `What is ${tool.name} best for?`, a: `${tool.bestFor}.` },
                      { q: 'What should I check before choosing it?', a: 'Review current pricing, privacy terms, usage limits, export options and whether the product fits your existing workflow.' }
                    ]
                ).map((faq, idx) => (
                  <details key={faq.q} open={idx === 0}>
                    <summary>{faq.q}<span aria-hidden="true" /></summary>
                    <p>{faq.a}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <aside className="tool-profile-sidebar" aria-label={`${tool.name} quick facts`}>
            <section className="tool-profile-side-card tool-profile-glance-card">
              <span className="tool-profile-section-label">At a glance</span>
              <dl>
                <div><dt>Category</dt><dd>{tool.category}</dd></div>
                <div><dt>Pricing</dt><dd>{tool.pricingType}</dd></div>
                <div><dt>Free access</dt><dd>{tool.freeTrial ? 'Listed' : 'Not listed'}</dd></div>
                <div><dt>Directory status</dt><dd>{tool.verified ? 'Verified badge' : 'Standard listing'}</dd></div>
              </dl>
            </section>

            <section className="tool-profile-side-card tool-profile-compare-card">
              <span className="tool-profile-section-label">Side-by-side</span>
              <h3 style={{ margin: '0.45rem 0 0.4rem', fontSize: '1.02rem', color: 'var(--tool-ink)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <GitCompareArrows size={18} />
                Compare {tool.name}
              </h3>
              <p style={{ margin: '0 0 1rem' }}>
                Not sure if {tool.name} is the right pick? Compare features, pricing, and workflows side-by-side with other AI tools.
              </p>
              <Link to="/compare-ai-tools">Compare AI tools <ArrowRight size={15} /></Link>
            </section>

            <section className="tool-profile-side-card tool-profile-founder-card">
              <MonitorPlay size={24} />
              <h3>Represent {tool.name}?</h3>
              <p>Claim the profile to request corrections and supply approved product media.</p>
              <Link to="/claim">Claim this listing <ArrowRight size={15} /></Link>
            </section>

            {promotedTools.length > 0 && (
              <section className="tool-profile-side-card tool-profile-promoted-card">
                <span className="tool-profile-section-label">
                  {hasExplicitPromoted ? 'Promoted AI tools' : 'Featured AI tools'}
                </span>
                <h3 style={{ margin: '0.45rem 0 0.85rem', fontSize: '1.02rem', color: 'var(--tool-ink)' }}>
                  {hasExplicitPromoted ? 'Promoted AI Tools' : 'Featured AI Tools'}
                </h3>
                <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1rem' }}>
                  {promotedTools.map(item => {
                    const previewSrc = item.screenshot || (item.websiteUrl ? `https://image.thum.io/get/width/600/crop/360/noanimate/${item.websiteUrl}` : '');
                    return (
                      <Link
                        key={item.id}
                        to={`/tool/${item.slug}`}
                        style={{
                          display: 'block',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          border: '1px solid var(--tool-border)',
                          background: 'var(--bg-subtle, rgba(79, 70, 229, 0.03))',
                          textDecoration: 'none',
                          color: 'var(--tool-ink)'
                        }}
                      >
                        {previewSrc && (
                          <div style={{ width: '100%', aspectRatio: '16 / 9', overflow: 'hidden', background: 'rgba(15, 23, 42, 0.06)' }}>
                            <img
                              src={previewSrc}
                              alt={`${item.name} - ${item.category}`}
                              loading="lazy"
                              decoding="async"
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.6rem 0.7rem' }}>
                          <img
                            src={item.logo}
                            alt={item.name}
                            width="30"
                            height="30"
                            loading="lazy"
                            style={{ borderRadius: '8px', objectFit: 'contain', flexShrink: 0, background: '#fff' }}
                          />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem' }}>
                              <strong style={{ fontSize: '0.82rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {item.name}
                              </strong>
                              <span style={{
                                fontSize: '0.6rem',
                                fontWeight: 700,
                                padding: '0.12rem 0.42rem',
                                borderRadius: '999px',
                                background: 'rgba(79, 70, 229, 0.12)',
                                color: '#4f46e5',
                                flexShrink: 0
                              }}>
                                {hasExplicitPromoted ? 'Promoted' : 'Featured'}
                              </span>
                            </div>
                            <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--tool-faint)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {item.category}
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
                <Link to="/promote">Promote your AI tool <ArrowRight size={15} /></Link>
              </section>
            )}

            <section className="tool-profile-side-card tool-profile-categories-card">
              <span className="tool-profile-section-label">Browse directory</span>
              <h3 style={{ margin: '0.45rem 0 0.75rem', fontSize: '1.02rem', color: 'var(--tool-ink)' }}>
                AI Tools Category
              </h3>
              <ul style={{ margin: '0 0 1rem', padding: '0.6rem 0', display: 'grid', gap: '0.5rem' }}>
                {sidebarCategories.map(cat => (
                  <li key={cat.id} style={{ justifyContent: 'space-between' }}>
                    <Link
                      to={`/categories/${cat.slug}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        color: 'var(--tool-ink)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        textDecoration: 'none'
                      }}
                    >
                      <span>{cat.name}</span>
                      <ArrowUpRight size={14} style={{ color: 'var(--tool-faint)', flexShrink: 0 }} />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/categories">View all categories <ArrowRight size={15} /></Link>
            </section>
          </aside>
        </div>

        {relatedTools.length > 0 && (
          <section className="tool-profile-related" id="alternatives">
            <div className="tool-profile-related-head">
              <div>
                <span className="tool-profile-section-label">More options</span>
                <h2>Similar tools to {tool.name}</h2>
              </div>
              <Link to={`/categories/${tool.categorySlug}`}>View the full category <ArrowRight size={16} /></Link>
            </div>
            <div className="tool-profile-related-grid">
              {relatedTools.map((relatedTool) => (
                <article className="tool-profile-related-card" key={relatedTool.id}>
                  <header className="tool-profile-related-card-top">
                    <div className="tool-profile-related-logo">
                      <img src={relatedTool.logo} alt={relatedTool.name} width="44" height="44" loading="lazy" decoding="async" />
                    </div>
                    <div className="tool-profile-related-identity">
                      <h3><Link to={`/tool/${relatedTool.slug}`}>{relatedTool.name}</Link></h3>
                      <small>{relatedTool.category}</small>
                    </div>
                    {relatedTool.verified && <Badge type="verified" />}
                  </header>
                  <p>{relatedTool.tagline}</p>
                  <ul>
                    {relatedTool.features?.slice(0, 2).map((feature) => (
                      <li key={feature}><Check size={14} /> {feature}</li>
                    ))}
                  </ul>
                  <footer>
                    <div>
                      <span><Star size={13} fill="currentColor" /> {relatedTool.rating}</span>
                      <b>{relatedTool.pricingType}</b>
                    </div>
                    <Link to={`/tool/${relatedTool.slug}`}>View details <ArrowRight size={15} /></Link>
                  </footer>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
