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
import { tools } from '../data/mockData';

export const industriesList = [
  {
    id: 'software-saas',
    slug: 'software-saas',
    name: 'Software & SaaS',
    description: 'Code assistants, automated testing, documentation, and internal developer workflows.',
    workflows: ['Code generation', 'Bug fixing', 'Automated QA', 'API docs'],
    categorySlugs: ['coding-dev', 'website-app-builders', 'automation-ai-agents'],
    icon: Code2,
    color: '#6366f1'
  },
  {
    id: 'marketing-advertising',
    slug: 'marketing-advertising',
    name: 'Marketing & Advertising',
    description: 'SEO content engines, ad creative generation, social scheduling, and campaign analytics.',
    workflows: ['SEO articles', 'UGC ad creatives', 'Social copy', 'Email campaigns'],
    categorySlugs: ['marketing-seo', 'content-writing', 'social-media', 'email-outreach'],
    icon: TrendingUp,
    color: '#10b981'
  },
  {
    id: 'ecommerce-retail',
    slug: 'ecommerce-retail',
    name: 'E-Commerce & Retail',
    description: 'Product photography, background removal, catalog copywriting, and virtual try-on.',
    workflows: ['Product photos', 'Catalog descriptions', 'Virtual try-on', 'Store chat'],
    categorySlugs: ['ecommerce', 'image-design', 'customer-support'],
    icon: ShoppingBag,
    color: '#f59e0b'
  },
  {
    id: 'healthcare',
    slug: 'healthcare',
    name: 'Healthcare & Life Sciences',
    description: 'Clinical documentation, medical literature search, and patient intake automation.',
    workflows: ['Clinical notes', 'Medical research', 'Patient triage', 'Wellness apps'],
    categorySlugs: ['healthcare-wellness', 'productivity-search'],
    icon: HeartPulse,
    color: '#ef4444'
  },
  {
    id: 'finance-accounting',
    slug: 'finance-accounting',
    name: 'Finance & Accounting',
    description: 'Financial modeling, automated bookkeeping, invoice extraction, and risk analysis.',
    workflows: ['Forecasting', 'Invoice OCR', 'Expense tagging', 'Audit prep'],
    categorySlugs: ['finance-accounting', 'data-analytics', 'productivity-search'],
    icon: CircleDollarSign,
    color: '#16a34a'
  },
  {
    id: 'legal-compliance',
    slug: 'legal-compliance',
    name: 'Legal & Compliance',
    description: 'Contract review, clause comparison, policy drafting, and regulatory research.',
    workflows: ['Contract review', 'Clause checks', 'Legal research', 'Compliance'],
    categorySlugs: ['legal-contracts', 'productivity-search'],
    icon: Scale,
    color: '#0f766e'
  },
  {
    id: 'education-edtech',
    slug: 'education-edtech',
    name: 'Education & EdTech',
    description: 'AI tutoring, course creation, academic paper summaries, and study companions.',
    workflows: ['Course outlines', 'Paper research', 'Quiz generation', 'Tutoring'],
    categorySlugs: ['education-learning', 'productivity-search'],
    icon: GraduationCap,
    color: '#8b5cf6'
  },
  {
    id: 'real-estate',
    slug: 'real-estate',
    name: 'Real Estate & Property',
    description: 'Virtual room staging, property listing descriptions, and buyer lead qualification.',
    workflows: ['Virtual staging', 'Listing copy', 'Floor plans', 'Lead follow-up'],
    categorySlugs: ['real-estate', 'image-design', 'content-writing'],
    icon: Home,
    color: '#0d9488'
  },
  {
    id: 'media-creators',
    slug: 'media-creators',
    name: 'Media, Film & Creators',
    description: 'Video generation, Shorts repurposing, voice cloning, dubbing, and audio mastering.',
    workflows: ['Video editing', 'Shorts & Reels', 'Voiceovers', 'Subtitles & dubbing'],
    categorySlugs: ['video-voice', 'audio-music'],
    icon: Video,
    color: '#f43f5e'
  },
  {
    id: 'design-architecture',
    slug: 'design-architecture',
    name: 'Design & Architecture',
    description: 'Brand identity, UI/UX mockups, logo concepts, and photorealistic 3D interior renders.',
    workflows: ['UI/UX mockups', 'Logo design', 'Interior renders', 'Brand assets'],
    categorySlugs: ['design-branding', 'image-design'],
    icon: Palette,
    color: '#ec4899'
  },
  {
    id: 'hr-recruiting',
    slug: 'hr-recruiting',
    name: 'HR & Recruiting',
    description: 'Candidate screening, job description drafting, onboarding wikis, and team operations.',
    workflows: ['Resume review', 'Job descriptions', 'Onboarding docs', 'HR policies'],
    categorySlugs: ['business-hr', 'productivity-search'],
    icon: UsersRound,
    color: '#2563eb'
  },
  {
    id: 'customer-support',
    slug: 'customer-support',
    name: 'Customer Support & CX',
    description: '24/7 helpdesk agents, AI phone bots, ticket routing, and knowledge-base answers.',
    workflows: ['Helpdesk chat', 'AI voice agents', 'Ticket triage', 'Self-service docs'],
    categorySlugs: ['customer-support', 'chatbots-ai-assistants'],
    icon: Headphones,
    color: '#06b6d4'
  },
  {
    id: 'sales-revenue',
    slug: 'sales-revenue',
    name: 'Sales & B2B Revenue',
    description: 'Lead enrichment, cold outreach personalization, call coaching, and CRM updates.',
    workflows: ['Cold outreach', 'Lead scoring', 'Call summaries', 'Sales decks'],
    categorySlugs: ['sales-tools', 'email-outreach', 'marketing-seo'],
    icon: Building2,
    color: '#4f46e5'
  },
  {
    id: 'travel-hospitality',
    slug: 'travel-hospitality',
    name: 'Travel & Hospitality',
    description: 'Itinerary builders, multilingual guest messaging, and local travel recommendations.',
    workflows: ['Itineraries', 'Multilingual chat', 'Guest guides', 'Trip planning'],
    categorySlugs: ['travel', 'productivity-search'],
    icon: Compass,
    color: '#0ea5e9'
  },
  {
    id: 'gaming-3d',
    slug: 'gaming-3d',
    name: 'Gaming & 3D Studios',
    description: '3D asset generation, texture synthesis, character art, and interactive dialogue.',
    workflows: ['3D models', 'Textures', 'Concept art', 'NPC dialogue'],
    categorySlugs: ['3d-gaming', 'image-design'],
    icon: Gamepad2,
    color: '#db2777'
  },
  {
    id: 'cybersecurity',
    slug: 'cybersecurity',
    name: 'Cybersecurity & Governance',
    description: 'AI risk governance, model monitoring, data-leak prevention, and security audits.',
    workflows: ['AI governance', 'Risk audits', 'Policy guardrails', 'Access control'],
    categorySlugs: ['ai-security-governance', 'coding-dev'],
    icon: Shield,
    color: '#334155'
  }
];

export default function IndustriesPage() {
  const { slug } = useParams();
  const [query, setQuery] = useState('');

  if (slug) {
    const industry = industriesList.find(i => i.slug === slug) || industriesList[0];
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
    </div>
  );
}
