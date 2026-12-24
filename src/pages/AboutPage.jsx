import React from 'react';
import { Sparkles, ShieldCheck, Target, HeartHandshake } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="page-wrapper container" style={{ maxWidth: '840px' }}>
      <div className="page-hero">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#818cf8', fontSize: '0.8125rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          <Sparkles size={14} />
          Our Mission
        </div>
        <h1 className="page-hero-title">About Online AI Tools Directory</h1>
        <p className="page-hero-desc">
          Your trusted AI tools website and curated AI tools directory list for discovering and comparing the best AI tools.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="glass-card" style={{ padding: '2rem', borderRadius: '20px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Target size={20} style={{ color: 'var(--accent-primary)' }} />
            Why We Built Online AI Tools Directory
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: '1.6' }}>
            With thousands of generative AI apps and agentic platforms launching every month, finding the best AI tools that deliver measurable value has become noisy and frustrating. Online AI Tools Directory is an independent AI tool directory and free AI tools directory that cuts through marketing hype by clarifying pricing models, organizing a structured AI tools list, and publishing transparent editorial reviews.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '2rem', borderRadius: '20px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={20} style={{ color: '#10b981' }} />
            Our Editorial Principles
          </h2>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            <li><strong>Independence:</strong> No amount of money can buy a positive verdict or artificially inflated review score.</li>
            <li><strong>Authenticity:</strong> We test software with actual prompt workloads before awarding badges.</li>
            <li><strong>Transparency:</strong> Sponsored placements and affiliate relationships are always clearly disclosed.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
