import React from 'react';
import { Tag } from 'lucide-react';
import PolicyPageLayout from '../components/common/PolicyPageLayout';

const sections = [
  {
    id: 'labeling',
    title: '1. Clear Labeling & Visual Separation',
    paragraphs: [
      'Every promotional slot, featured listing, and sponsored placement on Online AI Tools Directory is clearly labeled with a "Sponsored" or "Featured" badge. We never disguise paid advertising as organic editorial recommendations.',
      'Promotional cards are visually separated from organic search results, category rankings, and comparison tables so visitors can always distinguish paid visibility from editorial merit.'
    ]
  },
  {
    id: 'editorial-firewall',
    title: '2. Strict Editorial Independence',
    paragraphs: [
      'Purchasing a sponsorship, featured placement, or fast-track listing review never buys a positive review, higher star rating, or boosted organic ranking.',
      'Our reviewers evaluate sponsored and non-sponsored products using the exact same testing protocols, pricing verification checks, and limitation disclosures.'
    ]
  },
  {
    id: 'affiliate-disclosure',
    title: '3. Affiliate Links & Referral Commissions',
    paragraphs: [
      'Some outbound links to AI software providers may include affiliate referral parameters. If you subscribe or purchase a paid plan through one of those links, Online AI Tools Directory may earn a commission at no extra cost to you.',
      'Affiliate availability never determines whether a tool is listed, recommended, or prioritized in comparisons.'
    ]
  },
  {
    id: 'eligibility',
    title: '4. Sponsorship Standards & Quality Screening',
    paragraphs: [
      'We only accept sponsorships from active, legitimate software products that meet our baseline safety, transparency, and usability criteria.'
    ],
    bullets: [
      { label: 'No deceptive claims', text: 'Sponsors may not make unverified performance guarantees or misleading pricing claims.' },
      { label: 'Active product required', text: 'Sponsored listings must point to live, working software with clear pricing and terms.' },
      { label: 'Right to decline', text: 'We reserve the right to reject or remove any sponsorship that conflicts with user trust.' }
    ]
  }
];

export default function SponsoredPolicyPage() {
  return (
    <PolicyPageLayout
      icon={Tag}
      kicker="Full Disclosure"
      title="Sponsored Content Policy"
      subtitle="Clear rules on paid placements, affiliate commissions, and editorial independence across Online AI Tools Directory."
      updatedAt="Last updated: November 2026"
      sections={sections}
    />
  );
}
