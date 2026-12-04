import React from 'react';
import { Cookie } from 'lucide-react';
import PolicyPageLayout from '../components/common/PolicyPageLayout';

const sections = [
  {
    id: 'what-are-cookies',
    title: '1. What Cookies & Storage We Use',
    paragraphs: [
      'Online AI Tools Directory uses minimal browser storage and cookies to keep the site fast, functional, and tailored to your display preferences.'
    ]
  },
  {
    id: 'categories',
    title: '2. Cookie Categories',
    bullets: [
      { label: 'Essential & session storage', text: 'Keeps you signed in and preserves form state during tool submissions or searches.' },
      { label: 'Preference storage', text: 'Remembers your light or dark theme selection across visits.' },
      { label: 'Lightweight analytics', text: 'Helps us understand which categories, comparisons, and guides are most useful so we can improve navigation.' }
    ]
  },
  {
    id: 'managing-cookies',
    title: '3. Managing Cookie Permissions',
    paragraphs: [
      'You can clear or block cookies and site storage anytime through your browser settings. Disabling essential storage may reset your theme preference or sign-in state.'
    ]
  },
  {
    id: 'third-party-links',
    title: '4. Third-Party Product Websites',
    paragraphs: [
      'When you click an external "Visit" link to an AI tool provider, that external website sets its own cookies according to its own privacy and cookie policies.'
    ]
  }
];

export default function CookiesPage() {
  return (
    <PolicyPageLayout
      icon={Cookie}
      kicker="Compliance & Privacy"
      title="Cookie Policy"
      subtitle="How Online AI Tools Directory uses essential storage, preferences, and lightweight analytics cookies."
      updatedAt="Last updated: November 2026"
      sections={sections}
    />
  );
}
