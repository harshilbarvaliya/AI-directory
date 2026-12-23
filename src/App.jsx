import React, { Component, lazy, Suspense } from 'react';
import { Navigate, Routes, Route, Link } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { isAdminHost } from './utils/adminHost';

// Retry dynamic chunk imports once (e.g. after a new Vercel deployment invalidates
// old hashed asset URLs in an already-open tab) before surfacing an error.
function lazyWithRetry(importer) {
  return lazy(async () => {
    const key = `chunk-retry:${window.location.pathname}`;
    try {
      const mod = await importer();
      sessionStorage.removeItem(key);
      return mod;
    } catch (error) {
      const alreadyRetried = sessionStorage.getItem(key) === '1';
      if (!alreadyRetried) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
        return new Promise(() => {});
      }
      sessionStorage.removeItem(key);
      throw error;
    }
  });
}

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="page-wrapper container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>Page could not load</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            A new version of the site may have been deployed. Reload to get the latest page.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
              Reload Page
            </button>
            <Link to="/" className="btn btn-secondary" onClick={() => this.setState({ hasError: false })}>
              Back to Home
            </Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Every page is split into its own production chunk so the first visit only
// downloads the route the visitor actually opens.
const HomePage = lazyWithRetry(() => import('./pages/HomePage'));
const CategoriesPage = lazyWithRetry(() => import('./pages/CategoriesPage'));
const CategoryDetailPage = lazyWithRetry(() => import('./pages/CategoryDetailPage'));
const ToolDetailPage = lazyWithRetry(() => import('./pages/ToolDetailPage'));
const CompareHubPage = lazyWithRetry(() => import('./pages/CompareHubPage'));
const ToolVsToolPage = lazyWithRetry(() => import('./pages/ToolVsToolPage'));
const ToolAlternativesPage = lazyWithRetry(() => import('./pages/ToolAlternativesPage'));
const AiFinderPage = lazyWithRetry(() => import('./pages/AiFinderPage'));
const LaunchesPage = lazyWithRetry(() => import('./pages/LaunchesPage'));
const BlogPage = lazyWithRetry(() => import('./pages/BlogPage'));
const BlogArticlePage = lazyWithRetry(() => import('./pages/BlogArticlePage'));
const FreeToolsPage = lazyWithRetry(() => import('./pages/FreeToolsPage'));
const TrendingPage = lazyWithRetry(() => import('./pages/TrendingPage'));
const NewToolsPage = lazyWithRetry(() => import('./pages/NewToolsPage'));
const SearchResultsPage = lazyWithRetry(() => import('./pages/SearchResultsPage'));
const SubmitPage = lazyWithRetry(() => import('./pages/SubmitPage'));
const SubmitFormPage = lazyWithRetry(() => import('./pages/SubmitFormPage'));
const SubmitSuccessPage = lazyWithRetry(() => import('./pages/SubmitSuccessPage'));
const MyToolsPage = lazyWithRetry(() => import('./pages/MyToolsPage'));
const PromotePage = lazyWithRetry(() => import('./pages/PromotePage'));
const FounderPricingPage = lazyWithRetry(() => import('./pages/FounderPricingPage'));
const RankingMethodologyPage = lazyWithRetry(() => import('./pages/RankingMethodologyPage'));
const ReviewMethodologyPage = lazyWithRetry(() => import('./pages/ReviewMethodologyPage'));
const SponsoredPolicyPage = lazyWithRetry(() => import('./pages/SponsoredPolicyPage'));
const SignUpPage = lazyWithRetry(() => import('./pages/SignUpPage'));
const LoginPage = lazyWithRetry(() => import('./pages/LoginPage'));
const TermsPage = lazyWithRetry(() => import('./pages/TermsPage'));
const PrivacyPage = lazyWithRetry(() => import('./pages/PrivacyPage'));
const RefundPolicyPage = lazyWithRetry(() => import('./pages/RefundPolicyPage'));
const CookiesPage = lazyWithRetry(() => import('./pages/CookiesPage'));
const CommunityGuidelinesPage = lazyWithRetry(() => import('./pages/CommunityGuidelinesPage'));
const AboutPage = lazyWithRetry(() => import('./pages/AboutPage'));
const IndustriesPage = lazyWithRetry(() => import('./pages/IndustriesPage'));
const ContactPage = lazyWithRetry(() => import('./pages/ContactPage'));
import NotFoundPage from './pages/NotFoundPage';
const GenericInfoPage = lazyWithRetry(() => import('./pages/GenericInfoPage'));
const PasswordPage = lazyWithRetry(() => import('./pages/PasswordPage'));
const AdminPage = lazyWithRetry(() => import('./pages/AdminPage'));

function RouteLoader() {
  return (
    <div className="route-loader" role="status" aria-live="polite">
      <span className="route-loader-spinner" aria-hidden="true" />
      <span>Loading page…</span>
    </div>
  );
}

