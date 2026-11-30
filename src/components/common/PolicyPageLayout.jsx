import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, HelpCircle } from 'lucide-react';

const trustLinks = [
  { to: '/sponsored-policy', label: 'Sponsored Policy' },
  { to: '/review-methodology', label: 'Review Methodology' },
  { to: '/ranking-methodology', label: 'Ranking Methodology' },
  { to: '/terms', label: 'Terms of Service' },
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/cookies', label: 'Cookie Policy' },
  { to: '/refund-policy', label: 'Refund Policy' },
  { to: '/community-guidelines', label: 'Community Guidelines' }
];

export default function PolicyPageLayout({
  icon: Icon,
  kicker,
  title,
  subtitle,
  updatedAt,
  sections = []
}) {
  const { pathname } = useLocation();

  return (
    <div className="page-wrapper container">
      <div className="page-hero">
        <div className="policy-kicker">
          {Icon && <Icon size={14} />}
          <span>{kicker}</span>
        </div>
        <h1 className="page-hero-title">{title}</h1>
        <p className="page-hero-desc">{subtitle}</p>
        {updatedAt && <span className="policy-updated-pill">{updatedAt}</span>}
      </div>

      <div className="policy-layout">
        <aside className="policy-sidebar" aria-label="Document navigation">
          {sections.length > 0 && (
            <div className="policy-nav-card">
              <strong>On this page</strong>
              <ul>
                {sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>{section.title}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="policy-nav-card">
            <strong>Trust &amp; Legal</strong>
            <ul>
              {trustLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className={pathname === item.to ? 'is-active' : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="policy-help-card">
            <HelpCircle size={18} />
            <strong>Have a question?</strong>
            <p>Contact our editorial or support team for clarifications.</p>
            <Link to="/contact">
              Contact support <ArrowRight size={14} />
            </Link>
          </div>
        </aside>

        <div className="policy-sections">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="policy-section-card"
            >
              <h2>{section.title}</h2>
              {section.paragraphs?.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="policy-bullet-list">
                  {section.bullets.map((item, idx) => (
                    <li key={idx}>
                      {item.label ? (
                        <>
                          <strong>{item.label}:</strong> {item.text}
                        </>
                      ) : (
                        item
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
