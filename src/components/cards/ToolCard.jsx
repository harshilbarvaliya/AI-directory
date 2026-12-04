import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck } from 'lucide-react';

export default function ToolCard({ tool }) {
  const domain = tool.websiteUrl ? tool.websiteUrl.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : '';

  return (
    <article className="tool-card-minimal">
      <Link to={`/tool/${tool.slug}`} className="tool-card-minimal-preview" aria-label={`View ${tool.name}`}>
        <div className="tool-card-minimal-mockup" aria-hidden="true">
          <div className="tool-card-minimal-bar">
            <span className="tool-card-minimal-dots"><i /><i /><i /></span>
            {domain && <span className="tool-card-minimal-domain">{domain}</span>}
          </div>
          <div className="tool-card-minimal-lines">
            <span className="is-wide" />
            <span className="is-short" />
          </div>
        </div>
        <span className="tool-card-minimal-badge">{tool.pricingType}</span>
      </Link>
      <div className="tool-card-minimal-body">
        <Link to={`/tool/${tool.slug}`} className="tool-card-minimal-logo">
          <img src={tool.logo} alt={`${tool.name} logo`} width="40" height="40" loading="lazy" decoding="async" />
        </Link>
        <Link to={`/tool/${tool.slug}`} className="tool-card-minimal-title">
          <h3>{tool.name}</h3>
          {tool.verified && <BadgeCheck size={16} className="tool-card-minimal-verified" aria-label="Verified" />}
        </Link>
        <Link to={`/tool/${tool.slug}`} className="tool-card-minimal-cta">
          View tool <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
