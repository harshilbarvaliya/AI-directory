import React, { lazy, Suspense } from 'react';
import { Navigate, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { isAdminHost } from './utils/adminHost';

// Every page is split into its own production chunk so the first visit only
// downloads the route the visitor actually opens.
const HomePage = lazy(() => import('./pages/HomePage'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'));
const CategoryDetailPage = lazy(() => import('./pages/CategoryDetailPage'));
const ToolDetailPage = lazy(() => import('./pages/ToolDetailPage'));
const CompareHubPage = lazy(() => import('./pages/CompareHubPage'));
const ToolVsToolPage = lazy(() => import('./pages/ToolVsToolPage'));
const ToolAlternativesPage = lazy(() => import('./pages/ToolAlternativesPage'));
const AiFinderPage = lazy(() => import('./pages/AiFinderPage'));
const LaunchesPage = lazy(() => import('./pages/LaunchesPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogArticlePage = lazy(() => import('./pages/BlogArticlePage'));
const FreeToolsPage = lazy(() => import('./pages/FreeToolsPage'));
const TrendingPage = lazy(() => import('./pages/TrendingPage'));
const NewToolsPage = lazy(() => import('./pages/NewToolsPage'));
const SearchResultsPage = lazy(() => import('./pages/SearchResultsPage'));
const SubmitPage = lazy(() => import('./pages/SubmitPage'));
const SubmitFormPage = lazy(() => import('./pages/SubmitFormPage'));
const SubmitSuccessPage = lazy(() => import('./pages/SubmitSuccessPage'));
const PromotePage = lazy(() => import('./pages/PromotePage'));
const FounderPricingPage = lazy(() => import('./pages/FounderPricingPage'));
const RankingMethodologyPage = lazy(() => import('./pages/RankingMethodologyPage'));
const ReviewMethodologyPage = lazy(() => import('./pages/ReviewMethodologyPage'));
const SponsoredPolicyPage = lazy(() => import('./pages/SponsoredPolicyPage'));
const SignUpPage = lazy(() => import('./pages/SignUpPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const RefundPolicyPage = lazy(() => import('./pages/RefundPolicyPage'));
const CookiesPage = lazy(() => import('./pages/CookiesPage'));
const CommunityGuidelinesPage = lazy(() => import('./pages/CommunityGuidelinesPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const IndustriesPage = lazy(() => import('./pages/IndustriesPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
import NotFoundPage from './pages/NotFoundPage';
const GenericInfoPage = lazy(() => import('./pages/GenericInfoPage'));
const PasswordPage = lazy(() => import('./pages/PasswordPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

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
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<AdminPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<AdminPage />} />
          </Routes>
        </Suspense>
      </Layout>
    );
  }

  return (
    <Layout>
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
    </Layout>
  );
}
