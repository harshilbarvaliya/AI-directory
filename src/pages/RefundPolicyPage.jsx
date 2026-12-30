import React from 'react';
import { RotateCcw } from 'lucide-react';
import PolicyPageLayout from '../components/common/PolicyPageLayout';

const sections = [
  {
    id: 'fast-track',
    title: '1. Fast-Track Submission Guarantee',
    paragraphs: [
      'If you purchase a Fast-Track editorial review and our team fails to complete your review within the promised 48-hour SLA window, you are eligible for a 100% full refund upon request.'
    ]
  },
  {
    id: 'rejections',
    title: '2. Quality Audit Rejections',
    paragraphs: [
      'All submitted tools must meet our baseline security, functionality, and transparency standards. If a paid submission is declined prior to publishing because it does not meet directory criteria, any paid listing fee is refunded in full.'
    ]
  },
  {
    id: 'sponsorships',
    title: '3. Featured & Sponsored Placements',
    paragraphs: [
      'Once a featured placement or sponsorship period has started and impressions have been delivered, fees for that active cycle are non-refundable unless there was a verified technical outage on our platform.'
    ]
  },
  {
    id: 'request-refund',
    title: '4. How to Request a Refund',
    paragraphs: [
      'To request a refund, contact our support team at onlineaitoolsdirectory@gmail.com or via the Contact page with your order reference, tool name, and submission email. Approved refunds are returned to the original payment method within 3 to 5 business days.'
    ]
  }
];

export default function RefundPolicyPage() {
  return (
    <PolicyPageLayout
      icon={RotateCcw}
      kicker="Billing & Guarantees"
      title="Refund Policy"
      subtitle="Clear refund rules for fast-track submissions, audit rejections, and featured sponsorships."
      updatedAt="Last updated: November 2026"
      sections={sections}
    />
  );
}
