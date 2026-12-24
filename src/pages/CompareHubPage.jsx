import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  CircleDollarSign,
  ExternalLink,
  Gift,
  GitCompare,
  Layers3,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Video,
  WandSparkles,
  X
} from 'lucide-react';
import { comparisons } from '../data/mockData';
import { useCatalogData } from '../utils/catalogOverrides';

function ToolPickerDropdown({ selectedSlug, disabledSlugs, onSelect, label }) {
  const { tools } = useCatalogData();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  const activeTool = tools.find(t => t.slug === selectedSlug);
  const normalized = query.trim().toLowerCase();
  const filteredTools = tools.filter(item => (
    !normalized ||
    item.name.toLowerCase().includes(normalized) ||
    item.category.toLowerCase().includes(normalized) ||
    item.pricingType.toLowerCase().includes(normalized)
  ));

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  return (
    <div className="compare-picker" ref={wrapRef}>
      <button
        type="button"
        className={`compare-picker-trigger${open ? ' is-open' : ''}`}
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-label={label}
      >
        <span>{activeTool ? `${activeTool.name} (${activeTool.pricingType})` : '-- Select a tool --'}</span>
        <ChevronDown size={16} className="compare-picker-chevron" aria-hidden="true" />
      </button>

      {open && (
        <div className="compare-picker-menu" role="listbox" aria-label={label}>
          <div className="compare-picker-search">
            <Search size={14} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search AI tools..."
              aria-label="Search AI tools"
            />
          </div>
          <div className="compare-picker-list">
            {filteredTools.length > 0 ? (
              filteredTools.map(item => {
                const isSelected = item.slug === selectedSlug;
                const isDisabled = disabledSlugs.includes(item.slug);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isDisabled}
                    className={`compare-picker-option${isSelected ? ' is-selected' : ''}`}
                    onClick={() => {
                      onSelect(item.slug);
                      setOpen(false);
                    }}
                  >
                    <img src={item.logo} alt="" />
                    <span className="compare-picker-option-text">
                      <strong>{item.name}</strong>
                      <small>{item.category} • {item.pricingType}</small>
                    </span>
                    {isSelected && <Check size={14} className="compare-picker-check" />}
                  </button>
                );
              })
            ) : (
              <div className="compare-picker-empty">No matching tools</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CompareHubPage() {
  const { tools } = useCatalogData();
  const [searchParams, setSearchParams] = useSearchParams();

  const hasUrlTools = useMemo(() => {
    const param = searchParams.get('tools');
    if (!param) return false;
    const parsed = param.split(',').map(s => s.trim()).filter(s => tools.some(t => t.slug === s));
    return parsed.length >= 2;
  }, [searchParams]);

  const initialSlugs = useMemo(() => {
    const param = searchParams.get('tools');
    if (param) {
      const parsed = param.split(',').map(s => s.trim()).filter(s => tools.some(t => t.slug === s));
      if (parsed.length >= 2) return parsed.slice(0, 3);
    }
    return ['', ''];
  }, [searchParams]);

  const [selectedSlugs, setSelectedSlugs] = useState(initialSlugs);
  const [showComparison, setShowComparison] = useState(hasUrlTools);

  useEffect(() => {
    setSelectedSlugs(initialSlugs);
    setShowComparison(hasUrlTools);
  }, [initialSlugs, hasUrlTools]);

  const selectedTools = useMemo(
    () => selectedSlugs.map(slug => tools.find(t => t.slug === slug)).filter(Boolean),
    [selectedSlugs]
  );

  const updateSlot = (index, nextSlug) => {
    const updated = [...selectedSlugs];
    updated[index] = nextSlug;
    setSelectedSlugs(updated);
    const valid = updated.filter(Boolean);
    if (showComparison && valid.length >= 2) {
      setSearchParams({ tools: valid.join(',') }, { replace: true });
    }
  };

  const addThirdSlot = () => {
    if (selectedSlugs.length >= 3) return;
    setSelectedSlugs([...selectedSlugs, '']);
  };

  const resetComparison = () => {
    setSelectedSlugs(['', '']);
    setShowComparison(false);
    setSearchParams({}, { replace: true });
  };

  const handleCompareClick = () => {
    if (selectedTools.length < 2) return;
    setShowComparison(true);
    setSearchParams({ tools: selectedTools.map(t => t.slug).join(',') }, { replace: true });
  };

  const removeSlot = (index) => {
    if (selectedSlugs.length <= 2) return;
    const updated = selectedSlugs.filter((_, idx) => idx !== index);
    setSelectedSlugs(updated);
    const valid = updated.filter(Boolean);
    if (showComparison && valid.length >= 2) {
      setSearchParams({ tools: valid.join(',') }, { replace: true });
    } else if (showComparison) {
      setShowComparison(false);
      setSearchParams({}, { replace: true });
    }
  };

  const swapFirstTwo = () => {
    if (selectedSlugs.length < 2 || (!selectedSlugs[0] && !selectedSlugs[1])) return;
    const updated = [...selectedSlugs];
    [updated[0], updated[1]] = [updated[1], updated[0]];
    setSelectedSlugs(updated);
    const valid = updated.filter(Boolean);
    if (showComparison && valid.length >= 2) {
      setSearchParams({ tools: valid.join(',') }, { replace: true });
    }
  };

  const applyPreset = (slugA, slugB) => {
    const updated = [slugA, slugB];
    setSelectedSlugs(updated);
    setShowComparison(true);
    setSearchParams({ tools: updated.join(',') }, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="page-wrapper container">
      <div className="page-hero">
        <div className="compare-kicker">
          <GitCompare size={14} />
          AI Tools Side-by-Side Comparison
        </div>
        <h1 className="page-hero-title">Compare AI Tools Side by Side</h1>
        <p className="page-hero-desc">
          Use our interactive AI comparison tool to compare AI software by features, pricing, pros and cons, and real-world workflows—side by side across free and paid AI tools.
        </p>
      </div>

      {/* CarDekho-style Interactive Tool Picker */}
      <section className="compare-builder-card" aria-label="Select tools to compare">
        <div className="compare-slots-grid" data-count={selectedSlugs.length}>
          {selectedSlugs.map((slug, index) => {
            const tool = tools.find(t => t.slug === slug);
            return (
              <React.Fragment key={index}>
                <div className="compare-slot">
                  <div className="compare-slot-header">
                    <span className="compare-slot-label">Tool {index + 1}</span>
                    {selectedSlugs.length > 2 && index >= 2 && (
                      <button
                        type="button"
                        className="compare-slot-remove"
                        onClick={() => removeSlot(index)}
                        aria-label={`Remove tool ${index + 1}`}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  {tool ? (
                    <div className="compare-slot-preview">
                      <img src={tool.logo} alt={`${tool.name} logo`} />
                      <div>
                        <strong>
                          {tool.name}
                          {tool.verified && <BadgeCheck size={14} className="compare-verified-icon" />}
                        </strong>
                        <small>{tool.category} • {tool.pricingType}</small>
                      </div>
                    </div>
                  ) : (
                    <div className="compare-slot-empty">Choose an AI tool</div>
                  )}

                  <ToolPickerDropdown
                    selectedSlug={slug}
                    disabledSlugs={selectedSlugs.filter((_, idx) => idx !== index)}
                    onSelect={nextSlug => updateSlot(index, nextSlug)}
                    label={`Select tool ${index + 1}`}
                  />
                </div>

                {index === 0 && (
                  <button
                    type="button"
                    className="compare-vs-swap"
                    onClick={swapFirstTwo}
                    disabled={!selectedSlugs[0] && !selectedSlugs[1]}
                    title="Swap Tool 1 and Tool 2"
                    aria-label="Swap Tool 1 and Tool 2"
                  >
                    <span>VS</span>
                    <ArrowLeftRight size={13} />
                  </button>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="compare-builder-actions">
          {selectedSlugs.some(Boolean) && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetComparison}>
              Reset
            </button>
          )}
          {selectedSlugs.length < 3 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={addThirdSlot}>
              <Plus size={15} /> Add 3rd tool
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleCompareClick}
            disabled={selectedTools.length < 2}
          >
            <GitCompare size={16} /> {selectedTools.length >= 2 ? `Compare ${selectedTools.length} Tools` : 'Select 2 tools to compare'}
          </button>
        </div>
      </section>

      {/* Live Side-by-Side Comparison Matrix */}
      {showComparison && selectedTools.length >= 2 && (
        <section className="compare-matrix-section" aria-label="Comparison results">
          <div className="compare-matrix-wrap">
            <table className="compare-matrix-table">
              <thead>
                <tr>
                  <th className="compare-matrix-dim">Feature / Criteria</th>
                  {selectedTools.map(tool => (
                    <th key={tool.id}>
                      <div className="compare-th-tool">
                        <img src={tool.logo} alt={`${tool.name} logo`} />
                        <div>
                          <Link to={`/tool/${tool.slug}`} className="compare-th-name">
                            {tool.name}
                            {tool.verified && <BadgeCheck size={15} className="compare-verified-icon" />}
                          </Link>
                          <span className="compare-th-cat">{tool.category}</span>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="compare-group-row">
                  <th colSpan={selectedTools.length + 1}>Overview &amp; Positioning</th>
                </tr>
                <tr>
                  <th>Summary</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}>{tool.tagline}</td>
                  ))}
                </tr>
                <tr>
                  <th>Category</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}>
                      <Link to={`/categories/${tool.categorySlug}`} className="compare-inline-link">
                        {tool.category}
                      </Link>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Official Website</th>
                  {selectedTools.map(tool => {
                    const domain = tool.websiteUrl ? tool.websiteUrl.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : '—';
                    return (
                      <td key={tool.id}>
                        {tool.websiteUrl ? (
                          <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer" className="compare-inline-link">
                            {domain} <ExternalLink size={12} />
                          </a>
                        ) : '—'}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th>Use Cases &amp; Tasks</th>
                  {selectedTools.map(tool => (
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
                <tr className="compare-group-row">
                  <th colSpan={selectedTools.length + 1}>Ratings &amp; Trust</th>
                </tr>
                <tr>
                  <th>Rating</th>
                  {selectedTools.map(tool => (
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
                  <th>Review Volume</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}>
                      <strong>{tool.reviewsCount.toLocaleString()}</strong> user &amp; editorial reviews
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Verification</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}>
                      {tool.verified ? (
                        <span className="compare-bool is-yes"><BadgeCheck size={14} /> Verified Listing</span>
                      ) : (
                        <span className="compare-muted-text">Standard Listing</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Directory Highlights</th>
                  {selectedTools.map(tool => {
                    const tags = [
                      tool.featured && 'Featured',
                      tool.trending && 'Trending',
                      tool.new && 'New Release'
                    ].filter(Boolean);
                    return (
                      <td key={tool.id}>
                        <div className="compare-task-chips">
                          {tags.length > 0 ? tags.map(t => <span key={t}>{t}</span>) : <span>Established</span>}
                        </div>
                      </td>
                    );
                  })}
                </tr>
                <tr className="compare-group-row">
                  <th colSpan={selectedTools.length + 1}>Pricing &amp; Access</th>
                </tr>
                <tr>
                  <th>Pricing Model</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}>
                      <span className="compare-pricing-badge">{tool.pricingType}</span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Starting Price</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}><strong>{tool.startingPrice || '—'}</strong></td>
                  ))}
                </tr>
                <tr>
                  <th>Free Plan Included</th>
                  {selectedTools.map(tool => {
                    const hasFree = tool.pricingType === 'Free' || tool.pricingType === 'Freemium';
                    return (
                      <td key={tool.id}>
                        {hasFree ? (
                          <span className="compare-bool is-yes"><Check size={14} /> Yes ({tool.pricingType})</span>
                        ) : (
                          <span className="compare-bool is-no"><X size={14} /> Paid Only</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th>Free Trial</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}>
                      {tool.freeTrial ? (
                        <span className="compare-bool is-yes"><Check size={14} /> Yes</span>
                      ) : (
                        <span className="compare-bool is-no"><X size={14} /> No</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr className="compare-group-row">
                  <th colSpan={selectedTools.length + 1}>Capabilities, Fit &amp; Limitations</th>
                </tr>
                <tr>
                  <th>Core Features</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}>
                      <ul className="compare-feature-list">
                        {(tool.features || []).map((feat, idx) => (
                          <li key={idx}><Check size={13} /> <span>{feat}</span></li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Best For</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}>{tool.bestFor || '—'}</td>
                  ))}
                </tr>
                <tr>
                  <th>Limitations</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}>{tool.notIdealFor || '—'}</td>
                  ))}
                </tr>
                <tr>
                  <th>Alternatives</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}>
                      <Link to={`/alternatives/${tool.slug}`} className="compare-inline-link">
                        Explore {tool.name} alternatives <ArrowRight size={12} />
                      </Link>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Links</th>
                  {selectedTools.map(tool => (
                    <td key={tool.id}>
                      <div className="compare-row-links">
                        <Link to={`/tool/${tool.slug}`} className="btn btn-secondary btn-sm">
                          View details
                        </Link>
                        {tool.websiteUrl && (
                          <a
                            href={tool.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary btn-sm"
                          >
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

          {/* Auto-computed Quick Verdict */}
          {(() => {
            const topRated = [...selectedTools].sort((a, b) => b.rating - a.rating)[0];
            const mostReviewed = [...selectedTools].sort((a, b) => b.reviewsCount - a.reviewsCount)[0];
            const freeOption = selectedTools.find(t => t.pricingType === 'Free') || selectedTools.find(t => t.pricingType === 'Freemium');
            return (
              <div className="compare-verdict-grid">
                <div className="compare-verdict-card">
                  <span>Highest Rated</span>
                  <strong>{topRated.name}</strong>
                  <small>Rated {topRated.rating}/5.0 across {topRated.reviewsCount} reviews</small>
                </div>
                <div className="compare-verdict-card">
                  <span>Most Reviewed</span>
                  <strong>{mostReviewed.name}</strong>
                  <small>{mostReviewed.reviewsCount} user & editorial reviews</small>
                </div>
                <div className="compare-verdict-card">
                  <span>Best Free Access</span>
                  <strong>{freeOption ? freeOption.name : 'Paid Plans Only'}</strong>
                  <small>{freeOption ? `${freeOption.pricingType} • Starts at ${freeOption.startingPrice}` : 'Check free trials before subscribing'}</small>
                </div>
              </div>
            );
          })()}
        </section>
      )}

      {/* Popular Comparisons */}
      <section className="directory-home" style={{ background: 'transparent', marginTop: '3.5rem' }}>
        <div className="directory-section-head" style={{ marginBottom: '1.5rem' }}>
          <span className="directory-eyebrow">Popular matchups</span>
          <h2 style={{ margin: '0.35rem 0 0.45rem', fontSize: 'clamp(1.45rem, 2.6vw, 2rem)', letterSpacing: '-0.03em' }}>Popular Comparisons</h2>
          <p className="content-section-intro" style={{ margin: 0 }}>
            Click any popular matchup below to view its full side-by-side breakdown, pricing, and use-case verdict.
          </p>
        </div>
        <div className="directory-comparison-grid">
          {comparisons.map(item => (
            <Link to={`/compare/${item.slug}`} className="directory-comparison-card" key={item.id}>
              <span>{item.category}</span>
              <div><strong>{item.toolA}</strong><small>vs</small><strong>{item.toolB}</strong></div>
              <p>{item.summary}</p>
              <b>View comparison <ArrowRight size={14} /></b>
            </Link>
          ))}
        </div>
      </section>

      {/* Compare by Category & Use Case */}
      <section className="directory-home" style={{ background: 'transparent', marginTop: '3.75rem' }}>
        <div className="directory-section-head" style={{ marginBottom: '1.5rem' }}>
          <span className="directory-eyebrow">Browse by workflow</span>
          <h2 style={{ margin: '0.35rem 0 0.45rem', fontSize: 'clamp(1.45rem, 2.6vw, 2rem)', letterSpacing: '-0.03em' }}>AI Software Comparison by Category &amp; Workflow</h2>
          <p className="content-section-intro" style={{ margin: 0 }}>
            Whether you are running an AI tools comparison for businesses, content creators, or daily productivity, jump straight into curated categories, free plans, or our guided AI tool finder.
          </p>
        </div>
        <div className="home-guide-grid" style={{ marginTop: '1.25rem' }}>
          <Link to="/free-ai-tools" className="home-guide-card">
            <div className="home-guide-card-top"><i><Gift size={22} /></i><small>01</small></div>
            <span>Free Plans</span>
            <h3>Free AI Tools Comparison</h3>
            <p>Compare free and freemium AI platforms by usage caps, export limits, and upgrade paths before paying for a subscription.</p>
            <b>Compare free tools <ArrowRight size={15} /></b>
          </Link>
          <Link to="/categories/productivity-search" className="home-guide-card">
            <div className="home-guide-card-top"><i><Sparkles size={22} /></i><small>02</small></div>
            <span>Productivity</span>
            <h3>Compare AI Tools for Productivity</h3>
            <p>Evaluate AI assistants, research tools, and workspace copilots for teams, founders, and everyday knowledge work.</p>
            <b>Explore productivity <ArrowRight size={15} /></b>
          </Link>
          <Link to="/categories/video-voice" className="home-guide-card">
            <div className="home-guide-card-top"><i><Video size={22} /></i><small>03</small></div>
            <span>Creators</span>
            <h3>Comparison for Content Creators</h3>
            <p>Compare AI video editors, avatar platforms, and audio tools by rendering speed, captions, and commercial licensing.</p>
            <b>Explore creator tools <ArrowRight size={15} /></b>
          </Link>
        </div>
        <div className="home-guide-grid" style={{ marginTop: '1rem' }}>
          <Link to="/categories/coding-developer" className="home-guide-card">
            <div className="home-guide-card-top"><i><BriefcaseBusiness size={22} /></i><small>04</small></div>
            <span>Business &amp; Dev</span>
            <h3>AI Tools Comparison for Businesses</h3>
            <p>Review developer platforms, team security controls, seat pricing, and API options for growing software and ops teams.</p>
            <b>Explore business tools <ArrowRight size={15} /></b>
          </Link>
          <Link to="/ai-finder" className="home-guide-card">
            <div className="home-guide-card-top"><i><WandSparkles size={22} /></i><small>05</small></div>
            <span>Guided Match</span>
            <h3>Guided AI Tool Finder</h3>
            <p>Not sure which AI tool is best for your needs? Answer two quick questions on role and budget to get a tailored shortlist.</p>
            <b>Launch AI Finder <ArrowRight size={15} /></b>
          </Link>
          <Link to="/categories" className="home-guide-card">
            <div className="home-guide-card-top"><i><Layers3 size={22} /></i><small>06</small></div>
            <span>All Categories</span>
            <h3>Browse Categories &amp; Alternatives</h3>
            <p>Explore our complete AI tools comparison list by category to discover top-rated alternatives and niche platforms.</p>
            <b>View all categories <ArrowRight size={15} /></b>
          </Link>
        </div>
      </section>

      {/* How to Compare Guide */}
      <section className="directory-home" style={{ background: 'transparent', marginTop: '3.75rem' }}>
        <div className="directory-section-head" style={{ marginBottom: '1.5rem' }}>
          <span className="directory-eyebrow">Buying framework</span>
          <h2 style={{ margin: '0.35rem 0 0.45rem', fontSize: 'clamp(1.45rem, 2.6vw, 2rem)', letterSpacing: '-0.03em' }}>How to compare AI tools by features and pricing</h2>
          <p className="content-section-intro" style={{ margin: 0 }}>
            Use this practical framework to compare different AI tools online, weigh AI tools pros and cons, and choose the best AI software for your workflow.
          </p>
        </div>
        <div className="home-guide-grid" style={{ marginTop: '1.25rem' }}>
          <Link to="/ai-finder" className="home-guide-card">
            <div className="home-guide-card-top"><i><SlidersHorizontal size={22} /></i><small>01</small></div>
            <span>Feature Check</span>
            <h3>Compare AI tools by features on real tasks</h3>
            <p>Run the same prompt, codebase, or video brief through 2 or 3 shortlisted platforms in our AI tools comparison chart to test real output quality and speed.</p>
            <b>Match by workflow <ArrowRight size={15} /></b>
          </Link>
          <Link to="/free-ai-tools" className="home-guide-card">
            <div className="home-guide-card-top"><i><CircleDollarSign size={22} /></i><small>02</small></div>
            <span>Pricing Check</span>
            <h3>Run an AI tools pricing comparison</h3>
            <p>Compare free and paid AI tools beyond headline monthly rates—check credit caps, per-seat costs, watermark rules, and annual billing terms.</p>
            <b>Compare free &amp; paid <ArrowRight size={15} /></b>
          </Link>
          <Link to="/ai-tool-alternatives" className="home-guide-card">
            <div className="home-guide-card-top"><i><ShieldCheck size={22} /></i><small>03</small></div>
            <span>Verdict &amp; Fit</span>
            <h3>Review pros, cons &amp; alternatives</h3>
            <p>Check verified AI tools reviews and comparison notes, data-privacy guarantees, and dedicated AI tools alternatives before committing your team.</p>
            <b>Browse alternatives <ArrowRight size={15} /></b>
          </Link>
        </div>
      </section>

      {/* Comparison FAQs */}
      <section className="directory-home" style={{ background: 'transparent', marginTop: '3.75rem', marginBottom: '2rem' }}>
        <div className="directory-section-head" style={{ marginBottom: '1.5rem' }}>
          <span className="directory-eyebrow">Common questions</span>
          <h2 style={{ margin: '0.35rem 0 0.45rem', fontSize: 'clamp(1.45rem, 2.6vw, 2rem)', letterSpacing: '-0.03em' }}>AI Tools Comparison FAQs</h2>
          <p className="content-section-intro" style={{ margin: 0 }}>
            Quick answers on how to compare multiple AI tools, evaluate pricing models, and pick the right platform.
          </p>
        </div>
        <div className="directory-faq-list" style={{ marginTop: '1.25rem' }}>
          <details open>
            <summary>How do I compare multiple AI tools side by side?</summary>
            <p>Pick any 2 or 3 products in the interactive selector above to generate a live AI tools comparison chart covering pricing model, starting price, directory rating, key features, strengths, and limitations.</p>
          </details>
          <details>
            <summary>How to choose the best AI tool for my needs?</summary>
            <p>Start with your primary workflow—writing, coding, research, or video—then compare AI tools based on features and pricing. If you want a fast shortlist first, try our guided AI Tool Finder.</p>
          </details>
          <details>
            <summary>Can I compare free and paid AI tools?</summary>
            <p>Yes. Every tool picker slot shows whether a product is Free, Freemium, Free Trial, or Paid so you can compare free AI tools alongside paid business plans.</p>
          </details>
          <details>
            <summary>What makes this a reliable place to compare AI software?</summary>
            <p>We keep paid promotion separate from organic comparison tables and editorial verdicts, and link directly to each provider&apos;s official website so you can verify live plan limits.</p>
          </details>
          <details>
            <summary>Can I see dedicated AI tools alternatives and reviews?</summary>
            <p>Yes. Click any tool in the comparison table to open its full profile with pros, cons, FAQs, and similar alternatives in the same category.</p>
          </details>
        </div>
      </section>
    </div>
  );
}
