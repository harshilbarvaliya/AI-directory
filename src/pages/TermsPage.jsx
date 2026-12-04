import React from 'react';
import { FileText } from 'lucide-react';
import PolicyPageLayout from '../components/common/PolicyPageLayout';

const sections = [
  {
    id: 'acceptance',
    title: '1. Acceptance of Terms',
    paragraphs: [
      'By accessing or using Online AI Tools Directory, you agree to be bound by these Terms of Service and all applicable laws. If you do not agree with any part of these terms, please discontinue use of the site.'
    ]
  },
  {
    id: 'directory-information',
    title: '2. Informational Purpose & Third-Party Links',
    paragraphs: [
      'Online AI Tools Directory provides software overviews, comparisons, and links to third-party AI tools for informational purposes. Pricing, free-plan limits, and features are set by each software provider and may change at any time.',
      'Always confirm final subscription terms, commercial usage rights, and privacy policies directly on the provider’s official website.'
    ]
  },
  {
    id: 'founder-submissions',
    title: '3. Tool Submissions & Founder Responsibilities',
    paragraphs: [
      'Founders and contributors submitting software must provide accurate, truthful product descriptions and working URLs.'
    ],
    bullets: [
      { label: 'No spam or clones', text: 'Duplicate submissions, affiliate-cloaked redirects, and deceptive landing pages are rejected.' },
      { label: 'Ownership accuracy', text: 'You may only claim or manage a listing if you are authorized to represent that product.' },
      { label: 'Moderation rights', text: 'We reserve the right to edit, pause, or delist any listing that violates quality or safety standards.' }
    ]
  },
  {
    id: 'paid-services',
    title: '4. Paid Listings & Refund Eligibility',
    paragraphs: [
      'Optional fast-track reviews and promotional packages are governed by our Refund Policy and Sponsored Content Policy. Paid services never guarantee favorable editorial commentary.'
    ]
  }
];

export default function TermsPage() {
  return (
    <PolicyPageLayout
      icon={FileText}
      kicker="Legal"
      title="Terms of Service"
      subtitle="The rules and responsibilities governing your use of Online AI Tools Directory, tool submissions, and listed resources."
      updatedAt="Last updated: November 2026"
      sections={sections}
    />
  );
}
