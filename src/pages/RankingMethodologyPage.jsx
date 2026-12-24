import React from 'react';
import { ShieldCheck } from 'lucide-react';
import PolicyPageLayout from '../components/common/PolicyPageLayout';

const sections = [
  {
    id: 'organic-signals',
    title: '1. Organic Ranking Signals',
    paragraphs: [
      'Organic ordering across categories, comparisons, and search results combines four weighted quality and usefulness signals:'
    ],
    bullets: [
      { label: 'Output Quality & Benchmark Fit (35%)', text: 'Practical accuracy, reliability, and capability depth for the tool’s primary use cases.' },
      { label: 'Verified User & Editorial Feedback (25%)', text: 'Normalized ratings and volume of authentic reviews from real practitioners.' },
      { label: 'Product Maintenance & Freshness (20%)', text: 'Active development, model upgrades, changelog cadence, and documentation quality.' },
      { label: 'Value-to-Price Ratio (20%)', text: 'Transparency of pricing, generosity of free/freemium tiers, and predictable scaling cost.' }
    ]
  },
  {
    id: 'anti-bias',
    title: '2. Anti-Bias & Editorial Firewall',
    paragraphs: [
      'Sponsorship payments, featured placements, and fast-track submission fees cannot alter organic ranking scores or comparison outcomes.',
      'Whenever a paid placement appears in the directory, it is clearly marked as Sponsored and kept separate from organic algorithm results.'
    ]
  },
  {
    id: 'listing-completeness',
    title: '3. Listing Completeness & Verification',
    paragraphs: [
      'Listings with verified ownership, accurate pricing tiers, clear limitations, and complete feature summaries rank more reliably than incomplete submissions.',
      'Verification indicates that the tool’s official website, domain, and core details have been checked, not that it received paid endorsement.'
    ]
  },
  {
    id: 're-evaluation',
    title: '4. Periodic Re-Ranking',
    paragraphs: [
      'Rankings are reviewed periodically as new models launch, free plans change, or tools are discontinued. Inactive or broken products are flagged or delisted.'
    ]
  }
];

export default function RankingMethodologyPage() {
  return (
    <PolicyPageLayout
      icon={ShieldCheck}
      kicker="Editorial Trust"
      title="How Rankings Work"
      subtitle="A transparent breakdown of the signals, verification checks, and editorial firewall behind Online AI Tools Directory rankings."
      updatedAt="Last updated: November 2026"
      sections={sections}
    />
  );
}
