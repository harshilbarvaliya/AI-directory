import React from 'react';
import { DollarSign, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { PricingGrid } from '../components/cards/PricingCard';
import NewYearOfferBanner from '../components/common/NewYearOfferBanner';
import { usePricingPlans } from '../utils/catalogOverrides';

export default function FounderPricingPage() {
  const plans = usePricingPlans();
  return (
    <div className="page-wrapper container">
      <div className="page-hero">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#34d399', fontSize: '0.8125rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          <DollarSign size={14} />
          Transparent Pricing
        </div>
        <h1 className="page-hero-title">Founder Pricing & Listing Packages</h1>
        <p className="page-hero-desc">
          Choose between our free editorial submission queue or guaranteed launch and growth amplification packages.
        </p>
      </div>

      <NewYearOfferBanner />

      <PricingGrid plans={plans} style={{ marginBottom: '4rem' }} />

      {/* Comparison Rules */}
      <div className="glass-card" style={{ padding: '2rem', borderRadius: '20px', border: '1px solid var(--border-subtle)' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '1rem' }}>
          Monetization &amp; Integrity Standards
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          <div>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: '700', color: '#059669', marginBottom: '0.25rem' }}>What Money Buys</h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>Expedited 48h review queues, labeled featured banners, newsletter slots, and telemetry access.</p>
          </div>
          <div>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: '700', color: '#e11d48', marginBottom: '0.25rem' }}>What Money Never Buys</h4>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>Artificially high organic rankings, fabricated review scores, or dishonest comparison verdicts.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
