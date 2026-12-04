import React from 'react';
import { Users } from 'lucide-react';
import PolicyPageLayout from '../components/common/PolicyPageLayout';

const sections = [
  {
    id: 'authentic-reviews',
    title: '1. Authentic, First-Hand Reviews',
    paragraphs: [
      'We welcome honest, practical feedback from people who have genuinely tested or used an AI product in their workflow. Specific details about pricing, output quality, and edge-case limitations help the entire community.'
    ]
  },
  {
    id: 'prohibited-behavior',
    title: '2. Prohibited Conduct & Review Manipulation',
    paragraphs: [
      'To protect directory integrity, the following actions are strictly prohibited and result in removal or account suspension:'
    ],
    bullets: [
      { label: 'Fake or incentivized reviews', text: 'Posting fabricated ratings, paid testimonials, or coordinated review-brigading campaigns.' },
      { label: 'Undisclosed self-promotion', text: 'Founders or team members posing as independent users to boost their own tool or attack competitors.' },
      { label: 'Spam & abusive content', text: 'Promotional link-dropping, automated bot submissions, harassment, or defamatory remarks.' }
    ]
  },
  {
    id: 'founder-etiquette',
    title: '3. Guidelines for Founders & Vendors',
    paragraphs: [
      'Founders are encouraged to keep their product descriptions, pricing models, and screenshots accurate and up to date. If you see inaccurate information on a listing, submit a correction request via our Contact page rather than creating duplicate listings.'
    ]
  },
  {
    id: 'reporting',
    title: '4. Reporting Violations',
    paragraphs: [
      'If you spot a suspicious review, broken tool, or policy violation, please report it to our moderation team through the Contact page so we can investigate promptly.'
    ]
  }
];

export default function CommunityGuidelinesPage() {
  return (
    <PolicyPageLayout
      icon={Users}
      kicker="Authentic Feedback"
      title="Community & Review Guidelines"
      subtitle="Standards for submitting honest reviews, founder updates, and constructive feedback on Online AI Tools Directory."
      updatedAt="Last updated: November 2026"
      sections={sections}
    />
  );
}
