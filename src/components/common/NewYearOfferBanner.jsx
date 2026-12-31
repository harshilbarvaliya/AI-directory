import React from 'react';
import { Sparkles, Clock } from 'lucide-react';
import { useNewYearOfferCountdown } from '../../utils/newYearOffer';

function padTwo(value) {
  return String(Math.max(0, value)).padStart(2, '0');
}

export default function NewYearOfferBanner({ style = {} }) {
  const countdown = useNewYearOfferCountdown();

  if (!countdown.active) {
    return null;
  }

  const units = [
    { label: 'Days', value: padTwo(countdown.days) },
    { label: 'Hrs', value: padTwo(countdown.hours) },
    { label: 'Min', value: padTwo(countdown.minutes) },
    { label: 'Sec', value: padTwo(countdown.seconds) }
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem 1.5rem',
        padding: '1rem 1.35rem',
        borderRadius: '18px',
        border: '1px solid rgba(79, 70, 229, 0.25)',
        background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.08) 0%, rgba(139, 92, 246, 0.06) 55%, rgba(16, 185, 129, 0.06) 100%)',
        boxShadow: '0 8px 24px rgba(79, 70, 229, 0.08)',
        marginBottom: '1.75rem',
        ...style
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', minWidth: '240px', flex: '1 1 320px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              padding: '0.24rem 0.65rem',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
              color: '#ffffff'
            }}
          >
            <Sparkles size={12} />
            Limited-Time New Year Offer
          </span>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#059669' }}>
            Valid until Jan 15, 2027
          </span>
        </div>

        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }}>
          Lock in New Year launch pricing ($19 / $59 / $119) before regular rates ($69 / $119 / $219) take effect.
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', marginRight: '0.15rem' }}>
          <Clock size={14} style={{ color: '#4f46e5' }} />
          Ends in
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          {units.map((unit) => (
            <div
              key={unit.label}
              style={{
                minWidth: '52px',
                padding: '0.45rem 0.5rem',
                borderRadius: '12px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                textAlign: 'center',
                boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)'
              }}
            >
              <div
                style={{
                  fontSize: '1.05rem',
                  fontWeight: 800,
                  color: '#4f46e5',
                  fontVariantNumeric: 'tabular-nums',
                  lineHeight: 1.15
                }}
              >
                {unit.value}
              </div>
              <div style={{ fontSize: '0.66rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: '0.1rem' }}>
                {unit.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
