import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Inbox, Wrench, FolderTree, Users, CreditCard,
  Search, ExternalLink, CheckCircle2, Clock3, Lock, Pencil,
  ShieldCheck, BadgeDollarSign, ChevronRight, Mail, LogOut, Moon, Sun, X, MoreHorizontal
} from 'lucide-react';
import { tools, categories, founderPricingPlans } from '../data/mockData';
import { apiFetch, getLocalSession, setLocalSession } from '../utils/api';
import { MAIN_SITE_URL } from '../utils/adminHost';
import { clearCatalogOverridesCache } from '../utils/catalogOverrides';

const navItems = [
  ['Overview', LayoutDashboard],
  ['Tools', Wrench],
  ['Categories', FolderTree],
  ['Submissions', Inbox],
  ['Messages', Mail],
  ['Users & Founders', Users],
  ['Plans & Payments', CreditCard]
];

export default function AdminPage() {
  const [active, setActive] = useState('Overview');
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
  const [isDark, setIsDark] = useState(() => document.documentElement.getAttribute('data-theme') === 'dark');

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

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
  };

  const handleLogout = async () => {
    try { await apiFetch('/api/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    setLocalSession(null);
    window.location.href = '/login';
  };

  const notifyAction = (label) => setActionNotice(`${label} can be managed directly in Neon SQL or via /api/admin.`);

  if (loading) {
    return (
      <div className="page-wrapper container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading Admin workspace…</p>
      </div>
    );
  }

  if (authRequired) {
    return (
      <div className="page-wrapper container" style={{ maxWidth: '520px', paddingTop: '4rem' }}>
        <div className="glass-card" style={{ padding: '2.5rem', borderRadius: '20px', textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(99, 102, 241, 0.12)', color: 'var(--accent-primary)', display: 'grid', placeItems: 'center', margin: '0 auto 1rem' }}>
            <Lock size={22} />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Admin Access Required</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
            Sign in with an account that has <code>role = &apos;admin&apos;</code> in your Neon <code>users</code> table to manage tools, categories, and SEO metadata.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-primary">Sign in to Admin</Link>
            <a href={MAIN_SITE_URL} className="btn btn-secondary">Back to Website</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a href={MAIN_SITE_URL} className="admin-brand"><span>Online AI</span> Directory <small>Admin</small></a>
        <nav aria-label="Admin navigation">
          {navItems.map(([label, Icon]) => (
            <button
              type="button"
              key={label}
              className={active === label ? 'active' : ''}
              onClick={() => { setActive(label); setActionNotice(''); }}
            >
              <Icon size={17} />{label}
              {label === 'Messages' && messages.length > 0 && <span className="admin-nav-count">{messages.length}</span>}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-note">
          <ShieldCheck size={18} />
          <div>
            <strong>Connected to Neon</strong>
            <p>All content edits, SEO metadata, and flags sync live to PostgreSQL.</p>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-kicker">Online AI Tools Directory · Admin Portal</span>
            <h1>{active}</h1>
          </div>
          <div className="admin-topbar-actions">
            <a href={MAIN_SITE_URL} className="btn btn-secondary btn-sm"><ExternalLink size={14} /> Website</a>
            <button type="button" className="btn btn-secondary btn-sm" onClick={toggleTheme} aria-label="Toggle theme">
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              <LogOut size={14} /> Logout
            </button>
            <div className="admin-user">
              <div>{(sessionUser?.name || 'A').charAt(0).toUpperCase()}</div>
              <span>{sessionUser?.name || 'Admin'}</span>
            </div>
          </div>
        </header>

        {actionNotice && (
          <div className="admin-notice" role="status">
            <span>{actionNotice}</span>
            <button type="button" onClick={() => setActionNotice('')} aria-label="Dismiss notice">×</button>
          </div>
        )}

        {active === 'Overview' && (
          <>
            <section className="admin-stats">
              <Stat icon={Wrench} label="Published tools" value={Object.values(toolState).filter(s => s.published).length} detail={`${tools.length} total catalog items`} tone="purple" />
              <Stat icon={FolderTree} label="Categories" value={categories.length} detail={`${Object.keys(categoryOverrides).length} custom SEO overrides`} tone="blue" />
              <Stat icon={Clock3} label="Pending submissions" value={submissions.filter(s => s.status !== 'Approved' && s.status !== 'Rejected').length} detail={`${submissions.length} total submitted`} tone="amber" />
              <Stat icon={CheckCircle2} label="Users & Messages" value={`${usersList.length} / ${messages.length}`} detail="Registered users / inquiries" tone="green" />
            </section>
            <div className="admin-grid-two">
              <section className="admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2>Recent submissions</h2>
                    <p>Latest founder submissions stored in Neon PostgreSQL.</p>
                  </div>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActive('Submissions')}>
                    All submissions <ChevronRight size={14} />
                  </button>
                </div>
                <SubmissionsTable rows={submissions.slice(0, 5)} onUpdate={updateSubmission} compact />
              </section>
              <section className="admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2>Quick Content &amp; SEO</h2>
                    <p>Manage website copy &amp; meta tags</p>
                  </div>
                </div>
                <div className="admin-quick-links">
                  <button type="button" onClick={() => setActive('Tools')}>
                    <div><strong>Manage Tools &amp; Meta Tags</strong><small>{tools.length} tools · {Object.keys(toolOverrides).length} edited</small></div>
                    <ChevronRight size={16} />
                  </button>
                  <button type="button" onClick={() => setActive('Categories')}>
                    <div><strong>Manage Categories &amp; Meta Tags</strong><small>{categories.length} categories · {Object.keys(categoryOverrides).length} edited</small></div>
                    <ChevronRight size={16} />
                  </button>
                  <button type="button" onClick={() => setActive('Messages')}>
                    <div><strong>Review Contact Inquiries</strong><small>{messages.length} messages</small></div>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </section>
            </div>
          </>
        )}

        {active === 'Tools' && (
          <ToolsTableView
            states={toolState}
            overrides={toolOverrides}
            toggle={toggleTool}
            onEdit={setEditingTool}
          />
        )}

        {active === 'Categories' && (
          <CategoriesTableView
            overrides={categoryOverrides}
            onEdit={setEditingCategory}
          />
        )}

        {active === 'Submissions' && (
          <SubmissionsFullView rows={submissions} onUpdate={updateSubmission} />
        )}

        {active === 'Messages' && <MessagesAdmin rows={messages} />}
        {active === 'Users & Founders' && <UsersAdmin rows={usersList} />}
        {active === 'Plans & Payments' && <PlansAdmin onAction={notifyAction} />}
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

function ToolsTableView({ states, overrides, toggle, onEdit }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [pricingFilter, setPricingFilter] = useState('All');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState(null);

  const filtered = useMemo(() => {
    return tools.filter(t => {
      const ov = overrides[t.id];
      const name = ov?.name || t.name;
      const isLive = Boolean(states[t.id]?.published);
      if (statusFilter === 'LIVE' && !isLive) return false;
      if (statusFilter === 'OFFLINE' && isLive) return false;
      if (categoryFilter !== 'All' && t.categorySlug !== categoryFilter) return false;
      if (pricingFilter !== 'All' && t.pricing !== pricingFilter) return false;
      return `${name} ${t.category} ${ov?.meta_title || ''}`.toLowerCase().includes(query.toLowerCase());
    });
  }, [query, statusFilter, categoryFilter, pricingFilter, states, overrides]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Tools</h2>
          <p>Manage all tools, content, Meta Title, Meta Description, and LIVE/OFFLINE status.</p>
        </div>
        <label className="admin-entries-select">
          Show
          <select value={perPage} onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          entries
        </label>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search">
          <Search size={15} />
          <input value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} placeholder="Search Tools..." />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} aria-label="Filter by status">
          <option value="All">All Status</option>
          <option value="LIVE">LIVE</option>
          <option value="OFFLINE">OFFLINE</option>
        </select>
        <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setPage(1); }} aria-label="Filter by category">
          <option value="All">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <select value={pricingFilter} onChange={e => { setPricingFilter(e.target.value); setPage(1); }} aria-label="Filter by pricing">
          <option value="All">All Pricing</option>
          <option value="Free">Free</option>
          <option value="Freemium">Freemium</option>
          <option value="Free Trial">Free Trial</option>
          <option value="Paid">Paid</option>
        </select>
      </div>

      <div className="table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Logo</th>
              <th>Tool Name</th>
              <th>Category</th>
              <th>Pricing</th>
              <th>LIVE OR OFFLINE</th>
              <th>Verified</th>
              <th>Featured</th>
              <th>Meta Title</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(tool => {
              const ov = overrides[tool.id];
              const displayName = ov?.name || tool.name;
              const metaTitle = ov?.meta_title || `${displayName}: Features, Pricing and Alternatives`;
              const isLive = Boolean(states[tool.id]?.published);
              return (
                <tr key={tool.id}>
                  <td><img src={tool.logo} alt="" className="admin-table-logo" /></td>
                  <td><strong>{displayName}</strong></td>
                  <td>{tool.category}</td>
                  <td>{tool.pricing}</td>
                  <td>
                    <button type="button" className={`admin-status-text ${isLive ? 'is-live' : 'is-offline'}`} onClick={() => toggle(tool.id, 'published')}>
                      {isLive ? 'LIVE' : 'OFFLINE'}
                    </button>
                  </td>
                  <td>
                    <button type="button" className={`admin-toggle ${states[tool.id].verified ? 'on' : ''}`} onClick={() => toggle(tool.id, 'verified')} aria-label={`Toggle verified for ${displayName}`}><span /></button>
                  </td>
                  <td>
                    <button type="button" className={`admin-toggle ${states[tool.id].featured ? 'on' : ''}`} onClick={() => toggle(tool.id, 'featured')} aria-label={`Toggle featured for ${displayName}`}><span /></button>
                  </td>
                  <td className="admin-meta-cell" title={metaTitle}>{metaTitle}</td>
                  <td>
                    <div className="admin-action-wrap">
                      <button type="button" className="admin-dots-btn" onClick={() => setOpenMenuId(openMenuId === tool.id ? null : tool.id)} aria-label={`Actions for ${displayName}`}>
                        <MoreHorizontal size={16} />
                      </button>
                      {openMenuId === tool.id && (
                        <div className="admin-action-menu">
                          <button type="button" onClick={() => { setOpenMenuId(null); onEdit(tool); }}>
                            <Pencil size={13} /> Edit Content &amp; SEO
                          </button>
                          <button type="button" onClick={() => { setOpenMenuId(null); toggle(tool.id, 'published'); }}>
                            <CheckCircle2 size={13} /> {isLive ? 'Set Offline' : 'Set Live'}
                          </button>
                          <a href={`${MAIN_SITE_URL}/tool/${tool.slug}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpenMenuId(null)}>
                            <ExternalLink size={13} /> View Live Page
                          </a>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="admin-pagination">
        <span>Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> · Showing {rows.length} of {filtered.length} entries</span>
        <div className="admin-page-btns">
          <button type="button" disabled={safePage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>&lt;</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
            <button type="button" key={n} className={n === safePage ? 'active' : ''} onClick={() => setPage(n)}>{n}</button>
          ))}
          <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>&gt;</button>
        </div>
      </div>
    </section>
  );
}

function CategoriesTableView({ overrides, onEdit }) {
  const [query, setQuery] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);

  const filtered = useMemo(() => {
    return categories.filter(c => {
      const ov = overrides[c.id];
      const name = ov?.name || c.name;
      const desc = ov?.description || c.description;
      return `${name} ${desc} ${ov?.meta_title || ''}`.toLowerCase().includes(query.toLowerCase());
    });
  }, [query, overrides]);

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Categories</h2>
          <p>Edit category name, description, Meta Title, and Meta Description.</p>
        </div>
        <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{filtered.length} categories</span>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search">
          <Search size={15} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search Category..." />
        </div>
      </div>

      <div className="table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Category Name</th>
              <th>Tool Count</th>
              <th>Description</th>
              <th>Meta Title</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(row => {
              const ov = overrides[row.id];
              const name = ov?.name || row.name;
              const desc = ov?.description || row.description;
              const metaTitle = ov?.meta_title || `Best ${name} AI Tools: Compare Features and Pricing`;
              return (
                <tr key={row.id}>
                  <td><strong>{name}</strong></td>
                  <td>{tools.filter(t => t.categorySlug === row.slug).length}</td>
                  <td className="admin-meta-cell" title={desc}>{desc}</td>
                  <td className="admin-meta-cell" title={metaTitle}>{metaTitle}</td>
                  <td><span className="admin-status-text is-live">ACTIVE</span></td>
                  <td>
                    <div className="admin-action-wrap">
                      <button type="button" className="admin-dots-btn" onClick={() => setOpenMenuId(openMenuId === row.id ? null : row.id)} aria-label={`Actions for ${name}`}>
                        <MoreHorizontal size={16} />
                      </button>
                      {openMenuId === row.id && (
                        <div className="admin-action-menu">
                          <button type="button" onClick={() => { setOpenMenuId(null); onEdit(row); }}>
                            <Pencil size={13} /> Edit Content &amp; SEO
                          </button>
                          <a href={`${MAIN_SITE_URL}/categories/${row.slug}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpenMenuId(null)}>
                            <ExternalLink size={13} /> View Category
                          </a>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SubmissionsFullView({ rows, onUpdate }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return rows.filter(item => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      return `${item.tool_name || ''} ${item.primary_category || ''} ${item.founder_email || ''}`.toLowerCase().includes(query.toLowerCase());
    });
  }, [rows, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>User Tools / Submissions</h2>
          <p>Approve, reject, or review founder tool submissions.</p>
        </div>
        <label className="admin-entries-select">
          Show
          <select value={perPage} onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          entries
        </label>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search">
          <Search size={15} />
          <input value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} placeholder="Search Tools..." />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="All">All Status</option>
          <option value="Pending review">Pending review</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <SubmissionsTable rows={paged} onUpdate={onUpdate} />

      {filtered.length > 0 && (
        <div className="admin-pagination">
          <span>Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> · Showing {paged.length} of {filtered.length} entries</span>
          <div className="admin-page-btns">
            <button type="button" disabled={safePage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>&lt;</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button type="button" key={n} className={n === safePage ? 'active' : ''} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>&gt;</button>
          </div>
        </div>
      )}
    </section>
  );
}

function SubmissionsTable({ rows, onUpdate, compact = false }) {
  if (rows.length === 0) {
    return <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No submissions in Neon database yet.</p>;
  }
  return (
    <div className="table-scroll">
      <table className="admin-table">
        <thead>
          <tr><th>Tool Name</th><th>Category</th>{!compact && <th>Founder</th>}<th>Plan</th><th>Status</th>{!compact && <th>Created Date</th>}{!compact && <th>Action</th>}</tr>
        </thead>
        <tbody>
          {rows.map(item => (
            <tr key={item.id}>
              <td><strong>{item.tool_name}</strong><small>{item.website_url}</small></td>
              <td>{item.primary_category}</td>
              {!compact && <td>{item.founder_name}<small>{item.founder_email}</small></td>}
              <td>{item.selected_plan}</td>
              <td><Status value={item.status} /></td>
              {!compact && <td>{new Date(item.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>}
              {!compact && (
                <td>
                  <select value={item.status} onChange={e => onUpdate(item.id, e.target.value)} aria-label={`Status for ${item.tool_name}`}>
                    <option value="Pending review">Pending review</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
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
    onSave({ toolId: tool.id, name, tagline, shortDescription, fullDescription, metaTitle, metaDescription });
  };

  return (
    <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="edit-tool-modal-title">
      <div className="admin-modal">
        <div className="admin-modal-head">
          <div>
            <h2 id="edit-tool-modal-title">Edit Tool: {tool.name}</h2>
            <p>Manage public tool content, Meta Title, and Meta Description.</p>
          </div>
          <button type="button" className="admin-modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="admin-modal-body">
          <div className="admin-modal-grid">
            <label>
              <span>Tool Name</span>
              <input value={name} onChange={e => setName(e.target.value)} required />
            </label>
            <label>
              <span>Tagline</span>
              <input value={tagline} onChange={e => setTagline(e.target.value)} />
            </label>
          </div>
          <label>
            <span>Short Description</span>
            <textarea rows={2} value={shortDescription} onChange={e => setShortDescription(e.target.value)} />
          </label>
          <label>
            <span>Full Content / Description</span>
            <textarea rows={4} value={fullDescription} onChange={e => setFullDescription(e.target.value)} />
          </label>
          <div className="admin-seo-panel">
            <strong>SEO Metadata</strong>
            <label>
              <span>Meta Title ({metaTitle.length} chars)</span>
              <input value={metaTitle} onChange={e => setMetaTitle(e.target.value)} />
            </label>
            <label>
              <span>Meta Description ({metaDescription.length} chars)</span>
              <textarea rows={3} value={metaDescription} onChange={e => setMetaDescription(e.target.value)} />
            </label>
          </div>
          <div className="admin-modal-foot">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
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
    onSave({ categoryId: category.id, name, description, metaTitle, metaDescription });
  };

  return (
    <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="edit-cat-modal-title">
      <div className="admin-modal">
        <div className="admin-modal-head">
          <div>
            <h2 id="edit-cat-modal-title">Edit Category: {category.name}</h2>
            <p>Manage category content, Meta Title, and Meta Description.</p>
          </div>
          <button type="button" className="admin-modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="admin-modal-body">
          <label>
            <span>Category Name</span>
            <input value={name} onChange={e => setName(e.target.value)} required />
          </label>
          <label>
            <span>Category Content / Description</span>
            <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} />
          </label>
          <div className="admin-seo-panel">
            <strong>SEO Metadata</strong>
            <label>
              <span>Meta Title ({metaTitle.length} chars)</span>
              <input value={metaTitle} onChange={e => setMetaTitle(e.target.value)} />
            </label>
            <label>
              <span>Meta Description ({metaDescription.length} chars)</span>
              <textarea rows={3} value={metaDescription} onChange={e => setMetaDescription(e.target.value)} />
            </label>
          </div>
          <div className="admin-modal-foot">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MessagesAdmin({ rows }) {
  return (
    <section className="admin-card">
      <div className="admin-card-head"><div><h2>Contact inquiries</h2><p>Messages submitted via the public /contact form.</p></div></div>
      {rows.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No contact messages yet.</p>
      ) : (
        <div className="table-scroll">
          <table className="admin-table">
            <thead><tr><th>Sender</th><th>Subject</th><th>Message</th><th>Date</th></tr></thead>
            <tbody>
              {rows.map(m => (
                <tr key={m.id}>
                  <td><strong>{m.name}</strong><small>{m.email}</small></td>
                  <td>{m.subject}</td>
                  <td>{m.message}</td>
                  <td>{new Date(m.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function UsersAdmin({ rows }) {
  return (
    <section className="admin-card">
      <div className="admin-card-head"><div><h2>Users and founders</h2><p>Registered accounts stored in Neon PostgreSQL.</p></div></div>
      {rows.length === 0 ? (
        <div className="empty-admin"><Users size={32} /><h3>No registered users yet</h3><p>Users who sign up at /signup will appear here.</p></div>
      ) : (
        <div className="table-scroll">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
            <tbody>
              {rows.map(u => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td><span className="status-pill">{u.role}</span></td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function PlansAdmin({ onAction }) {
  return (
    <>
      <section className="admin-stats"><Stat icon={CreditCard} label="Payment gateway" value="Manual" detail="Connect Stripe/Razorpay webhook when ready" tone="amber" /><Stat icon={BadgeDollarSign} label="Plans configured" value={founderPricingPlans.length} detail="Active founder tiers" tone="green" /></section>
      <section className="admin-card"><div className="admin-card-head"><div><h2>Founder plans</h2><p>Published pricing configuration. Payment does not influence organic ranking.</p></div></div><div className="admin-taxonomy">{founderPricingPlans.map(plan => <div key={plan.id}><div><strong>{plan.name}</strong><p>{plan.description}</p></div><span>{plan.price} · {plan.period}</span><button type="button" className="btn btn-secondary btn-sm" onClick={() => onAction(`Managing "${plan.name}"`)}>Manage</button></div>)}</div></section>
    </>
  );
}

function Stat({ icon: Icon, label, value, detail, tone }) { return <div className="admin-stat"><div className={`admin-stat-icon ${tone}`}><Icon size={19} /></div><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></div>; }
function Status({ value }) { return <span className={`status-pill ${String(value || '').toLowerCase().replaceAll(' ', '-')}`}>{value}</span>; }
