import React from 'react';
import { Rocket, CheckCircle2, Zap, ArrowRight, ShieldCheck, AlertTriangle, Mail } from 'lucide-react';
import Button from '../components/common/Button';
import PricingCard from '../components/cards/PricingCard';
import NewYearOfferBanner from '../components/common/NewYearOfferBanner';
import { usePricingPlans } from '../utils/catalogOverrides';

export default function SubmitPage() {
  const plans = usePricingPlans();
  return (
    <div className="page-wrapper container">
      {/* Hero Section */}
      <div className="page-hero">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#818cf8', fontSize: '0.8125rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          <Rocket size={14} />
          Founder Growth Engine
        </div>
        <h1 className="page-hero-title">Submit & Launch Your AI Tool</h1>
        <p className="page-hero-desc">
          Get your software in front of thousands of developers, founders, and AI enthusiasts seeking modern workflow automation.
        </p>
        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Button to="/submit/new" variant="primary" size="lg" icon={Rocket} iconPosition="left">
            Start Submission Form
          </Button>
          <Button to="/pricing" variant="secondary" size="lg">
            Compare Founder Plans
          </Button>
        </div>
      </div>

      {/* Submission Plan Grid */}
      <div className="section-header" style={{ textAlign: 'center', marginTop: '2rem' }}>
        <h2 className="section-title">Select a Listing or Promotion Package</h2>
        <p className="section-subtitle" style={{ margin: '0 auto' }}>
          Choose a review or launch package for expedited editorial evaluation, homepage spotlight, and founder telemetry.
        </p>
      </div>

      <NewYearOfferBanner />

      <div className="grid-pricing" style={{ marginBottom: '2.5rem' }}>
        {plans.slice(0, 3).map(plan => (
          <PricingCard key={plan.id} plan={plan} />
        ))}
      </div>

      {/* Special Category Pricing Notice (Casino, Gambling & NSFW) */}
      <div
        className="glass-card"
        style={{
          padding: '1.75rem 2rem',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.25rem',
          marginBottom: '1.5rem',
          border: '1px solid rgba(245, 158, 11, 0.35)',
          background: 'rgba(245, 158, 11, 0.06)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flex: '1 1 420px' }}>
          <AlertTriangle size={28} style={{ color: '#f59e0b', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h3 style={{ fontSize: '1.0625rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              Casino, Gambling &amp; NSFW Tool Submissions — Custom Pricing
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
              Tools in <strong>Casino, Gambling, Betting, or NSFW / Adult</strong> categories are not covered by our standard listing packages and have <strong>separate custom pricing</strong>. Please message our team before submitting so we can review eligibility and share custom listing rates.
            </p>
          </div>
        </div>
        <Button
          to="/contact?subject=Casino%20%2F%20Gambling%20%2F%20NSFW%20Tool%20Listing"
          variant="primary"
          size="md"
          icon={Mail}
          iconPosition="left"
        >
          Message Us for Pricing
        </Button>
      </div>

      {/* Trust Guarantee */}
      <div
        className="glass-card"
        style={{
          padding: '2rem',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
          border: '1px solid var(--border-subtle)'
        }}
      >
        <ShieldCheck size={32} style={{ color: '#10b981', flexShrink: 0 }} />
        <div>
          <h4 style={{ fontSize: '1.0625rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
            Our Editorial Transparency Commitment
          </h4>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>
            Purchasing a Fast Track or Pro Launch package expedites review queue time and provides labeled featured placements. Payment does not guarantee an artificially positive review or alter our organic ranking algorithm.
          </p>
        </div>
      </div>
    </div>
  );
}