export default function App() {
  if (isAdminHost()) {
    return (
      <Layout>
        <RouteErrorBoundary>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<AdminPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<AdminPage />} />
            </Routes>
          </Suspense>
        </RouteErrorBoundary>
      </Layout>
    );
  }

  return (
    <Layout>
      <RouteErrorBoundary>
      <Suspense fallback={<RouteLoader />}>
      <Routes>
        {/* Core & Discovery */}
        <Route path="/" element={<HomePage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/categories/:slug" element={<CategoryDetailPage />} />
        <Route path="/category/:slug" element={<CategoryDetailPage />} />
        <Route path="/tool/:slug" element={<ToolDetailPage />} />
        <Route path="/free-ai-tools" element={<FreeToolsPage plan="free" />} />
        <Route path="/freemium-ai-tools" element={<FreeToolsPage plan="freemium" />} />
        <Route path="/paid-ai-tools" element={<FreeToolsPage plan="paid" />} />
        <Route path="/free-trial-ai-tools" element={<FreeToolsPage plan="trial" />} />
        <Route path="/trending-ai-tools" element={<TrendingPage />} />
        <Route path="/new-ai-tools" element={<NewToolsPage />} />
        <Route path="/trending" element={<Navigate to="/trending-ai-tools" replace />} />
        <Route path="/new" element={<Navigate to="/new-ai-tools" replace />} />
        <Route path="/industries" element={<IndustriesPage />} />
        <Route path="/industries/:slug" element={<IndustriesPage />} />
        <Route path="/stack-builder" element={<GenericInfoPage title="AI Stack Builder" tag="Architecture prepared" subtitle="Multi-tool workflow recommendations are intentionally deferred until after the core directory launch." content={<p>The planned experience will combine role, task and budget inputs. No recommendation engine or fabricated result is presented yet.</p>} ctaText="Use AI Finder preview" ctaLink="/ai-finder" />} />
        <Route path="/search" element={<SearchResultsPage />} />

        {/* Comparisons & Alternatives */}
        <Route path="/compare-ai-tools" element={<CompareHubPage />} />
        <Route path="/compare" element={<Navigate to="/compare-ai-tools" replace />} />
        <Route path="/compare/:compareSlug" element={<ToolVsToolPage />} />
        <Route path="/ai-tool-alternatives" element={<ToolAlternativesPage />} />
        <Route path="/alternatives" element={<Navigate to="/ai-tool-alternatives" replace />} />
        <Route path="/alternatives/:slug" element={<ToolAlternativesPage />} />
        <Route path="/:slug-alternatives" element={<ToolAlternativesPage />} />

        {/* AI Finder */}
        <Route path="/ai-finder" element={<AiFinderPage />} />

        {/* Growth, Launches & Reviews */}
        <Route path="/ai-launches" element={<LaunchesPage />} />
        <Route path="/launches" element={<Navigate to="/ai-launches" replace />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogArticlePage />} />

        {/* Founder Portal */}
        <Route path="/submit" element={<SubmitPage />} />
        <Route path="/submit/new" element={<SubmitFormPage />} />
        <Route path="/submit/success" element={<SubmitSuccessPage />} />
        <Route path="/my-tools" element={<MyToolsPage />} />
        <Route path="/promote" element={<PromotePage />} />
        <Route path="/pricing" element={<FounderPricingPage />} />

        {/* Secondary Founder Pages */}
        <Route
          path="/claim"
          element={
            <GenericInfoPage
              title="Claim Your AI Tool Listing"
              tag="Ownership Verification"
              subtitle="Are you the founder or official team member of an indexed tool? Verify your ownership to manage details and access real-time analytics."
              content={
                <p>
                  To claim an existing listing, locate your tool in the directory, click the 'Claim Listing' button on the profile, or email our founder verification team at verification@aidirectory.example from your official domain address.
                </p>
              }
              ctaText="Browse Directory to Claim"
              ctaLink="/categories"
            />
          }
        />
        <Route
          path="/verified"
          element={
            <GenericInfoPage
              title="Get Verified Partner Badge"
              tag="Trust & Authenticity • $10 One-Time"
              subtitle="The Verified Badge ($10 one-time fee) is granted only after our team verifies your documentation, domain ownership, and product details."
              content={
                <div>
                  <p style={{ marginBottom: '1rem' }}>
                    For a one-time fee of <strong>$10</strong>, our editorial team thoroughly verifies your official documentation, domain ownership, live product functionality, pricing accuracy, and privacy terms before granting the Verified Tool badge.
                  </p>
                  <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <li><strong>Price:</strong> $10 one-time verification fee</li>
                    <li><strong>What we verify:</strong> Official documentation, domain ownership, active uptime, pricing, and privacy policy</li>
                    <li><strong>Includes:</strong> Official blue Verified Badge next to your tool name across category pages, comparisons, and tool profiles</li>
                  </ul>
                </div>
              }
              ctaText="Get Verified Badge ($10)"
              ctaLink="/submit"
            />
          }
        />
        <Route
          path="/advertise"
          element={
            <GenericInfoPage
              title="Advertise & Sponsorship Opportunities"
              tag="Audience Distribution"
              subtitle="Reach targeted software engineers, AI builders, product managers, and enterprise technology buyers."
              content={
                <p>
                  We offer dedicated weekly newsletter takeovers, category header sponsorships, and homepage featured placements. All sponsorships follow our clear labeling rules.
                </p>
              }
              ctaText="View Promotion Packages"
              ctaLink="/promote"
            />
          }
        />

        {/* Trust & Methodology */}
        <Route path="/ranking-methodology" element={<RankingMethodologyPage />} />
        <Route path="/review-methodology" element={<ReviewMethodologyPage />} />
        <Route path="/sponsored-policy" element={<SponsoredPolicyPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Account Authentication */}
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<PasswordPage />} />
        <Route path="/reset-password" element={<PasswordPage />} />

        {/* Legal */}
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/refund-policy" element={<RefundPolicyPage />} />
        <Route path="/cookies" element={<CookiesPage />} />
        <Route path="/community-guidelines" element={<CommunityGuidelinesPage />} />

        {/* 404 Recovery */}
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </Suspense>
      </RouteErrorBoundary>
    </Layout>
  );
}
