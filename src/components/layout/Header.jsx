import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { prefetchRoute } from '../../utils/prefetch';
import { apiFetch, setLocalSession } from '../../utils/api';
import {
  BadgePercent,
  BookOpen,
  ChevronDown,
  CircleDollarSign,
  Flame,
  GitCompare,
  LogOut,
  Menu,
  Moon,
  Plus,
  Radio,
  RefreshCw,
  Rocket,
  Search,
  Sparkles,
  Sun,
  Tag,
  User,
  WandSparkles,
  X
} from 'lucide-react';

function readSession() {
  try {
    return JSON.parse(localStorage.getItem('ai-directory-session') || 'null');
  } catch {
    return null;
  }
}

const discoverQuick = [
  { to: '/free-ai-tools', label: 'Free tools', icon: Tag },
  { to: '/freemium-ai-tools', label: 'Freemium tools', icon: Sparkles },
  { to: '/paid-ai-tools', label: 'Paid tools', icon: CircleDollarSign },
  { to: '/free-trial-ai-tools', label: 'Free trial tools', icon: BadgePercent },
  { to: '/trending', label: 'Trending', icon: Flame },
  { to: '/new', label: 'New releases', icon: Rocket },
  { to: '/launches', label: 'AI launches', icon: Radio }
];

