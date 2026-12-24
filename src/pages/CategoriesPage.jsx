import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChartNoAxesCombined,
  CircleDollarSign,
  Code2,
  Compass,
  FileText,
  Gamepad2,
  GraduationCap,
  Headphones,
  Heart,
  HeartPulse,
  Image,
  Languages,
  Layers3,
  Mail,
  MessageSquare,
  Mic2,
  Palette,
  PanelsTopLeft,
  Presentation,
  Scale,
  Search,
  Share2,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  UsersRound,
  Video,
  Workflow
} from 'lucide-react';
import { useCatalogData } from '../utils/catalogOverrides';

const iconMap = {
  Code: Code2,
  FileText,
  Image,
  Video,
  Compass,
  TrendingUp,
  MessageSquare,
  Headphones,
  Share2,
  Mail,
  ShieldCheck,
  Palette,
  ScanFace: Image,
  Mic2,
  PanelsTopLeft,
  Workflow,
  ChartNoAxesCombined,
  MessagesSquare: MessageSquare,
  Presentation,
  UsersRound,
  CircleDollarSign,
  Scale,
  ShoppingBag,
  GraduationCap,
  Gamepad2,
  Heart,
  HeartPulse,
  Shield,
  Languages
};

const categoryGroups = [
  {
    id: 'text-writing',
    label: 'Text & Writing',
    icon: FileText,
    color: '#8b5cf6',
    slugs: [
      'content-writing',
      'copywriting',
      'paraphraser',
      'prompts',
      'story-teller',
      'summarizer',
      'ai-detection-content',
      'humanize-ai-content',
      'translation-localisation',
      'presentations'
    ]
  },
  {
    id: 'code-engineering',
    label: 'Code & Engineering',
    icon: Code2,
    color: '#6366f1',
    slugs: [
      'coding-dev',
      'website-app-builders',
      'low-code-no-code',
      'spreadsheets-sql',
      'automation-ai-agents',
      'rag-knowledge-bases',
      'local-open-source-ai',
      'mcp-integrations',
      'ai-testing-qa',
      'ai-security-governance'
    ]
  },
  {
    id: 'media-creative',
    label: 'Image, Video & Audio',
    icon: Image,
    color: '#ec4899',
    slugs: [
      'image-design',
      'design-branding',
      'logo-generator',
      'photo-editing-avatars',
      'background-object-remover',
      'anime-generator',
      'face-swap',
      'interior-architecture',
      'video-voice',
      'video-editing',
      'youtube-shorts-repurposing',
      'personalized-videos',
      'video-enhancer',
      'audio-music',
      'text-to-speech',
      '3d-gaming'
    ]
  },
  {
    id: 'marketing-growth',
    label: 'Marketing, Sales & E-Commerce',
    icon: TrendingUp,
    color: '#10b981',
    slugs: [
      'marketing-seo',
      'social-media',
      'email-outreach',
      'ai-ugc-ad-creatives',
      'sales-tools',
      'ecommerce',
      'fashion'
    ]
  },
  {
    id: 'business-ops',
    label: 'Business & Productivity',
    icon: Compass,
    color: '#06b6d4',
    slugs: [
      'productivity-search',
      'ai-chrome-extensions',
      'project-management',
      'meetings-transcription',
      'data-analytics',
      'customer-support',
      'ai-voice-agents',
      'chatbots-ai-assistants',
      'business-hr',
      'finance-accounting',
      'legal-contracts',
      'real-estate',
      'startup-tools',
      'resume-career'
    ]
  },
  {
    id: 'learning-lifestyle',
    label: 'Education, Lifestyle & More',
    icon: GraduationCap,
    color: '#f59e0b',
    slugs: [
      'education-learning',
      'academic-research',
      'healthcare-wellness',
      'lifestyle-entertainment',
      'travel',
      'fitness-nutrition',
      'gift-ideas',
      'life-assistant',
      'fun-gaming',
      'resources-directories'
    ]
  }
];

export default function CategoriesPage() {
  const { categories, tools } = useCatalogData();
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLowerCase();

  const categoryDirectory = useMemo(() => categories.map(category => ({
    ...category,
    publishedTools: tools.filter(tool => tool.categorySlug === category.slug || tool.relatedCategory === category.slug)
  })), [categories, tools]);

  const visibleCategories = categoryDirectory.filter(category => (
    !normalizedQuery ||
    category.name.toLowerCase().includes(normalizedQuery) ||
    category.description.toLowerCase().includes(normalizedQuery) ||
    category.popularTasks.some(task => task.toLowerCase().includes(normalizedQuery))
  ));

  const groupedSections = useMemo(() => {
    const bySlug = new Map(visibleCategories.map(cat => [cat.slug, cat]));
    const used = new Set();
    const sections = categoryGroups
      .map(group => {
        const items = group.slugs.map(slug => bySlug.get(slug)).filter(Boolean);
        items.forEach(item => used.add(item.slug));
        return { ...group, items };
      })
      .filter(group => group.items.length > 0);

    const remaining = visibleCategories.filter(cat => !used.has(cat.slug));
    if (remaining.length > 0) {
      sections.push({ id: 'other', label: 'Other', icon: Layers3, color: '#64748b', items: remaining });
    }
    return sections;
  }, [visibleCategories]);

  return (
    <div className="categories-directory-page">
      <section className="categories-minimal-hero">
        <div className="container">
          <h1>AI Tools Directory List by Category</h1>
          <p>Browse {categories.length} curated categories in our AI tools list, grouped by workflow and capability.</p>
          <label className="categories-minimal-search">
            <Search size={17} />
            <input
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search categories or capabilities..."
              aria-label="Search categories"
            />
            <span>{visibleCategories.length} categories</span>
          </label>
        </div>
      </section>

      <section className="categories-minimal-library" aria-label="AI tool categories">
        <div className="container">
          {groupedSections.length > 0 ? (
            <div className="categories-minimal-groups">
              {groupedSections.map(group => {
                const GroupIcon = group.icon;
                return (
                  <div className="categories-minimal-group" key={group.id}>
                    <h2 className="categories-minimal-group-title">
                      <span className="categories-minimal-group-icon" style={{ color: group.color }}>
                        <GroupIcon size={17} />
                      </span>
                      {group.label}
                    </h2>
                    <div className="categories-minimal-grid">
                      {group.items.map(category => {
                        const publishedCount = category.publishedTools.length;
                        return (
                          <Link
                            to={`/categories/${category.slug}`}
                            className="category-minimal-card"
                            key={category.id}
                          >
                            <h3>{category.name}</h3>
                            <p>{category.description}</p>
                            <div className="category-minimal-card-footer">
                              <span>{publishedCount ? `${publishedCount} ${publishedCount === 1 ? 'tool' : 'tools'}` : 'Open'}</span>
                              <ArrowRight size={14} />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="categories-empty-state">
              <Search size={30} />
              <h3>No matching category</h3>
              <p>Try a broader capability or browse all available categories.</p>
              <button type="button" onClick={() => setQuery('')}>Show all categories</button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
