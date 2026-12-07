import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, DollarSign, Users, FolderTree, Wrench, Sparkles, Building2, Mail,
  Search, ChevronDown, ChevronRight, Menu, Maximize2, Minimize2, Moon, Sun,
  MoreHorizontal, Plus, Lock, LogOut, ExternalLink, CheckCircle2, Clock3,
  Layers, GitBranch, Award, CreditCard, TrendingUp, Inbox, ShieldCheck
} from 'lucide-react';
import { tools, categories, founderPricingPlans } from '../data/mockData';
import { industriesMeta } from '../data/industriesData';
import { apiFetch, getLocalSession, setLocalSession } from '../utils/api';
import { MAIN_SITE_URL } from '../utils/adminHost';

const PAGE_TITLES = {
  Dashboards: { title: 'Dashboards', parent: 'Menu' },
  Revenue: { title: 'Revenue', parent: 'Dashboard' },
  User: { title: 'Users', parent: 'Dashboard' },
  'Main Category': { title: 'Tool Category', parent: 'AI Tools' },
  'Sub Category': { title: 'Tool Subcategory', parent: 'AI Tools' },
  'Admin Tools': { title: 'Admin Tools', parent: 'Tools List' },
  'User Tools': { title: 'User Tools', parent: 'Tools List' },
  'Add New AI Tool': { title: 'Create Tool', parent: 'Tool' },
  'Feature Tools': { title: 'Feature Tools', parent: 'Directory' },
  Industry: { title: 'Industry', parent: 'Directory' },
  Messages: { title: 'Messages', parent: 'Support' }
};

