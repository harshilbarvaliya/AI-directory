import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Wrench, FolderTree, Inbox, Users, Mail,
  Search, ChevronRight, Menu, Maximize2, Minimize2, Moon, Sun,
  Pencil, Lock, LogOut, ExternalLink, Sparkles, CheckCircle2, X
} from 'lucide-react';
import { tools, categories } from '../data/mockData';
import { apiFetch, getLocalSession, setLocalSession } from '../utils/api';
import { MAIN_SITE_URL } from '../utils/adminHost';
import { clearCatalogOverridesCache } from '../utils/catalogOverrides';

const NAV_ITEMS = [
  { key: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'Tools', label: 'Tools', icon: Wrench },
  { key: 'Categories', label: 'Categories', icon: FolderTree },
  { key: 'Submissions', label: 'Submissions', icon: Inbox },
  { key: 'Users', label: 'Users', icon: Users },
  { key: 'Messages', label: 'Messages', icon: Mail }
];

export default function AdminPage() {
  const [active, setActive] = useState('Dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => document.documentElement.getAttribute('data-theme') === 'dark');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [messages, setMessages] = useState([]);
  const [toolOverrides, setToolOverrides] = useState({});
  const [categoryOverrides, setCategoryOverrides] = useState({});
  const [actionNotice, setActionNotice] = useState('');

  const [editingTool, setEditingTool] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [saving, setSaving] = useState(false);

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

        const tMap = {};
        for (const row of data.toolOverrides || []) tMap[row.tool_id] = row;
        setToolOverrides(tMap);

        const cMap = {};
        for (const row of data.categoryOverrides || []) cMap[row.category_id] = row;
        setCategoryOverrides(cMap);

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
    try { await apiFetch('/api/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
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

  const saveToolContent = async (form) => {
    setSaving(true);
    try {
      const res = await apiFetch('/api/admin/tools', {
        method: 'PUT',
        body: JSON.stringify(form)
      });
      setToolOverrides(prev => ({ ...prev, [form.toolId]: res.override }));
      clearCatalogOverridesCache();
      setEditingTool(null);
      setActionNotice(`Saved content & SEO metadata for "${form.name}".`);
    } catch (err) {
      setActionNotice(err.message || 'Failed to save tool content.');
    } finally {
      setSaving(false);
    }
  };

  const saveCategoryContent = async (form) => {
    setSaving(true);
    try {
      const res = await apiFetch('/api/admin/categories', {
        method: 'PUT',
        body: JSON.stringify(form)
      });
      setCategoryOverrides(prev => ({ ...prev, [form.categoryId]: res.override }));
      clearCatalogOverridesCache();
      setEditingCategory(null);
      setActionNotice(`Saved content & SEO metadata for "${form.name}".`);
    } catch (err) {
      setActionNotice(err.message || 'Failed to save category content.');
    } finally {
      setSaving(false);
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
              Sign in with an account that has <code>role = &apos;admin&apos;</code> to manage tools, categories, and SEO metadata.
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

  return (
    <div className={`vz-layout ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}>
      {mobileOpen && <div className="vz-backdrop" onClick={() => setMobileOpen(false)} aria-hidden="true" />}

      <aside className="vz-sidebar">
        <a href={MAIN_SITE_URL} className="vz-logo" title="Visit Online AI Tools Directory">
          <span className="vz-logo-mark"><Sparkles size={18} /></span>
          <span className="vz-logo-text">onlineai<span>dir</span></span>
        </a>

        <div className="vz-sidebar-scroll">
          <div className="vz-menu-label">Admin Menu</div>
          <nav className="vz-nav" aria-label="Admin navigation">
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
              <button
                type="button"
                key={key}
                className={`vz-nav-item ${active === key ? 'active' : ''}`}
                onClick={() => selectMenu(key)}
              >
                <Icon size={17} />
                <span>{label}</span>
                {key === 'Messages' && messages.length > 0 && <span className="vz-nav-badge">{messages.length}</span>}
              </button>
            ))}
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
          <h1>{active}</h1>
          <div className="vz-breadcrumb">
            <span>Admin</span>
            <ChevronRight size={13} />
            <strong>{active}</strong>
          </div>
        </div>

        <main className="vz-content">
          {actionNotice && (
            <div className="vz-alert">
              <span>{actionNotice}</span>
              <button type="button" onClick={() => setActionNotice('')}>×</button>
            </div>
          )}

          {active === 'Dashboard' && (
            <DashboardView
              usersList={usersList}
              submissions={submissions}
              messages={messages}
              toolState={toolState}
              onNavigate={selectMenu}
            />
          )}
          {active === 'Tools' && (
            <ToolsView
              toolState={toolState}
              toolOverrides={toolOverrides}
              toggleTool={toggleTool}
              onEdit={setEditingTool}
            />
          )}
          {active === 'Categories' && (
            <CategoriesView
              categoryOverrides={categoryOverrides}
              onEdit={setEditingCategory}
            />
          )}
          {active === 'Submissions' && <SubmissionsView submissions={submissions} updateSubmission={updateSubmission} />}
          {active === 'Users' && <UsersView usersList={usersList} />}
          {active === 'Messages' && <MessagesView messages={messages} />}
        </main>

        <footer className="vz-footer">
          <span>{new Date().getFullYear()} © Online AI Directory</span>
          <span>Minimal Admin Workspace</span>
        </footer>
      </div>

      {editingTool && (
        <EditToolModal
          tool={editingTool}
          override={toolOverrides[editingTool.id]}
          saving={saving}
          onClose={() => setEditingTool(null)}
          onSave={saveToolContent}
        />
      )}

      {editingCategory && (
        <EditCategoryModal
          category={editingCategory}
          override={categoryOverrides[editingCategory.id]}
          saving={saving}
          onClose={() => setEditingCategory(null)}
          onSave={saveCategoryContent}
        />
      )}
    </div>
  );
}

function DashboardView({ usersList, submissions, messages, toolState, onNavigate }) {
  const liveCount = Object.values(toolState).filter(s => s.published).length;
  const pendingCount = submissions.filter(s => s.status === 'Pending' || s.status === 'Needs review' || s.status === 'Pending review').length;

  return (
    <div className="vz-sections">
      <div className="vz-kpi-grid vz-kpi-4">
        <KpiCard label="TOTAL TOOLS" value={tools.length} icon={Wrench} tone="blue" onClick={() => onNavigate('Tools')} />
        <KpiCard label="LIVE TOOLS" value={liveCount} icon={CheckCircle2} tone="teal" onClick={() => onNavigate('Tools')} />
        <KpiCard label="CATEGORIES" value={categories.length} icon={FolderTree} tone="blue" onClick={() => onNavigate('Categories')} />
        <KpiCard label="SUBMISSIONS" value={pendingCount} icon={Inbox} tone="amber" onClick={() => onNavigate('Submissions')} />
      </div>

      <div className="vz-kpi-grid">
        <KpiCard label="REGISTERED USERS" value={usersList.length} icon={Users} tone="teal" onClick={() => onNavigate('Users')} />
        <KpiCard label="CONTACT MESSAGES" value={messages.length} icon={Mail} tone="blue" onClick={() => onNavigate('Messages')} />
        <KpiCard label="ADMIN PORTAL" value="Active" icon={Sparkles} tone="teal" />
      </div>
    </div>
  );
}

function ToolsView({ toolState, toolOverrides, toggleTool, onEdit }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return tools.filter(t => {
      const ov = toolOverrides[t.id];
      const displayName = ov?.name || t.name;
      const matchesQuery = `${displayName} ${t.category} ${ov?.meta_title || ''}`.toLowerCase().includes(search.toLowerCase());
      const isLive = Boolean(toolState[t.id]?.published);
      if (statusFilter === 'LIVE' && !isLive) return false;
      if (statusFilter === 'OFFLINE' && isLive) return false;
      return matchesQuery;
    });
  }, [search, statusFilter, toolState, toolOverrides]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <div className="vz-card">
      <div className="vz-toolbar">
        <div className="vz-toolbar-left">
          <div className="vz-search">
            <Search size={15} />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search tools or meta title..." />
          </div>
          <select className="vz-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="All">All Status</option>
            <option value="LIVE">LIVE</option>
            <option value="OFFLINE">OFFLINE</option>
          </select>
        </div>
        <label className="vz-entries-label">
          Show
          <select className="vz-select vz-select-sm" value={perPage} onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          entries
        </label>
      </div>

      <div className="vz-table-wrap">
        <table className="vz-table">
          <thead>
            <tr>
              <th>Tool</th>
              <th>Category</th>
              <th>Meta Title</th>
              <th>Status</th>
              <th>Verified</th>
              <th>Featured</th>
              <th>Edit</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(tool => {
              const state = toolState[tool.id] || {};
              const ov = toolOverrides[tool.id];
              const displayName = ov?.name || tool.name;
              const metaTitle = ov?.meta_title || `${displayName}: Features, Pricing and Alternatives`;
              return (
                <tr key={tool.id}>
                  <td>
                    <div className="vz-user-cell">
                      <img src={tool.logo} alt="" className="vz-tool-logo" />
                      <div>
                        <strong>{displayName}</strong>
                        <small className="vz-muted-block">{ov?.tagline || tool.tagline}</small>
                      </div>
                    </div>
                  </td>
                  <td>{tool.category}</td>
                  <td className="vz-truncate" title={metaTitle}>{metaTitle}</td>
                  <td>
                    <button type="button" className="vz-status-btn" onClick={() => toggleTool(tool.id, 'published')}>
                      <StatusBadge value={state.published ? 'LIVE' : 'OFFLINE'} />
                    </button>
                  </td>
                  <td>
                    <button type="button" className={`vz-toggle ${state.verified ? 'on' : ''}`} onClick={() => toggleTool(tool.id, 'verified')} aria-label={`Toggle verified for ${displayName}`}><span /></button>
                  </td>
                  <td>
                    <button type="button" className={`vz-toggle ${state.featured ? 'on' : ''}`} onClick={() => toggleTool(tool.id, 'featured')} aria-label={`Toggle featured for ${displayName}`}><span /></button>
                  </td>
                  <td>
                    <div className="vz-row-actions">
                      <button type="button" className="vz-edit-btn" onClick={() => onEdit(tool)} title="Edit Content & SEO">
                        <Pencil size={13} /> Edit
                      </button>
                      <a href={`${MAIN_SITE_URL}/tool/${tool.slug}`} target="_blank" rel="noopener noreferrer" className="vz-action-btn" title={`View ${displayName}`}>
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="vz-pagination">
        <span>Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> · Showing {rows.length} of {filtered.length} tools</span>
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

function CategoriesView({ categoryOverrides, onEdit }) {
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => {
    return categories.filter(c => {
      const ov = categoryOverrides[c.id];
      const name = ov?.name || c.name;
      const desc = ov?.description || c.description;
      return `${name} ${desc} ${ov?.meta_title || ''}`.toLowerCase().includes(search.toLowerCase());
    });
  }, [search, categoryOverrides]);

  return (
    <div className="vz-card">
      <div className="vz-toolbar">
        <div className="vz-search">
          <Search size={15} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search categories..." />
        </div>
        <span className="vz-muted">{filtered.length} categories</span>
      </div>

      <div className="vz-table-wrap">
        <table className="vz-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Tools</th>
              <th>Description</th>
              <th>Meta Title</th>
              <th>Status</th>
              <th>Edit</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(cat => {
              const ov = categoryOverrides[cat.id];
              const name = ov?.name || cat.name;
              const desc = ov?.description || cat.description;
              const metaTitle = ov?.meta_title || `Best ${name} AI Tools: Compare Features and Pricing`;
              return (
                <tr key={cat.id}>
                  <td><strong>{name}</strong></td>
                  <td>{tools.filter(t => t.categorySlug === cat.slug).length}</td>
                  <td className="vz-truncate" title={desc}>{desc}</td>
                  <td className="vz-truncate" title={metaTitle}>{metaTitle}</td>
                  <td><StatusBadge value="ACTIVE" /></td>
                  <td>
                    <div className="vz-row-actions">
                      <button type="button" className="vz-edit-btn" onClick={() => onEdit(cat)} title="Edit Content & SEO">
                        <Pencil size={13} /> Edit
                      </button>
                      <a href={`${MAIN_SITE_URL}/categories/${cat.slug}`} target="_blank" rel="noopener noreferrer" className="vz-action-btn" title={`View ${name}`}>
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EditToolModal({ tool, override, saving, onClose, onSave }) {
  const defaultMetaTitle = `${tool.name}: Features, Pricing and Alternatives`;
  const defaultMetaDesc = `${tool.name} overview with key features, pricing, free-trial information, best use cases, limitations and comparable AI tools.`;

  const [name, setName] = useState(override?.name || tool.name || '');
  const [tagline, setTagline] = useState(override?.tagline || tool.tagline || '');
  const [shortDescription, setShortDescription] = useState(override?.short_description || tool.shortDescription || '');
  const [fullDescription, setFullDescription] = useState(override?.full_description || tool.fullDescription || '');
  const [metaTitle, setMetaTitle] = useState(override?.meta_title || defaultMetaTitle);
  const [metaDescription, setMetaDescription] = useState(override?.meta_description || defaultMetaDesc);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      toolId: tool.id,
      name,
      tagline,
      shortDescription,
      fullDescription,
      metaTitle,
      metaDescription
    });
  };

  return (
    <div className="vz-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="edit-tool-title">
      <div className="vz-modal">
        <div className="vz-modal-head">
          <div>
            <h2 id="edit-tool-title">Edit Tool: {tool.name}</h2>
            <small className="vz-muted">Update public page content, Meta Title, and Meta Description</small>
          </div>
          <button type="button" className="vz-icon-btn" onClick={onClose} aria-label="Close modal"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="vz-modal-body">
          <div className="vz-form-grid">
            <div className="vz-field">
              <label>Tool Name</label>
              <input value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div className="vz-field">
              <label>Tagline</label>
              <input value={tagline} onChange={e => setTagline(e.target.value)} />
            </div>
          </div>

          <div className="vz-field">
            <label>Short Description</label>
            <textarea rows={2} value={shortDescription} onChange={e => setShortDescription(e.target.value)} />
          </div>

          <div className="vz-field">
            <label>Full Content / Description</label>
            <textarea rows={4} value={fullDescription} onChange={e => setFullDescription(e.target.value)} />
          </div>

          <div className="vz-seo-box">
            <span className="vz-seo-tag">SEO Metadata</span>
            <div className="vz-field">
              <label>Meta Title <small className="vz-muted">({metaTitle.length} chars)</small></label>
              <input value={metaTitle} onChange={e => setMetaTitle(e.target.value)} placeholder="Page SEO title" />
            </div>
            <div className="vz-field">
              <label>Meta Description <small className="vz-muted">({metaDescription.length} chars)</small></label>
              <textarea rows={3} value={metaDescription} onChange={e => setMetaDescription(e.target.value)} placeholder="Page SEO description" />
            </div>
          </div>

          <div className="vz-modal-foot">
            <button type="button" className="vz-btn-soft" onClick={onClose}>Cancel</button>
            <button type="submit" className="vz-btn-teal" style={{ width: 'auto' }} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditCategoryModal({ category, override, saving, onClose, onSave }) {
  const defaultMetaTitle = `Best ${category.name} AI Tools: Compare Features and Pricing`;
  const defaultMetaDesc = `Explore ${category.name.toLowerCase()} AI tools. Compare pricing, features, free options and suitability for common ${category.name.toLowerCase()} tasks.`;

  const [name, setName] = useState(override?.name || category.name || '');
  const [description, setDescription] = useState(override?.description || category.description || '');
  const [metaTitle, setMetaTitle] = useState(override?.meta_title || defaultMetaTitle);
  const [metaDescription, setMetaDescription] = useState(override?.meta_description || defaultMetaDesc);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      categoryId: category.id,
      name,
      description,
      metaTitle,
      metaDescription
    });
  };

  return (
    <div className="vz-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="edit-cat-title">
      <div className="vz-modal">
        <div className="vz-modal-head">
          <div>
            <h2 id="edit-cat-title">Edit Category: {category.name}</h2>
            <small className="vz-muted">Update category content, Meta Title, and Meta Description</small>
          </div>
          <button type="button" className="vz-icon-btn" onClick={onClose} aria-label="Close modal"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="vz-modal-body">
          <div className="vz-field">
            <label>Category Name</label>
            <input value={name} onChange={e => setName(e.target.value)} required />
          </div>

          <div className="vz-field">
            <label>Category Content / Description</label>
            <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} />
          </div>

          <div className="vz-seo-box">
            <span className="vz-seo-tag">SEO Metadata</span>
            <div className="vz-field">
              <label>Meta Title <small className="vz-muted">({metaTitle.length} chars)</small></label>
              <input value={metaTitle} onChange={e => setMetaTitle(e.target.value)} placeholder="Category SEO title" />
            </div>
            <div className="vz-field">
              <label>Meta Description <small className="vz-muted">({metaDescription.length} chars)</small></label>
              <textarea rows={3} value={metaDescription} onChange={e => setMetaDescription(e.target.value)} placeholder="Category SEO description" />
            </div>
          </div>

          <div className="vz-modal-foot">
            <button type="button" className="vz-btn-soft" onClick={onClose}>Cancel</button>
            <button type="submit" className="vz-btn-teal" style={{ width: 'auto' }} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SubmissionsView({ submissions, updateSubmission }) {
  const [search, setSearch] = useState('');
  const filtered = useMemo(
    () => submissions.filter(s => `${s.tool_name || s.name || ''} ${s.primary_category || s.category || ''} ${s.founder_email || ''}`.toLowerCase().includes(search.toLowerCase())),
    [submissions, search]
  );

  return (
    <div className="vz-card">
      <div className="vz-toolbar">
        <div className="vz-search">
          <Search size={15} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search submissions..." />
        </div>
        <span className="vz-muted">{filtered.length} submissions</span>
      </div>

      {filtered.length === 0 ? (
        <div className="vz-empty"><Inbox size={30} /><h3>No submissions yet</h3><p>Tools submitted via /submit/new appear here.</p></div>
      ) : (
        <div className="vz-table-wrap">
          <table className="vz-table">
            <thead><tr><th>Tool Name</th><th>Category</th><th>Plan</th><th>Founder</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td><strong>{item.tool_name || item.name}</strong><small className="vz-muted-block">{item.website_url}</small></td>
                  <td>{item.primary_category || item.category}</td>
                  <td>{item.selected_plan || 'Free'}</td>
                  <td>{item.founder_email || '—'}</td>
                  <td><StatusBadge value={item.status} /></td>
                  <td>
                    <select className="vz-select vz-select-sm" value={item.status} onChange={e => updateSubmission(item.id, e.target.value)}>
                      <option value="Pending review">Pending review</option>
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
        <span className="vz-muted">{filtered.length} users</span>
      </div>
      {filtered.length === 0 ? (
        <div className="vz-empty"><Users size={30} /><h3>No users found</h3><p>Registered accounts appear here.</p></div>
      ) : (
        <div className="vz-table-wrap">
          <table className="vz-table">
            <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th></tr></thead>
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

function MessagesView({ messages }) {
  return (
    <div className="vz-card">
      <div className="vz-toolbar">
        <strong>Contact Inquiries ({messages.length})</strong>
        <span className="vz-muted">Submitted via /contact</span>
      </div>
      {messages.length === 0 ? (
        <div className="vz-empty"><Mail size={30} /><h3>No contact messages yet</h3><p>Messages submitted on the website appear here.</p></div>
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
  else if (['pending', 'pending review', 'needs review'].includes(norm)) cls = 'warning';
  else if (['offline', 'rejected'].includes(norm)) cls = 'danger';
  return <span className={`vz-badge ${cls}`}>{value}</span>;
}
