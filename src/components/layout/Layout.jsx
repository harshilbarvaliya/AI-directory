import React from 'react';
import Header from './Header';
import Footer from './Footer';
import Seo from '../common/Seo';
import StructuredData from '../common/StructuredData';
import PageSupportSection from '../common/PageSupportSection';
import PageBreadcrumb, { hasCustomBreadcrumb } from '../common/PageBreadcrumb';
import { useLocation } from 'react-router-dom';
import { getFooterCta } from '../../data/footerCta';
import { isAdminHost } from '../../utils/adminHost';
import { getLocalSession } from '../../utils/api';
import { setUserIdentity, trackEvent } from '../../utils/analytics';

export default function Layout({ children }) {
  const { pathname, hash } = useLocation();
  const isAdmin = isAdminHost();
  const showGlobalBreadcrumb = !hasCustomBreadcrumb(pathname);
  const footerCta = getFooterCta(pathname);
  const pointerFrame = React.useRef(null);
  const pointerFieldRef = React.useRef(null);
  const [effectMode, setEffectMode] = React.useState(() => ({
    compact: window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches,
    pointer: window.matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)').matches
  }));
  const bandCount = effectMode.compact ? 2 : 4;
  const bubblesPerBand = effectMode.compact ? 3 : 6;

  React.useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  React.useEffect(() => {
    if (isAdmin) return;
    const session = getLocalSession();
    if (session?.id) {
      setUserIdentity(session);
      trackEvent('logged_in_page_view', {
        page_path: pathname,
        user_id: String(session.id),
        user_role: session.role || 'user'
      });
    }
  }, [pathname, isAdmin]);

  React.useEffect(() => {
    const compactQuery = window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
    const updateMode = () => {
      setEffectMode({ compact: compactQuery.matches, pointer: pointerQuery.matches });
    };
    compactQuery.addEventListener('change', updateMode);
    pointerQuery.addEventListener('change', updateMode);

    return () => {
      compactQuery.removeEventListener('change', updateMode);
      pointerQuery.removeEventListener('change', updateMode);
      if (pointerFrame.current) window.cancelAnimationFrame(pointerFrame.current);
    };
  }, []);

  // Global viewport-level mouse animation across all public pages (A to Z)
  React.useEffect(() => {
    if (isAdmin || !effectMode.pointer || typeof window === 'undefined') return undefined;

    const handleGlobalPointerMove = (event) => {
      if (event.pointerType === 'touch') return;
      const field = pointerFieldRef.current;
      if (!field) return;
      const clientX = event.clientX;
      const clientY = event.clientY;
      if (pointerFrame.current) window.cancelAnimationFrame(pointerFrame.current);
      pointerFrame.current = window.requestAnimationFrame(() => {
        field.style.setProperty('--page-mouse-x', `${clientX}px`);
        field.style.setProperty('--page-mouse-y', `${clientY}px`);
        field.classList.add('is-active');
        pointerFrame.current = null;
      });
    };

    const handleGlobalPointerLeave = () => {
      if (pointerFrame.current) {
        window.cancelAnimationFrame(pointerFrame.current);
        pointerFrame.current = null;
      }
      pointerFieldRef.current?.classList.remove('is-active');
    };

    window.addEventListener('pointermove', handleGlobalPointerMove, { passive: true });
    document.addEventListener('mouseleave', handleGlobalPointerLeave);

    return () => {
      window.removeEventListener('pointermove', handleGlobalPointerMove);
      document.removeEventListener('mouseleave', handleGlobalPointerLeave);
      if (pointerFrame.current) {
        window.cancelAnimationFrame(pointerFrame.current);
        pointerFrame.current = null;
      }
    };
  }, [isAdmin, effectMode.pointer]);

  React.useEffect(() => {
    const fields = document.querySelectorAll('.site-page-bubble-field');
    if (!fields.length || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('effects-in-view', entry.isIntersecting);
      });
    }, { rootMargin: '300px 0px' });

    fields.forEach((field) => observer.observe(field));
    return () => observer.disconnect();
  }, [pathname, bandCount]);

  // Consistent scroll-reveal animations across all public pages (lazy routes + async Neon cards)
  React.useEffect(() => {
    if (isAdmin || pathname === '/' || typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const root = document.querySelector('.public-site-main');
    if (!root || !('IntersectionObserver' in window)) return undefined;

    const selector = [
      '.page-hero',
      '.page-feature-hero',
      '.blog-hero',
      '.blog-minimal-header',
      '.categories-minimal-head',
      '.categories-minimal-group',
      '.tool-profile-hero',
      '.tool-profile-section',
      '.tool-profile-card',
      '.tool-profile-sidebar-card',
      '.tool-profile-media-card',
      '.tool-profile-related',
      '.directory-filter-panel',
      '.content-section',
      '.simple-panel',
      '.tool-card-minimal',
      '.blog-card',
      '.blog-related-card',
      '.blog-section-card',
      '.categories-minimal-card',
      '.compare-hub-card',
      '.compare-matrix-wrap',
      '.compare-picker-card',
      '.compare-verdict-card',
      '.alt-hub-card',
      '.alt-target-card',
      '.industry-card',
      '.pricing-plan-card',
      '.founder-plan-card',
      '.submit-form-card',
      '.auth-card',
      '.policy-section',
      '.legal-card',
      '.glass-card',
      '.pricing-card',
      '.blog-author-card',
      '.page-support-section'
    ].join(', ');

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: '120px 0px 120px 0px' }
    );

    const registerNodes = () => {
      const nodes = root.querySelectorAll(selector);
      nodes.forEach((el) => {
        if (el.classList.contains('is-revealed')) return;
        el.classList.add('site-reveal');
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 80) {
          requestAnimationFrame(() => el.classList.add('is-revealed'));
          io.unobserve(el);
        } else {
          io.observe(el);
        }
      });
    };

    registerNodes();
    const fallbackTimer = window.setTimeout(() => {
      const nodes = root.querySelectorAll('.site-reveal:not(.is-revealed)');
      nodes.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 160) {
          el.classList.add('is-revealed');
          io.unobserve(el);
        }
      });
    }, 650);
    const mo = new MutationObserver(() => registerNodes());
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(fallbackTimer);
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname, isAdmin]);

  const handlePointerMove = () => {};
  const handlePointerLeave = () => {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Seo />
      {!isAdmin && <StructuredData />}
      {!isAdmin && effectMode.pointer && (
        <div ref={pointerFieldRef} className="site-page-pointer-field" aria-hidden="true">
          <span className="site-page-pointer-glow" />
          {Array.from({ length: 5 }, (_, index) => (
            <span className={`site-page-pointer-clone site-page-pointer-clone-${index + 1}`} key={index} />
          ))}
        </div>
      )}
      {!isAdmin && <Header />}
      <main
        className={`site-main-canvas${isAdmin ? '' : ' site-global-effects-zone public-site-main'}${showGlobalBreadcrumb ? ' has-global-breadcrumb' : ''}`}
        data-route={pathname}
        style={{ flex: 1, width: '100%' }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {!isAdmin && (
          <div className="site-page-effects" aria-hidden="true">
            {Array.from({ length: bandCount }, (_, bandIndex) => (
              <div
                className={`site-bubble-field site-page-bubble-field site-bubble-variant-${bandIndex + 1}`}
                style={{ '--bubble-band': bandIndex }}
                key={bandIndex}
              >
                {Array.from({ length: bubblesPerBand }, (_, bubbleIndex) => (
                  <span className={`site-ambient-bubble site-ambient-bubble-${bubbleIndex + 1}`} key={bubbleIndex} />
                ))}
              </div>
            ))}
          </div>
        )}
        {!isAdmin && <PageBreadcrumb pathname={pathname} />}
        {children}
        {!isAdmin && <PageSupportSection pathname={pathname} />}
      </main>
      {!isAdmin && <Footer cta={footerCta} />}
    </div>
  );
}
