import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const routeLabels = {
  categories: 'Categories',
  compare: 'Compare',
  alternatives: 'Alternatives',
  'ai-finder': 'AI Finder',
  blog: 'Blog',
  'free-ai-tools': 'Free AI Tools',
  trending: 'Trending',
  new: 'New Releases',
  launches: 'Launches',
  reviews: 'Reviews',
  search: 'Search',
  submit: 'Submit Tool',
  promote: 'Promote',
  pricing: 'Founder Pricing',
  founders: 'Founders',
  founder: 'Founder',
  dashboard: 'Dashboard',
  'ranking-methodology': 'Ranking Methodology',
  'review-methodology': 'Review Methodology',
  'sponsored-policy': 'Sponsored Policy',
  about: 'About',
  contact: 'Contact',
  terms: 'Terms of Service',
  privacy: 'Privacy Policy',
  'refund-policy': 'Refund Policy',
  cookies: 'Cookie Policy',
  'community-guidelines': 'Community Guidelines',
  industries: 'Industries',
  'stack-builder': 'Stack Builder',
  claim: 'Claim Listing',
  verified: 'Verified Badge',
  advertise: 'Advertise',
  login: 'Login',
  signup: 'Sign Up',
  'forgot-password': 'Reset Password',
  'reset-password': 'Set New Password',
  success: 'Success'
};

import { isAdminHost } from '../../utils/adminHost';

export function hasCustomBreadcrumb(pathname) {
  if (pathname === '/' || isAdminHost()) return true;
  if (
    pathname.startsWith('/tool/') ||
    pathname.startsWith('/blog/') ||
    pathname.startsWith('/categories/') ||
    pathname.startsWith('/category/') ||
    pathname.startsWith('/industries/') ||
    pathname.startsWith('/compare/') ||
    pathname.startsWith('/alternatives') ||
    pathname.startsWith('/ai-tool-alternatives') ||
    pathname.endsWith('-alternatives')
  ) {
    return true;
  }
  return false;
}

function formatSegment(segment) {
  if (routeLabels[segment]) return routeLabels[segment];
  return segment
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function PageBreadcrumb({ pathname }) {
  if (hasCustomBreadcrumb(pathname)) return null;

  const segments = pathname.split('/').filter(Boolean);
  if (!segments.length) return null;

  return (
    <div className="container global-breadcrumb-wrap">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        {segments.map((segment, index) => {
          const to = `/${segments.slice(0, index + 1).join('/')}`;
          const isLast = index === segments.length - 1;
          return (
            <React.Fragment key={to}>
              <ChevronRight size={14} className="breadcrumb-separator" />
              {isLast ? (
                <span className="breadcrumb-current">{formatSegment(segment)}</span>
              ) : (
                <Link to={to}>{formatSegment(segment)}</Link>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
}
