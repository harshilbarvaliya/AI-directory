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

export default function Layout({ children }) {
  const { pathname, hash } = useLocation();
  const isAdmin = isAdminHost();
  const showGlobalBreadcrumb = !hasCustomBreadcrumb(pathname);
  const footerCta = getFooterCta(pathname);
  const pointerFrame = React.useRef(null);
  const [effectMode, setEffectMode] = React.useState(() => ({
    compact: window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches,
    pointer: window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches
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
    const compactQuery = window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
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
      '.tool-profile-hero',
      '.directory-filter-panel',
      '.content-section',
      '.simple-panel',
      '.tool-card-minimal',
      '.blog-card',
      '.blog-related-card',
      '.blog-section-card',
      '.categories-minimal-card',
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

  const handlePointerMove = (event) => {
    if (isAdmin || pathname === '/' || !effectMode.pointer) return;
    const main = event.currentTarget;
    const clientX = event.clientX;
    const clientY = event.clientY;
    if (pointerFrame.current) window.cancelAnimationFrame(pointerFrame.current);
    pointerFrame.current = window.requestAnimationFrame(() => {
      const bounds = main.getBoundingClientRect();
      main.style.setProperty('--page-mouse-x', `${clientX - bounds.left}px`);
      main.style.setProperty('--page-mouse-y', `${clientY - bounds.top}px`);
      main.classList.add('site-global-pointer-active');
      pointerFrame.current = null;
    });
  };

  const handlePointerLeave = (event) => {
    if (pointerFrame.current) {
      window.cancelAnimationFrame(pointerFrame.current);
      pointerFrame.current = null;
    }
    event.currentTarget.classList.remove('site-global-pointer-active');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Seo />
      <StructuredData />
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
            {effectMode.pointer && (
              <div className="site-page-pointer-field">
                <span className="site-page-pointer-glow" />
                {Array.from({ length: 5 }, (_, index) => (
                  <span className={`site-page-pointer-clone site-page-pointer-clone-${index + 1}`} key={index} />
                ))}
              </div>
            )}
          </div>
        )}
        <PageBreadcrumb pathname={pathname} />
        {children}
        {!isAdmin && <PageSupportSection pathname={pathname} />}
      </main>
      {!isAdmin && <Footer cta={footerCta} />}
    </div>
  );
}
