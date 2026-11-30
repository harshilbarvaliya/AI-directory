import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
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
  TrendingUp,
  UsersRound,
  Video
} from 'lucide-react';

const industries = [
  {
    id: 'software-saas',
    name: 'Software & SaaS',
    description: 'Code assistants, automated testing, documentation, and internal developer workflows.',
    workflows: ['Code generation', 'Bug fixing', 'Automated QA', 'API docs'],
    to: '/categories/coding-dev',
    icon: Code2,
    color: '#6366f1'
  },
  {
    id: 'marketing-advertising',
    name: 'Marketing & Advertising',
    description: 'SEO content engines, ad creative generation, social scheduling, and campaign analytics.',
    workflows: ['SEO articles', 'UGC ad creatives', 'Social copy', 'Email campaigns'],
    to: '/categories/marketing-seo',
    icon: TrendingUp,
    color: '#10b981'
  },
  {
    id: 'ecommerce-retail',
    name: 'E-Commerce & Retail',
    description: 'Product photography, background removal, catalog copywriting, and virtual try-on.',
    workflows: ['Product photos', 'Catalog descriptions', 'Virtual try-on', 'Store chat'],
    to: '/categories/ecommerce',
    icon: ShoppingBag,
    color: '#f59e0b'
  },
  {
    id: 'healthcare',
    name: 'Healthcare & Life Sciences',
    description: 'Clinical documentation, medical literature search, and patient intake automation.',
    workflows: ['Clinical notes', 'Medical research', 'Patient triage', 'Wellness apps'],
    to: '/categories/healthcare-wellness',
    icon: HeartPulse,
    color: '#ef4444'
  },
  {
    id: 'finance-accounting',
    name: 'Finance & Accounting',
    description: 'Financial modeling, automated bookkeeping, invoice extraction, and risk analysis.',
    workflows: ['Forecasting', 'Invoice OCR', 'Expense tagging', 'Audit prep'],
    to: '/categories/finance-accounting',
    icon: CircleDollarSign,
    color: '#16a34a'
  },
  {
    id: 'legal-compliance',
    name: 'Legal & Compliance',
    description: 'Contract review, clause comparison, policy drafting, and regulatory research.',
    workflows: ['Contract review', 'Clause checks', 'Legal research', 'Compliance'],
    to: '/categories/legal-contracts',
    icon: Scale,
    color: '#0f766e'
  },
  {
    id: 'education-edtech',
    name: 'Education & EdTech',
    description: 'AI tutoring, course creation, academic paper summaries, and study companions.',
    workflows: ['Course outlines', 'Paper research', 'Quiz generation', 'Tutoring'],
    to: '/categories/education-learning',
    icon: GraduationCap,
    color: '#8b5cf6'
  },
  {
    id: 'real-estate',
    name: 'Real Estate & Property',
    description: 'Virtual room staging, property listing descriptions, and buyer lead qualification.',
    workflows: ['Virtual staging', 'Listing copy', 'Floor plans', 'Lead follow-up'],
    to: '/categories/real-estate',
    icon: Home,
    color: '#0d9488'
  },
  {
    id: 'media-creators',
    name: 'Media, Film & Creators',
    description: 'Video generation, Shorts repurposing, voice cloning, dubbing, and audio mastering.',
    workflows: ['Video editing', 'Shorts & Reels', 'Voiceovers', 'Subtitles & dubbing'],
    to: '/categories/video-voice',
    icon: Video,
    color: '#f43f5e'
  },
  {
    id: 'design-architecture',
    name: 'Design & Architecture',
    description: 'Brand identity, UI/UX mockups, logo concepts, and photorealistic 3D interior renders.',
    workflows: ['UI/UX mockups', 'Logo design', 'Interior renders', 'Brand assets'],
    to: '/categories/design-branding',
    icon: Palette,
    color: '#ec4899'
  },
  {
    id: 'hr-recruiting',
    name: 'HR & Recruiting',
    description: 'Candidate screening, job description drafting, onboarding wikis, and team operations.',
    workflows: ['Resume review', 'Job descriptions', 'Onboarding docs', 'HR policies'],
    to: '/categories/business-hr',
    icon: UsersRound,
    color: '#2563eb'
  },
  {
    id: 'customer-support',
    name: 'Customer Support & CX',
    description: '24/7 helpdesk agents, AI phone bots, ticket routing, and knowledge-base answers.',
    workflows: ['Helpdesk chat', 'AI voice agents', 'Ticket triage', 'Self-service docs'],
    to: '/categories/customer-support',
    icon: Headphones,
    color: '#06b6d4'
  },
  {
    id: 'sales-revenue',
    name: 'Sales & B2B Revenue',
    description: 'Lead enrichment, cold outreach personalization, call coaching, and CRM updates.',
    workflows: ['Cold outreach', 'Lead scoring', 'Call summaries', 'Sales decks'],
    to: '/categories/sales-tools',
    icon: Building2,
    color: '#4f46e5'
  },
  {
    id: 'travel-hospitality',
    name: 'Travel & Hospitality',
    description: 'Itinerary builders, multilingual guest messaging, and local travel recommendations.',
    workflows: ['Itineraries', 'Multilingual chat', 'Guest guides', 'Trip planning'],
    to: '/categories/travel',
    icon: Compass,
    color: '#0ea5e9'
  },
  {
    id: 'gaming-3d',
    name: 'Gaming & 3D Studios',
    description: '3D asset generation, texture synthesis, character art, and interactive dialogue.',
    workflows: ['3D models', 'Textures', 'Concept art', 'NPC dialogue'],
    to: '/categories/3d-gaming',
    icon: Gamepad2,
    color: '#db2777'
  },
  {
    id: 'cybersecurity',
    name: 'Cybersecurity & Governance',
    description: 'AI risk governance, model monitoring, data-leak prevention, and security audits.',
    workflows: ['AI governance', 'Risk audits', 'Policy guardrails', 'Access control'],
    to: '/categories/ai-security-governance',
    icon: Shield,
    color: '#334155'
  }
];

export default function IndustriesPage() {
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();

  const visibleIndustries = industries.filter(item => (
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
            <Link to={item.to} key={item.id} className="industry-card" style={{ '--industry-color': item.color }}>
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
