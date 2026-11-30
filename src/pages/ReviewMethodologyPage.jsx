import React from 'react';
import { Award } from 'lucide-react';
import PolicyPageLayout from '../components/common/PolicyPageLayout';

const sections = [
  {
    id: 'testing-protocol',
    title: '1. Hands-On Testing Protocols',
    paragraphs: [
      'Every product that receives an editorial review goes through structured hands-on evaluation across real workflows rather than relying solely on vendor marketing pages.'
    ],
    bullets: [
      { label: 'Real-world prompts & tasks', text: 'Testing coding, writing, research, image, audio, or automation outputs with representative prompts and edge cases.' },
      { label: 'UI & workflow friction', text: 'Evaluating onboarding speed, latency, export options, integrations, and day-to-day reliability.' },
      { label: 'Data & privacy defaults', text: 'Inspecting whether user inputs are used for model training by default and checking team/enterprise controls.' }
    ]
  },
  {
    id: 'pricing-verification',
    title: '2. Pricing & Free-Tier Verification',
    paragraphs: [
      'We verify free plan limits, credit caps, seat pricing, and trial conditions directly on each provider’s official pricing page.',
      'When a tool labels itself as "Freemium" or "Free", we note practical usage ceilings (such as daily message limits, watermarks, or export restrictions) so users are not surprised after signing up.'
    ]
  },
  {
    id: 'strengths-limitations',
    title: '3. Balanced Pros, Limitations & Fit',
    paragraphs: [
      'No AI tool fits every team. Every editorial breakdown highlights both who a product is best for and where it falls short compared to alternatives.',
      'We avoid hype-driven scores and focus on practical trade-offs such as cost predictability, offline/local support, customization, and vendor lock-in.'
    ]
  },
  {
    id: 'updates',
    title: '4. Continuous Updates & Corrections',
    paragraphs: [
      'AI software ships rapidly. We revisit listings when major model updates, pricing changes, or feature shifts occur, and users or founders can report outdated details anytime via our Contact page.'
    ]
  }
];

export default function ReviewMethodologyPage() {
  return (
    <PolicyPageLayout
      icon={Award}
      kicker="Editorial Standards"
      title="Review Methodology"
      subtitle="How our editorial team tests, verifies pricing, and documents practical strengths and limitations for AI software."
      updatedAt="Last updated: November 2026"
      sections={sections}
    />
  );
}
