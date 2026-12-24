import React from 'react';
import { Rocket, Zap, CheckCircle2, ArrowRight } from 'lucide-react';
import Button from '../components/common/Button';
import { PricingGrid } from '../components/cards/PricingCard';
import { usePricingPlans } from '../utils/catalogOverrides';

export default function PromotePage() {
  const plans = usePricingPlans();
  return (
    <div className="page-wrapper container">
      <div className="page-hero">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#fb923c', fontSize: '0.8125rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          <Zap size={14} />
          Growth & Promotion
        </div>
        <h1 className="page-hero-title">Promote Your AI Product</h1>
        <p className="page-hero-desc">
          Accelerate your distribution with transparent featured spots, homepage spotlights, newsletter dispatches, and category sponsorships.
        </p>
      </div>

      <PricingGrid plans={plans} />
    </div>
  );
}