export default function AdminPage() {
  const [active, setActive] = useState('Dashboards');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({ category: true, tools: true });
  const [isDark, setIsDark] = useState(() => document.documentElement.getAttribute('data-theme') === 'dark');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [messages, setMessages] = useState([]);
  const [actionNotice, setActionNotice] = useState('');
  const [toolState, setToolState] = useState(() =>
    Object.fromEntries(tools.map(t => [t.id, { published: true, verified: t.verified, sponsored: t.sponsored, featured: t.featured }]))
  );

  const sessionUser = getLocalSession();

  useEffect(() => {
    let cancelled = false;
    apiFetch('/api/admin/overview')
      .then((data) => {
        if (cancelled) return;
        setSubmissions(data.submissions || []);
        setUsersList(data.users || []);
        setMessages(data.messages || []);
        if (Array.isArray(data.toolFlags) && data.toolFlags.length > 0) {
          setToolState((prev) => {
            const next = { ...prev };
            for (const flag of data.toolFlags) {
              if (next[flag.tool_id]) {
                next[flag.tool_id] = {
                  published: Boolean(flag.published),
                  verified: Boolean(flag.verified),
                  sponsored: Boolean(flag.sponsored),
                  featured: Boolean(flag.featured)
                };
              }
            }
            return next;
          });
        }
        setAuthRequired(false);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401 || err.status === 403) {
          setAuthRequired(true);
        } else {
          setActionNotice(err.message || 'Could not load admin data.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setLocalSession(null);
    window.location.href = '/login';
  };

  const selectMenu = (key) => {
    setActive(key);
    setActionNotice('');
    setMobileOpen(false);
  };

  const updateSubmission = async (id, status) => {
    const previous = submissions;
    setSubmissions(rows => rows.map(row => row.id === id ? { ...row, status } : row));
    try {
      await apiFetch('/api/admin/submissions', {
        method: 'PATCH',
        body: JSON.stringify({ id, status })
      });
      setActionNotice(`Submission #${id} updated to "${status}".`);
    } catch (err) {
      setSubmissions(previous);
      setActionNotice(err.message || 'Failed to update submission.');
    }
  };

  const toggleTool = async (id, key) => {
    const updated = { ...toolState[id], [key]: !toolState[id][key] };
    setToolState(current => ({ ...current, [id]: updated }));
    try {
      await apiFetch('/api/admin/tools', {
        method: 'PATCH',
        body: JSON.stringify({ toolId: id, ...updated })
      });
    } catch (err) {
      setToolState(current => ({ ...current, [id]: { ...current[id], [key]: !updated[key] } }));
      setActionNotice(err.message || 'Failed to save tool flag.');
    }
  };

  if (loading) {
    return (
      <div className="vz-loading">
        <div className="vz-spinner" />
        <p>Loading Admin workspace…</p>
      </div>
    );
  }

  if (authRequired) {
    return (
      <div className="vz-auth-page">
        <div className="vz-auth-hero">
          <div className="vz-auth-brand">
            <span className="vz-auth-brand-icon"><Sparkles size={20} /></span>
            <span>Online AI Directory</span>
          </div>
          <svg className="vz-auth-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0,32 C360,115 1080,115 1440,32 L1440,120 L0,120 Z" />
          </svg>
        </div>
        <div className="vz-auth-card-wrap">
          <div className="vz-auth-card" style={{ textAlign: 'center' }}>
            <div className="vz-lock-badge"><Lock size={22} /></div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#405189', marginBottom: '0.45rem' }}>Admin Access Required</h1>
            <p style={{ fontSize: '0.85rem', color: '#878a99', lineHeight: 1.6, marginBottom: '1.35rem' }}>
              Sign in with an account that has <code>role = &apos;admin&apos;</code> in Neon PostgreSQL to access <strong>admin.onlineaitoolsdirectory.com</strong>.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/login" className="vz-btn-teal" style={{ textDecoration: 'none', width: 'auto', padding: '0.65rem 1.35rem' }}>Sign in to Admin</Link>
              <a href={MAIN_SITE_URL} className="vz-btn-soft" style={{ textDecoration: 'none' }}>Back to Website</a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const pageMeta = PAGE_TITLES[active] || { title: active, parent: 'Dashboard' };

  return (
    <div className={`vz-layout ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}>
      {mobileOpen && <div className="vz-backdrop" onClick={() => setMobileOpen(false)} aria-hidden="true" />}

      <aside className="vz-sidebar">
        <a href={MAIN_SITE_URL} className="vz-logo" title="Visit Online AI Tools Directory">
          <span className="vz-logo-mark"><Sparkles size={18} /></span>
          <span className="vz-logo-text">onlineai<span>dir</span></span>
        </a>

        <div className="vz-sidebar-scroll">
          <div className="vz-menu-label">Menu</div>
          <nav className="vz-nav" aria-label="Admin navigation">
            <button type="button" className={`vz-nav-item ${active === 'Dashboards' ? 'active' : ''}`} onClick={() => selectMenu('Dashboards')}>
              <LayoutDashboard size={17} /><span>Dashboards</span>
            </button>
            <button type="button" className={`vz-nav-item ${active === 'Revenue' ? 'active' : ''}`} onClick={() => selectMenu('Revenue')}>
              <DollarSign size={17} /><span>Revenue</span>
            </button>
            <button type="button" className={`vz-nav-item ${active === 'User' ? 'active' : ''}`} onClick={() => selectMenu('User')}>
              <Users size={17} /><span>User</span>
            </button>

            <div className="vz-menu-label">AI Tools</div>
            <button type="button" className={`vz-nav-item ${active === 'Main Category' || active === 'Sub Category' ? 'active' : ''}`} onClick={() => setOpenGroups(g => ({ ...g, category: !g.category }))}>
              <FolderTree size={17} /><span>Tool Category</span>
              <span className="vz-chevron">{openGroups.category ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</span>
            </button>
            {openGroups.category && (
              <div className="vz-submenu">
                <button type="button" className={active === 'Main Category' ? 'active' : ''} onClick={() => selectMenu('Main Category')}>Main Category</button>
                <button type="button" className={active === 'Sub Category' ? 'active' : ''} onClick={() => selectMenu('Sub Category')}>Sub Category</button>
              </div>
            )}

            <button type="button" className={`vz-nav-item ${['Admin Tools', 'User Tools', 'Add New AI Tool'].includes(active) ? 'active' : ''}`} onClick={() => setOpenGroups(g => ({ ...g, tools: !g.tools }))}>
              <Wrench size={17} /><span>Tools List</span>
              <span className="vz-chevron">{openGroups.tools ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</span>
            </button>
            {openGroups.tools && (
              <div className="vz-submenu">
                <button type="button" className={active === 'Admin Tools' ? 'active' : ''} onClick={() => selectMenu('Admin Tools')}>Admin Tools</button>
                <button type="button" className={active === 'User Tools' ? 'active' : ''} onClick={() => selectMenu('User Tools')}>User Tools</button>
                <button type="button" className={active === 'Add New AI Tool' ? 'active' : ''} onClick={() => selectMenu('Add New AI Tool')}>Add New AI Tool</button>
              </div>
            )}

            <div className="vz-menu-label">Directory</div>
            <button type="button" className={`vz-nav-item ${active === 'Feature Tools' ? 'active' : ''}`} onClick={() => selectMenu('Feature Tools')}>
              <Sparkles size={17} /><span>Feature Tools</span>
            </button>
            <button type="button" className={`vz-nav-item ${active === 'Industry' ? 'active' : ''}`} onClick={() => selectMenu('Industry')}>
              <Building2 size={17} /><span>Industry</span>
            </button>

            <div className="vz-menu-label">Support</div>
            <button type="button" className={`vz-nav-item ${active === 'Messages' ? 'active' : ''}`} onClick={() => selectMenu('Messages')}>
              <Mail size={17} /><span>Messages</span>
              {messages.length > 0 && <span className="vz-nav-badge">{messages.length}</span>}
            </button>
          </nav>
        </div>
      </aside>

      <div className="vz-main-wrap">
        <header className="vz-topbar">
          <div className="vz-topbar-left">
            <button type="button" className="vz-icon-btn" onClick={() => {
              if (window.innerWidth <= 991) setMobileOpen(o => !o);
              else setCollapsed(c => !c);
            }} aria-label="Toggle sidebar">
              <Menu size={20} />
            </button>
          </div>
          <div className="vz-topbar-right">
            <button type="button" className="vz-icon-btn" onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
            <button type="button" className="vz-icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="vz-profile-wrap">
              <button type="button" className="vz-profile-btn" onClick={() => setProfileOpen(o => !o)}>
                <span className="vz-avatar">{(sessionUser?.name || 'A').charAt(0).toUpperCase()}</span>
                <span className="vz-profile-name">{sessionUser?.name || 'Admin'}</span>
              </button>
              {profileOpen && (
                <div className="vz-dropdown">
                  <div className="vz-dropdown-head">
                    <strong>{sessionUser?.name || 'Admin'}</strong>
                    <small>{sessionUser?.email || 'admin@onlineaitoolsdirectory.com'}</small>
                  </div>
                  <a href={MAIN_SITE_URL} className="vz-dropdown-item"><ExternalLink size={14} /> Visit Website</a>
                  <button type="button" className="vz-dropdown-item danger" onClick={handleLogout}><LogOut size={14} /> Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="vz-page-titlebar">
          <h1>{pageMeta.title}</h1>
          <div className="vz-breadcrumb">
            <span>{pageMeta.parent}</span>
            <ChevronRight size={13} />
            <strong>{pageMeta.title}</strong>
          </div>
        </div>

        <main className="vz-content">
          {actionNotice && (
            <div className="vz-alert">
              <span>{actionNotice}</span>
              <button type="button" onClick={() => setActionNotice('')}>×</button>
            </div>
          )}

          {active === 'Dashboards' && <DashboardsView usersList={usersList} submissions={submissions} messages={messages} toolState={toolState} onNavigate={selectMenu} />}
          {active === 'Revenue' && <RevenueView submissions={submissions} />}
          {active === 'User' && <UsersView usersList={usersList} />}
          {(active === 'Main Category' || active === 'Sub Category') && <CategoriesView mode={active} onNotify={setActionNotice} />}
          {active === 'Admin Tools' && <AdminToolsView toolState={toolState} toggleTool={toggleTool} onAddClick={() => selectMenu('Add New AI Tool')} />}
          {active === 'User Tools' && <UserToolsView submissions={submissions} updateSubmission={updateSubmission} />}
          {active === 'Add New AI Tool' && <CreateToolView onNotify={(msg) => { setActionNotice(msg); selectMenu('Admin Tools'); }} />}
          {active === 'Feature Tools' && <FeatureToolsView toolState={toolState} toggleTool={toggleTool} />}
          {active === 'Industry' && <IndustryView onNotify={setActionNotice} />}
          {active === 'Messages' && <MessagesView messages={messages} />}
        </main>

        <footer className="vz-footer">
          <span>{new Date().getFullYear()} © Online AI Directory</span>
          <span>Admin Workspace · Neon PostgreSQL</span>
        </footer>
      </div>
    </div>
  );
}

function DashboardsView({ usersList, submissions, messages, toolState, onNavigate }) {
  const liveCount = Object.values(toolState).filter(s => s.published).length;
  const verifiedCount = Object.values(toolState).filter(s => s.verified).length;
  const pendingCount = submissions.filter(s => s.status === 'Pending' || s.status === 'Needs review').length;

  return (
    <div className="vz-sections">
      <div className="vz-section-group">
        <h2 className="vz-group-title">Users List</h2>
        <div className="vz-kpi-grid">
          <KpiCard label="TOTAL USER" value={usersList.length} icon={Users} tone="teal" onClick={() => onNavigate('User')} />
          <KpiCard label="ADMIN ACCOUNTS" value={usersList.filter(u => u.role === 'admin').length} icon={ShieldCheck} tone="teal" onClick={() => onNavigate('User')} />
          <KpiCard label="CONTACT MESSAGES" value={messages.length} icon={Mail} tone="teal" onClick={() => onNavigate('Messages')} />
        </div>
      </div>

      <div className="vz-section-group">
        <h2 className="vz-group-title">Tools List</h2>
        <div className="vz-kpi-grid">
          <KpiCard label="TOTAL TOOLS" value={tools.length} icon={LayoutDashboard} tone="blue" onClick={() => onNavigate('Admin Tools')} />
          <KpiCard label="TOOLS CATEGORY" value={categories.length} icon={Layers} tone="blue" onClick={() => onNavigate('Main Category')} />
          <KpiCard label="INDUSTRIES" value={industriesMeta.length} icon={GitBranch} tone="blue" onClick={() => onNavigate('Industry')} />
        </div>
      </div>

      <div className="vz-section-group">
        <h2 className="vz-group-title">Submissions &amp; Status</h2>
        <div className="vz-kpi-grid">
          <KpiCard label="LIVE TOOLS" value={liveCount} icon={CheckCircle2} tone="teal" onClick={() => onNavigate('Admin Tools')} />
          <KpiCard label="VERIFIED TOOLS" value={verifiedCount} icon={Award} tone="blue" onClick={() => onNavigate('Feature Tools')} />
          <KpiCard label="PENDING SUBMISSIONS" value={pendingCount} icon={Inbox} tone="amber" onClick={() => onNavigate('User Tools')} />
        </div>
      </div>
    </div>
  );
}

function RevenueView({ submissions }) {
  const approvedCount = submissions.filter(s => s.status === 'Approved').length;
  return (
    <div className="vz-sections">
      <div className="vz-card vz-target-card">
        <div>
          <span className="vz-kpi-label">PAID LISTINGS PER DAY — LAST 30 DAYS</span>
          <div className="vz-target-metric"><strong>{approvedCount}</strong><span>/ 30 target</span></div>
          <small className="vz-muted">Live Neon submission conversions tracked automatically.</small>
        </div>
        <div className="vz-progress-wrap">
          <div className="vz-progress-head"><span>Progress to target</span><strong>{Math.min(100, Math.round((approvedCount / 30) * 100))}%</strong></div>
          <div className="vz-progress-bar"><span style={{ width: `${Math.min(100, Math.max(4, Math.round((approvedCount / 30) * 100)))}%` }} /></div>
          <small className="vz-muted">{approvedCount} approved listings in queue · target 30</small>
        </div>
      </div>

      <div className="vz-section-group">
        <h2 className="vz-group-title">Revenue &amp; Plans</h2>
        <div className="vz-kpi-grid vz-kpi-4">
          <KpiCard label="ACTIVE PLANS" value={founderPricingPlans.length} icon={CreditCard} tone="teal" />
          <KpiCard label="SPONSORED TOOLS" value={tools.filter(t => t.sponsored).length} icon={Sparkles} tone="blue" />
          <KpiCard label="FEATURED TOOLS" value={tools.filter(t => t.featured).length} icon={TrendingUp} tone="teal" />
          <KpiCard label="APPROVED SUBMISSIONS" value={approvedCount} icon={Award} tone="blue" />
        </div>
      </div>

      <div className="vz-card">
        <div className="vz-card-header"><h3>Plan Mix</h3></div>
        <div className="vz-table-wrap">
          <table className="vz-table">
            <thead><tr><th>Plan</th><th>Price</th><th>Billing</th><th>Status</th></tr></thead>
            <tbody>
              {founderPricingPlans.map(p => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.price}</td>
                  <td>{p.period}</td>
                  <td><StatusBadge value="ACTIVE" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function UsersView({ usersList }) {
  const [search, setSearch] = useState('');
  const filtered = useMemo(
    () => usersList.filter(u => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(search.toLowerCase())),
    [usersList, search]
  );

  return (
    <div className="vz-card">
      <div className="vz-toolbar">
        <div className="vz-search">
          <Search size={15} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." />
        </div>
        <span className="vz-muted">{filtered.length} registered users</span>
      </div>
      {filtered.length === 0 ? (
        <div className="vz-empty"><Users size={30} /><h3>No users found</h3><p>Registered accounts from Neon PostgreSQL will appear here.</p></div>
      ) : (
        <div className="vz-table-wrap">
          <table className="vz-table">
            <thead><tr><th>User Profile</th><th>Email</th><th>Role</th><th>Created At</th><th>Status</th></tr></thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="vz-user-cell">
                      <span className="vz-user-initial">{(u.name || 'U').charAt(0).toUpperCase()}</span>
                      <strong>{u.name}</strong>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td><span className="vz-role-pill">{u.role}</span></td>
                  <td>{new Date(u.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td><StatusBadge value="ACTIVE" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CategoriesView({ mode, onNotify }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const filtered = useMemo(
    () => categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase())),
    [search]
  );

  return (
    <div className="vz-card">
      <div className="vz-toolbar">
        <div className="vz-toolbar-left">
          <div className="vz-search">
            <Search size={15} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${mode}...`} />
          </div>
          <select className="vz-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="All">All</option>
            <option value="ACTIVE">ACTIVE</option>
          </select>
        </div>
        <button type="button" className="vz-btn-teal vz-btn-sm" onClick={() => onNotify(`New ${mode} can be configured in mockData.js or Neon SQL.`)}>
          <Plus size={15} /> Add {mode === 'Main Category' ? 'Category' : 'Subcategory'}
        </button>
      </div>
      <div className="vz-table-wrap">
        <table className="vz-table">
          <thead><tr><th>Name</th><th>Tool Count</th><th>Description</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {filtered.map(cat => (
              <tr key={cat.id}>
                <td><strong>{cat.name}</strong></td>
                <td>{tools.filter(t => t.categorySlug === cat.slug).length}</td>
                <td className="vz-truncate">{cat.description}</td>
                <td><StatusBadge value="ACTIVE" /></td>
                <td>
                  <button type="button" className="vz-action-btn" onClick={() => onNotify(`Editing "${cat.name}" category.`)} aria-label={`Manage ${cat.name}`}>
                    <MoreHorizontal size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminToolsView({ toolState, toggleTool, onAddClick }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return tools.filter(t => {
      const matchesQuery = `${t.name} ${t.category}`.toLowerCase().includes(search.toLowerCase());
      const isLive = Boolean(toolState[t.id]?.published);
      if (statusFilter === 'LIVE' && !isLive) return false;
      if (statusFilter === 'OFFLINE' && isLive) return false;
      return matchesQuery;
    });
  }, [search, statusFilter, toolState]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <div className="vz-card">
      <div className="vz-toolbar">
        <div className="vz-toolbar-left">
          <div className="vz-search">
            <Search size={15} />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search Tools..." />
          </div>
          <select className="vz-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="All">All</option>
            <option value="LIVE">LIVE</option>
            <option value="OFFLINE">OFFLINE</option>
          </select>
        </div>
        <div className="vz-toolbar-right">
          <label className="vz-entries-label">
            Show
            <select className="vz-select vz-select-sm" value={perPage} onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            entries
          </label>
          <button type="button" className="vz-btn-teal vz-btn-sm" onClick={onAddClick}><Plus size={15} /> Add New Tool</button>
        </div>
      </div>

      <div className="vz-table-wrap">
        <table className="vz-table">
          <thead>
            <tr>
              <th>Logo</th>
              <th>Tool Name</th>
              <th>Category</th>
              <th>LIVE OR OFFLINE</th>
              <th>Verified</th>
              <th>Sponsored</th>
              <th>Featured</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(tool => {
              const state = toolState[tool.id] || {};
              return (
                <tr key={tool.id}>
                  <td><img src={tool.logo} alt="" className="vz-tool-logo" /></td>
                  <td><strong>{tool.name}</strong></td>
                  <td>{tool.category}</td>
                  <td>
                    <button type="button" className="vz-status-btn" onClick={() => toggleTool(tool.id, 'published')}>
                      <StatusBadge value={state.published ? 'LIVE' : 'OFFLINE'} />
                    </button>
                  </td>
                  {['verified', 'sponsored', 'featured'].map(key => (
                    <td key={key}>
                      <button type="button" className={`vz-toggle ${state[key] ? 'on' : ''}`} onClick={() => toggleTool(tool.id, key)} aria-label={`Toggle ${key} for ${tool.name}`}>
                        <span />
                      </button>
                    </td>
                  ))}
                  <td>
                    <a href={`${MAIN_SITE_URL}/tool/${tool.slug}`} target="_blank" rel="noopener noreferrer" className="vz-action-btn" title={`Open ${tool.name}`}>
                      <ExternalLink size={14} />
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="vz-pagination">
        <span>Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> · Showing {rows.length} of {filtered.length} entries</span>
        <div className="vz-page-btns">
          <button type="button" disabled={safePage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>&lt;</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
            <button type="button" key={n} className={n === safePage ? 'active' : ''} onClick={() => setPage(n)}>{n}</button>
          ))}
          <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>&gt;</button>
        </div>
      </div>
    </div>
  );
}

function UserToolsView({ submissions, updateSubmission }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    return submissions.filter(item => {
      const matchesQuery = `${item.name} ${item.category} ${item.founder_email}`.toLowerCase().includes(search.toLowerCase());
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      return matchesQuery;
    });
  }, [submissions, search, statusFilter]);

  return (
    <div className="vz-card">
      <div className="vz-toolbar">
        <div className="vz-toolbar-left">
          <div className="vz-search">
            <Search size={15} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search User Tools..." />
          </div>
          <select className="vz-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="Needs review">Needs review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
        <span className="vz-muted">{filtered.length} submissions</span>
      </div>

      {filtered.length === 0 ? (
        <div className="vz-empty"><Inbox size={30} /><h3>No tool submissions yet</h3><p>Tools submitted via /submit/new appear here for approval.</p></div>
      ) : (
        <div className="vz-table-wrap">
          <table className="vz-table">
            <thead><tr><th>Tool Name</th><th>Category</th><th>Pricing</th><th>Submitted By</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td><strong>{item.name}</strong><small className="vz-muted-block">{item.website_url}</small></td>
                  <td>{item.category}</td>
                  <td>{item.pricing_type || item.plan_selected || 'Free'}</td>
                  <td>{item.founder_email || '—'}</td>
                  <td><StatusBadge value={item.status} /></td>
                  <td>
                    <select className="vz-select vz-select-sm" value={item.status} onChange={e => updateSubmission(item.id, e.target.value)} aria-label={`Status for ${item.name}`}>
                      <option value="Pending">Pending</option>
                      <option value="Needs review">Needs review</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CreateToolView({ onNotify }) {
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [category, setCategory] = useState(categories[0]?.slug || '');
  const [industry, setIndustry] = useState(industriesMeta[0]?.slug || '');
  const [shortDesc, setShortDesc] = useState('');
  const [pricing, setPricing] = useState('Freemium');

  const handleSubmit = (e) => {
    e.preventDefault();
    onNotify(`Draft for "${name || 'New Tool'}" prepared. Connect POST /api/admin/tools to persist directly into Neon DB.`);
  };

  return (
    <form className="vz-create-grid" onSubmit={handleSubmit}>
      <div className="vz-create-main">
        <div className="vz-card">
          <div className="vz-card-header"><h3>Basic Information</h3></div>
          <div className="vz-form-grid">
            <div className="vz-field">
              <label>Tool Name *</label>
              <input value={name} onChange={e => setName(e.target.value)} required placeholder="Enter tool name" />
            </div>
            <div className="vz-field">
              <label>Website URL *</label>
              <input type="url" value={website} onChange={e => setWebsite(e.target.value)} required placeholder="https://example.com" />
            </div>
            <div className="vz-field">
              <label>Category *</label>
              <select value={category} onChange={e => setCategory(e.target.value)}>
                {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div className="vz-field">
              <label>Industry *</label>
              <select value={industry} onChange={e => setIndustry(e.target.value)}>
                {industriesMeta.map(ind => <option key={ind.slug} value={ind.slug}>{ind.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="vz-card">
          <div className="vz-card-header"><h3>Short Description *</h3></div>
          <div className="vz-field">
            <textarea rows={4} value={shortDesc} onChange={e => setShortDesc(e.target.value)} placeholder="Write a short description of your tool" />
          </div>
        </div>
      </div>

      <div className="vz-create-side">
        <div className="vz-create-submit-row">
          <button type="submit" className="vz-btn-teal">Submit</button>
        </div>
        <div className="vz-card">
          <div className="vz-card-header"><h3>Publish</h3></div>
          <div className="vz-check-row">
            <label><input type="checkbox" defaultChecked /> Is Live</label>
            <label><input type="checkbox" /> Is Verified</label>
            <label><input type="checkbox" /> Is Featured</label>
          </div>
        </div>
        <div className="vz-card">
          <div className="vz-card-header"><h3>Pricing *</h3></div>
          <div className="vz-radio-grid">
            {['Free', 'Freemium', 'Free Trial', 'Paid'].map(p => (
              <label key={p}><input type="radio" name="pricing" checked={pricing === p} onChange={() => setPricing(p)} /> {p}</label>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}

function FeatureToolsView({ toolState, toggleTool }) {
  const featuredRows = tools.filter(t => toolState[t.id]?.featured || toolState[t.id]?.sponsored);
  return (
    <div className="vz-card">
      <div className="vz-toolbar">
        <strong>Featured &amp; Sponsored Tools ({featuredRows.length})</strong>
        <span className="vz-muted">Toggle featured or sponsored flags in Neon DB</span>
      </div>
      <div className="vz-table-wrap">
        <table className="vz-table">
          <thead><tr><th>Logo</th><th>Tool Name</th><th>Category</th><th>Featured</th><th>Sponsored</th><th>Status</th></tr></thead>
          <tbody>
            {tools.map(tool => {
              const s = toolState[tool.id] || {};
              return (
                <tr key={tool.id}>
                  <td><img src={tool.logo} alt="" className="vz-tool-logo" /></td>
                  <td><strong>{tool.name}</strong></td>
                  <td>{tool.category}</td>
                  <td><button type="button" className={`vz-toggle ${s.featured ? 'on' : ''}`} onClick={() => toggleTool(tool.id, 'featured')}><span /></button></td>
                  <td><button type="button" className={`vz-toggle ${s.sponsored ? 'on' : ''}`} onClick={() => toggleTool(tool.id, 'sponsored')}><span /></button></td>
                  <td><StatusBadge value={s.published ? 'LIVE' : 'OFFLINE'} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function IndustryView({ onNotify }) {
  const [search, setSearch] = useState('');
  const filtered = useMemo(
    () => industriesMeta.filter(i => `${i.name} ${i.description}`.toLowerCase().includes(search.toLowerCase())),
    [search]
  );

  return (
    <div className="vz-card">
      <div className="vz-toolbar">
        <div className="vz-search">
          <Search size={15} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search industries..." />
        </div>
        <span className="vz-muted">{filtered.length} industries</span>
      </div>
      <div className="vz-table-wrap">
        <table className="vz-table">
          <thead><tr><th>Name</th><th>Description</th><th>Focus</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {filtered.map(ind => (
              <tr key={ind.slug}>
                <td><strong>{ind.name}</strong></td>
                <td className="vz-truncate">{ind.description}</td>
                <td>{ind.workflows?.slice(0, 2).join(', ')}</td>
                <td><StatusBadge value="ACTIVE" /></td>
                <td>
                  <button type="button" className="vz-action-btn" onClick={() => onNotify(`Editing "${ind.name}" industry.`)} aria-label={`Manage ${ind.name}`}>
                    <MoreHorizontal size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MessagesView({ messages }) {
  return (
    <div className="vz-card">
      <div className="vz-toolbar">
        <strong>Contact Inquiries ({messages.length})</strong>
        <span className="vz-muted">Submitted via /contact</span>
      </div>
      {messages.length === 0 ? (
        <div className="vz-empty"><Mail size={30} /><h3>No contact messages yet</h3><p>Messages submitted on the public website will appear here.</p></div>
      ) : (
        <div className="vz-table-wrap">
          <table className="vz-table">
            <thead><tr><th>Sender</th><th>Subject</th><th>Message</th><th>Date</th></tr></thead>
            <tbody>
              {messages.map(m => (
                <tr key={m.id}>
                  <td><strong>{m.name}</strong><small className="vz-muted-block">{m.email}</small></td>
                  <td>{m.subject}</td>
                  <td>{m.message}</td>
                  <td>{new Date(m.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value, icon: Icon, tone, onClick }) {
  return (
    <div className={`vz-kpi-card ${onClick ? 'is-clickable' : ''}`} onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined}>
      <div>
        <span className="vz-kpi-label">{label}</span>
        <strong className="vz-kpi-value">{value}</strong>
      </div>
      <span className={`vz-kpi-icon ${tone}`}><Icon size={20} /></span>
    </div>
  );
}

function StatusBadge({ value }) {
  const norm = String(value || '').toLowerCase();
  let cls = 'neutral';
  if (['active', 'live', 'approved'].includes(norm)) cls = 'success';
  else if (['pending', 'needs review'].includes(norm)) cls = 'warning';
  else if (['offline', 'rejected'].includes(norm)) cls = 'danger';
  return <span className={`vz-badge ${cls}`}>{value}</span>;
}
