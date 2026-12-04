export const industriesMeta = [
  {
    id: 'software-saas',
    slug: 'software-saas',
    name: 'Software & SaaS',
    description: 'Code assistants, automated testing, documentation, and internal developer workflows.',
    workflows: ['Code generation', 'Bug fixing', 'Automated QA', 'API docs'],
    categorySlugs: ['coding-dev', 'website-app-builders', 'automation-ai-agents'],
    iconKey: 'code',
    color: '#6366f1'
  },
  {
    id: 'marketing-advertising',
    slug: 'marketing-advertising',
    name: 'Marketing & Advertising',
    description: 'SEO content engines, ad creative generation, social scheduling, and campaign analytics.',
    workflows: ['SEO articles', 'UGC ad creatives', 'Social copy', 'Email campaigns'],
    categorySlugs: ['marketing-seo', 'content-writing', 'social-media', 'email-outreach'],
    iconKey: 'trending',
    color: '#10b981'
  },
  {
    id: 'ecommerce-retail',
    slug: 'ecommerce-retail',
    name: 'E-Commerce & Retail',
    description: 'Product photography, background removal, catalog copywriting, and virtual try-on.',
    workflows: ['Product photos', 'Catalog descriptions', 'Virtual try-on', 'Store chat'],
    categorySlugs: ['ecommerce', 'image-design', 'customer-support'],
    iconKey: 'shopping',
    color: '#f59e0b'
  },
  {
    id: 'healthcare',
    slug: 'healthcare',
    name: 'Healthcare & Life Sciences',
    description: 'Clinical documentation, medical literature search, and patient intake automation.',
    workflows: ['Clinical notes', 'Medical research', 'Patient triage', 'Wellness apps'],
    categorySlugs: ['healthcare-wellness', 'productivity-search'],
    iconKey: 'heart',
    color: '#ef4444'
  },
  {
    id: 'finance-accounting',
    slug: 'finance-accounting',
    name: 'Finance & Accounting',
    description: 'Financial modeling, automated bookkeeping, invoice extraction, and risk analysis.',
    workflows: ['Forecasting', 'Invoice OCR', 'Expense tagging', 'Audit prep'],
    categorySlugs: ['finance-accounting', 'data-analytics', 'productivity-search'],
    iconKey: 'dollar',
    color: '#16a34a'
  },
  {
    id: 'legal-compliance',
    slug: 'legal-compliance',
    name: 'Legal & Compliance',
    description: 'Contract review, clause comparison, policy drafting, and regulatory research.',
    workflows: ['Contract review', 'Clause checks', 'Legal research', 'Compliance'],
    categorySlugs: ['legal-contracts', 'productivity-search'],
    iconKey: 'scale',
    color: '#0f766e'
  },
  {
    id: 'education-edtech',
    slug: 'education-edtech',
    name: 'Education & EdTech',
    description: 'AI tutoring, course creation, academic paper summaries, and study companions.',
    workflows: ['Course outlines', 'Paper research', 'Quiz generation', 'Tutoring'],
    categorySlugs: ['education-learning', 'productivity-search'],
    iconKey: 'graduation',
    color: '#8b5cf6'
  },
  {
    id: 'real-estate',
    slug: 'real-estate',
    name: 'Real Estate & Property',
    description: 'Virtual room staging, property listing descriptions, and buyer lead qualification.',
    workflows: ['Virtual staging', 'Listing copy', 'Floor plans', 'Lead follow-up'],
    categorySlugs: ['real-estate', 'image-design', 'content-writing'],
    iconKey: 'home',
    color: '#0d9488'
  },
  {
    id: 'media-creators',
    slug: 'media-creators',
    name: 'Media, Film & Creators',
    description: 'Video generation, Shorts repurposing, voice cloning, dubbing, and audio mastering.',
    workflows: ['Video editing', 'Shorts & Reels', 'Voiceovers', 'Subtitles & dubbing'],
    categorySlugs: ['video-voice', 'audio-music'],
    iconKey: 'video',
    color: '#f43f5e'
  },
  {
    id: 'design-architecture',
    slug: 'design-architecture',
    name: 'Design & Architecture',
    description: 'Brand identity, UI/UX mockups, logo concepts, and photorealistic 3D interior renders.',
    workflows: ['UI/UX mockups', 'Logo design', 'Interior renders', 'Brand assets'],
    categorySlugs: ['design-branding', 'image-design'],
    iconKey: 'palette',
    color: '#ec4899'
  },
  {
    id: 'hr-recruiting',
    slug: 'hr-recruiting',
    name: 'HR & Recruiting',
    description: 'Candidate screening, job description drafting, onboarding wikis, and team operations.',
    workflows: ['Resume review', 'Job descriptions', 'Onboarding docs', 'HR policies'],
    categorySlugs: ['business-hr', 'productivity-search'],
    iconKey: 'users',
    color: '#2563eb'
  },
  {
    id: 'customer-support',
    slug: 'customer-support',
    name: 'Customer Support & CX',
    description: '24/7 helpdesk agents, AI phone bots, ticket routing, and knowledge-base answers.',
    workflows: ['Helpdesk chat', 'AI voice agents', 'Ticket triage', 'Self-service docs'],
    categorySlugs: ['customer-support', 'chatbots-ai-assistants'],
    iconKey: 'headphones',
    color: '#06b6d4'
  },
  {
    id: 'sales-revenue',
    slug: 'sales-revenue',
    name: 'Sales & B2B Revenue',
    description: 'Lead enrichment, cold outreach personalization, call coaching, and CRM updates.',
    workflows: ['Cold outreach', 'Lead scoring', 'Call summaries', 'Sales decks'],
    categorySlugs: ['sales-tools', 'email-outreach', 'marketing-seo'],
    iconKey: 'building',
    color: '#4f46e5'
  },
  {
    id: 'travel-hospitality',
    slug: 'travel-hospitality',
    name: 'Travel & Hospitality',
    description: 'Itinerary builders, multilingual guest messaging, and local travel recommendations.',
    workflows: ['Itineraries', 'Multilingual chat', 'Guest guides', 'Trip planning'],
    categorySlugs: ['travel', 'productivity-search'],
    iconKey: 'compass',
    color: '#0ea5e9'
  },
  {
    id: 'gaming-3d',
    slug: 'gaming-3d',
    name: 'Gaming & 3D Studios',
    description: '3D asset generation, texture synthesis, character art, and interactive dialogue.',
    workflows: ['3D models', 'Textures', 'Concept art', 'NPC dialogue'],
    categorySlugs: ['3d-gaming', 'image-design'],
    iconKey: 'gamepad',
    color: '#db2777'
  },
  {
    id: 'cybersecurity',
    slug: 'cybersecurity',
    name: 'Cybersecurity & Governance',
    description: 'AI risk governance, model monitoring, data-leak prevention, and security audits.',
    workflows: ['AI governance', 'Risk audits', 'Policy guardrails', 'Access control'],
    categorySlugs: ['ai-security-governance', 'coding-dev'],
    iconKey: 'shield',
    color: '#334155'
  }
];