const compareLinks = [
  { to: '/compare', label: 'Compare hub', description: 'Side-by-side features and pricing', icon: GitCompare, tone: 'indigo' },
  { to: '/alternatives', label: 'Tool alternatives', description: 'Find a better fit for your needs', icon: RefreshCw, tone: 'cyan' }
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const [session, setSession] = useState(readSession);
  const scrollFrame = useRef(null);
  const scrolledRef = useRef(false);
  const navRef = useRef(null);
  const menuTimeoutRef = useRef(null);
  const location = useLocation();

  const isDiscoverActive = ['/free-ai-tools', '/freemium-ai-tools', '/paid-ai-tools', '/free-trial-ai-tools', '/trending', '/new', '/launches'].some(path => location.pathname.startsWith(path));
  const isCompareActive = location.pathname.startsWith('/compare') || location.pathname.startsWith('/alternative');

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem('ai-directory-theme', nextTheme);
  };

  const closeMenu = () => {
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    setOpenMenu(null);
  };

  const handleMenuEnter = (name) => {
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    setOpenMenu(name);
  };

  const handleMenuLeave = () => {
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    menuTimeoutRef.current = setTimeout(() => {
      setOpenMenu(null);
    }, 220);
  };

  const handleButtonClick = (name, e) => {
    e.stopPropagation();
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    setOpenMenu(prev => (prev === name ? null : name));
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        closeMenu();
      }
    };
    document.addEventListener('pointerdown', handleClickOutside);
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    closeMenu();
    setSession(readSession());
  }, [location.pathname]);

  useEffect(() => {
    const syncSession = () => setSession(readSession());
    window.addEventListener('storage', syncSession);
    apiFetch('/api/auth/me')
      .then((res) => {
        if (res?.user) {
          setLocalSession(res.user);
          setSession(res.user);
        } else {
          setLocalSession(null);
          setSession(null);
        }
      })
      .catch(() => {});
    return () => window.removeEventListener('storage', syncSession);
  }, []);

  const handleLogout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session even if offline
    }
    setLocalSession(null);
    setSession(null);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (scrollFrame.current) return;
      scrollFrame.current = window.requestAnimationFrame(() => {
        const nextScrolled = window.scrollY > 18;
        if (nextScrolled !== scrolledRef.current) {
          scrolledRef.current = nextScrolled;
          setScrolled(nextScrolled);
        }
        scrollFrame.current = null;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollFrame.current) window.cancelAnimationFrame(scrollFrame.current);
    };
  }, []);

  const menuButton = (name, label, active) => (
    <button
      type="button"
      className={`premium-nav-button${active ? ' is-active' : ''}${openMenu === name ? ' is-open' : ''}`}
      aria-expanded={openMenu === name}
      aria-controls={`${name}-menu`}
      onClick={(e) => handleButtonClick(name, e)}
    >
      {label}
      <ChevronDown size={14} />
    </button>
  );

  return (
    <header className={`premium-site-header header-variant-a${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container premium-header-inner">
        <Link to="/" className="premium-brand" aria-label="Online AI Tools Directory home" onClick={closeMenu}>
          <img src="/assets/brand-logo.png" alt="Online AI Tools Directory" className="premium-brand-logo" width="190" height="40" />
        </Link>

        <nav className="premium-desktop-nav" ref={navRef} aria-label="Primary navigation">
          <Link to="/categories" onMouseEnter={() => prefetchRoute('/categories')} onFocus={() => prefetchRoute('/categories')} className={`premium-nav-link${location.pathname.startsWith('/categor') ? ' is-active' : ''}`}>Categories</Link>
          <div
            className="premium-nav-group"
            onMouseEnter={() => handleMenuEnter('discover')}
            onMouseLeave={handleMenuLeave}
            onFocus={() => handleMenuEnter('discover')}
          >
            {menuButton('discover', 'Discover', isDiscoverActive)}
            {openMenu === 'discover' && (
              <div id="discover-menu" className="premium-nav-dropdown premium-discover-menu">
                <div className="premium-menu-quick">
                  {discoverQuick.map(({ to, label, icon: Icon }) => (
                    <Link to={to} key={to} onMouseEnter={() => prefetchRoute(to)} onFocus={() => prefetchRoute(to)} onClick={closeMenu}><Icon size={15} /><span>{label}</span></Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className="premium-nav-group"
            onMouseEnter={() => handleMenuEnter('compare')}
            onMouseLeave={handleMenuLeave}
            onFocus={() => handleMenuEnter('compare')}
          >
            {menuButton('compare', 'Compare', isCompareActive)}
            {openMenu === 'compare' && (
              <div id="compare-menu" className="premium-nav-dropdown premium-compare-menu">
                <div className="premium-menu-quick">
                  {compareLinks.map(({ to, label, icon: Icon }) => (
                    <Link to={to} key={to} onMouseEnter={() => prefetchRoute(to)} onFocus={() => prefetchRoute(to)} onClick={closeMenu}><Icon size={15} /><span>{label}</span></Link>
                  ))}
                  <Link to="/reviews" onMouseEnter={() => prefetchRoute('/reviews')} onFocus={() => prefetchRoute('/reviews')} onClick={closeMenu}><BookOpen size={15} /><span>Expert reviews</span></Link>
                </div>
              </div>
            )}
          </div>

          <Link to="/ai-finder" onMouseEnter={() => prefetchRoute('/ai-finder')} onFocus={() => prefetchRoute('/ai-finder')} className={`premium-finder-link${location.pathname === '/ai-finder' ? ' is-active' : ''}`}>
            <WandSparkles size={15} /> AI Finder
          </Link>
          <Link to="/blog" onMouseEnter={() => prefetchRoute('/blog')} onFocus={() => prefetchRoute('/blog')} className={`premium-nav-link${location.pathname.startsWith('/blog') ? ' is-active' : ''}`}>Blog</Link>
        </nav>

        <div className="premium-header-actions">
          <Link to="/search" onMouseEnter={() => prefetchRoute('/search')} onFocus={() => prefetchRoute('/search')} className="premium-search-link" aria-label="Search AI tools">
            <Search size={17} /><span>Search</span>
          </Link>
          <button type="button" className="premium-theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Use ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          {session ? (
            <button type="button" className="premium-login-link" onClick={handleLogout} title={`Signed in as ${session.name || session.email}`}>
              <LogOut size={16} /><span>Logout</span>
            </button>
          ) : (
            <Link to="/login" onMouseEnter={() => prefetchRoute('/login')} onFocus={() => prefetchRoute('/login')} className="premium-login-link"><User size={16} /><span>Login</span></Link>
          )}
          <Link to="/submit" onMouseEnter={() => prefetchRoute('/submit')} onFocus={() => prefetchRoute('/submit')} className="premium-submit-link"><Plus size={16} /><span>Submit tool</span></Link>
          <button type="button" className="premium-mobile-toggle" onClick={() => setMobileMenuOpen(value => !value)} aria-expanded={mobileMenuOpen} aria-label="Toggle navigation menu">
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="premium-mobile-menu">
          <div className="premium-mobile-menu-inner">
            <div className="premium-mobile-search-row">
              <Link to="/search"><Search size={17} />Search AI tools</Link>
              <button type="button" onClick={toggleTheme}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
            </div>
            <div className="premium-mobile-columns">
              <div>
                <span>Discover</span>
                <Link to="/categories">Categories</Link>
                <Link to="/industries">Industries</Link>
                <Link to="/free-ai-tools">Free AI tools</Link>
                <Link to="/freemium-ai-tools">Freemium tools</Link>
                <Link to="/paid-ai-tools">Paid tools</Link>
                <Link to="/free-trial-ai-tools">Free trial tools</Link>
                <Link to="/trending">Trending</Link>
                <Link to="/new">New releases</Link>
                <Link to="/launches">New launches</Link>
              </div>
              <div>
                <span>Choose</span>
                <Link to="/compare">Compare tools</Link>
                <Link to="/alternatives">Alternatives</Link>
                <Link to="/ai-finder">AI Finder</Link>
                <Link to="/reviews">Expert reviews</Link>
                <Link to="/blog">Blog</Link>
              </div>
            </div>
            <div className="premium-mobile-actions">
              {session ? (
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}><LogOut size={16} />Logout ({session.name || 'Account'})</button>
              ) : (
                <Link to="/login"><User size={16} />Login</Link>
              )}
              <Link to="/submit"><Plus size={16} />Submit your tool</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
