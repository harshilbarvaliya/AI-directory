import React from 'react';
import { Check, ArrowRight } from 'lucide-react';
import Button from '../common/Button';
import { parsePriceNumber, trackEvent } from '../../utils/analytics';
import { getEffectivePlanPricing, useNewYearOfferCountdown } from '../../utils/newYearOffer';

export default function PricingCard({ plan }) {
  const offerCountdown = useNewYearOfferCountdown();
  const effectivePricing = getEffectivePlanPricing(plan, offerCountdown.active);
  return (
    <div
      className={`glass-card ${plan.popular ? 'glass-card-glow' : ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem 1.5rem',
        borderRadius: '20px',
        border: plan.popular ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
        background: plan.popular
          ? 'linear-gradient(180deg, rgba(99, 102, 241, 0.08) 0%, var(--bg-card) 42%)'
          : 'var(--bg-card)',
        position: 'relative',
        height: '100%'
      }}
    >
      <div style={{ minHeight: '28px', marginBottom: '0.65rem', display: 'flex', alignItems: 'center' }}>
        {plan.badge && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              fontSize: '0.71875rem',
              fontWeight: '700',
              padding: '0.25rem 0.7rem',
              borderRadius: '9999px',
              whiteSpace: 'nowrap',
              background: plan.popular ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'var(--bg-elevated)',
              color: plan.popular ? '#ffffff' : 'var(--text-primary)',
              border: plan.popular ? 'none' : '1px solid var(--border-subtle)',
              boxShadow: plan.popular ? '0 2px 10px rgba(99, 102, 241, 0.35)' : 'none'
            }}
          >
            {plan.badge}
          </span>
        )}
      </div>

      <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 0.5rem', lineHeight: '1.3' }}>
        {plan.name}
      </h3>

      <p style={{ fontSize: '0.84375rem', color: 'var(--text-secondary)', minHeight: '62px', marginBottom: '1.15rem', lineHeight: '1.5' }}>
        {plan.description}
      </p>

      {/* Price */}
      <div style={{ minHeight: '58px', marginBottom: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.25rem 0.5rem' }}>
          <span style={{ fontSize: '2.2rem', fontWeight: '800', fontFamily: 'Inter, sans-serif', color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.05 }}>
            {effectivePricing.price}
          </span>
          {effectivePricing.isOfferActive && effectivePricing.regularPrice && (
            <span
              style={{
                fontSize: '1.05rem',
                fontWeight: '700',
                color: 'var(--text-muted)',
                textDecoration: 'line-through',
                textDecorationThickness: '2px'
              }}
            >
              {effectivePricing.regularPrice}
            </span>
          )}
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
            {plan.period}
          </span>
        </div>
        {effectivePricing.isOfferActive && effectivePricing.savingsLabel && (
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                fontSize: '0.7rem',
                fontWeight: '700',
                padding: '0.18rem 0.55rem',
                borderRadius: '9999px',
                background: 'rgba(16, 185, 129, 0.12)',
                color: '#059669',
                border: '1px solid rgba(16, 185, 129, 0.28)'
              }}
            >
              New Year Offer · {effectivePricing.savingsLabel}
            </span>
          </div>
        )}
      </div>

      {/* CTA Button */}
      <Button
        to={`/submit/new?plan=${plan.id}`}
        variant={plan.popular ? 'primary' : 'secondary'}
        size="lg"
        style={{ width: '100%', marginBottom: '1.75rem' }}
        icon={ArrowRight}
        iconPosition="right"
        onClick={() =>
          trackEvent('select_plan', {
            plan_id: plan.id,
            plan_name: plan.name,
            value: parsePriceNumber(effectivePricing.price),
            currency: 'USD',
            source_page: typeof window !== 'undefined' ? window.location.pathname : ''
          })
        }
      >
        {plan.cta}
      </Button>

      {/* Features List */}
      <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', display: 'block', marginBottom: '0.75rem' }}>
          What's Included:
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          {plan.features.map((feat, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.84375rem', color: 'var(--text-secondary)' }}>
              <Check size={16} style={{ color: '#10b981', flexShrink: 0, marginTop: '2px' }} />
              <span style={{ lineHeight: '1.4' }}>{feat}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PricingGrid({ plans = [], style = {} }) {
  const hasOrphanBanner = plans.length > 4 && plans.length % 4 === 1;
  const gridPlans = hasOrphanBanner ? plans.slice(0, plans.length - 1) : plans;
  const bannerPlan = hasOrphanBanner ? plans[plans.length - 1] : null;

  return (
    <div style={style}>
      <div className="grid-pricing">
        {gridPlans.map(plan => (
          <PricingCard key={plan.id} plan={plan} />
        ))}
      </div>

      {bannerPlan && (
        <div
          className="glass-card"
          style={{
            marginTop: '1.5rem',
            padding: '2rem',
            borderRadius: '20px',
            border: '1px solid var(--border-subtle)',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.06) 0%, var(--bg-card) 55%)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '2rem',
            alignItems: 'center'
          }}
        >
          <div>
            {bannerPlan.badge && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '0.71875rem',
                  fontWeight: '700',
                  padding: '0.25rem 0.7rem',
                  borderRadius: '9999px',
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                  marginBottom: '0.75rem'
                }}
              >
                {bannerPlan.badge}
              </span>
            )}
            <h3 style={{ fontSize: '1.4rem', fontWeight: '750', color: 'var(--text-primary)', margin: '0 0 0.45rem' }}>
              {bannerPlan.name}
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.55', margin: '0 0 1.25rem', maxWidth: '480px' }}>
              {bannerPlan.description}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1rem 1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem' }}>
                <span style={{ fontSize: '2.25rem', fontWeight: '800', fontFamily: 'Inter, sans-serif', color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1 }}>
                  {bannerPlan.price}
                </span>
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {bannerPlan.period}
                </span>
              </div>
              <Button
                to={`/submit/new?plan=${bannerPlan.id}`}
                variant="primary"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                onClick={() =>
                  trackEvent('select_plan', {
                    plan_id: bannerPlan.id,
                    plan_name: bannerPlan.name,
                    value: parsePriceNumber(bannerPlan.price),
                    currency: 'USD',
                    source_page: typeof window !== 'undefined' ? window.location.pathname : ''
                  })
                }
              >
                {bannerPlan.cta}
              </Button>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', display: 'block', marginBottom: '0.85rem' }}>
              What&apos;s Included:
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.65rem 1.25rem' }}>
              {bannerPlan.features.map((feat, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.84375rem', color: 'var(--text-secondary)' }}>
                  <Check size={16} style={{ color: '#10b981', flexShrink: 0, marginTop: '2px' }} />
                  <span style={{ lineHeight: '1.4' }}>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
