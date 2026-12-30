import React from 'react';
import { Lock } from 'lucide-react';
import PolicyPageLayout from '../components/common/PolicyPageLayout';

const sections = [
  {
    id: 'data-collected',
    title: '1. Information We Collect',
    paragraphs: [
      'We collect only the information needed to operate Online AI Tools Directory, respond to inquiries, and manage tool submissions.'
    ],
    bullets: [
      { label: 'Account & submission details', text: 'Name, email address, product details, and URLs submitted through signup, contact, or listing forms.' },
      { label: 'Usage & preference data', text: 'Browser theme preference (light/dark mode) and basic aggregated page performance signals.' }
    ]
  },
  {
    id: 'how-we-use',
    title: '2. How We Use Your Information',
    paragraphs: [
      'Your information is used strictly to deliver directory features, review founder submissions, reply to support messages, and keep the platform reliable and secure.'
    ],
    bullets: [
      { label: 'No selling of personal data', text: 'We do not sell or rent your personal contact information to third-party data brokers.' },
      { label: 'Service communications', text: 'We may send transactional notifications regarding listing approvals, updates, or support replies.' }
    ]
  },
  {
    id: 'cookies-analytics',
    title: '3. Cookies & Local Storage',
    paragraphs: [
      'We use essential cookies and browser local storage to remember your theme preference, session state, and navigation experience. For full details, review our Cookie Policy.'
    ]
  },
  {
    id: 'your-rights',
    title: '4. Data Access & Deletion Requests',
    paragraphs: [
      'You may request access to, correction of, or deletion of any personal information or founder listing data you have submitted by emailing onlineaitoolsdirectory@gmail.com or reaching out through our Contact page.'
    ]
  }
];

export default function PrivacyPage() {
  return (
    <PolicyPageLayout
      icon={Lock}
      kicker="Privacy & Security"
      title="Privacy Policy"
      subtitle="How Online AI Tools Directory collects, uses, and protects your account, submission, and browsing data."
      updatedAt="Last updated: November 2026"
      sections={sections}
    />
  );
}
