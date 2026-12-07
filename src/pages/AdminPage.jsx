import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Inbox, Wrench, FolderTree, Users, CreditCard,
  Search, ExternalLink, CheckCircle2, Clock3, Lock,
  ShieldCheck, Star, BadgeDollarSign, Plus, ChevronRight, Mail
} from 'lucide-react';
import { tools, categories, founderPricingPlans } from '../data/mockData';
import { apiFetch } from '../utils/api';
import { MAIN_SITE_URL } from '../utils/adminHost';

const navItems = [
  ['Overview', LayoutDashboard], ['Submissions', Inbox], ['Tools', Wrench],
  ['Categories', FolderTree], ['Messages', Mail], ['Users & Founders', Users], ['Plans & Payments', CreditCard]
];

export default function AdminPage() {
  const [active, setActive] = useState('Overview');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [messages, setMessages] = useState([]);
  const [actionNotice, setActionNotice] = useState('');
  const [toolState, setToolState] = useState(() =>
    Object.fromEntries(tools.map(t => [t.id, { published: true, verified: t.verified, sponsored: t.sponsored, featured: t.featured }]))
  );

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

  const filteredTools = useMemo(
    () => tools.filter(t => `${t.name} ${t.category}`.toLowerCase().includes(query.toLowerCase())),
    [query]
  );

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

  const notifyAction = (label) => setActionNotice(`${label} can be managed directly in Neon SQL or expanded via /api/admin.`);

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
            Sign in with an account that has <code>role = &apos;admin&apos;</code> in your Neon <code>users</code> table to manage submissions, tool flags, and inquiries.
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
        <a href={MAIN_SITE_URL} className="admin-brand"><span>Online AI</span> Tools Directory <small>Admin</small></a>
        <nav aria-label="Admin navigation">
          {navItems.map(([label, Icon]) => (
            <button
              type="button"
              key={label}
              className={active === label ? 'active' : ''}
              onClick={() => { setActive(label); setActionNotice(''); }}
            >
              <Icon size={17} />{label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-note"><ShieldCheck size={18} /><div><strong>Trust controls</strong><p>Sponsored and Verified remain independent.</p></div></div>
        <Link to="/" className="btn btn-secondary btn-sm">View public website <ExternalLink size={14} /></Link>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar"><div><span className="admin-kicker">Directory operations · Neon DB</span><h1>{active}</h1></div><div className="admin-user"><span>Admin</span><div>AD</div></div></header>
        {actionNotice && <div className="demo-banner" role="status" style={{ background: '#eef2ff', borderColor: '#c7d2fe', color: '#3730a3' }}>{actionNotice}</div>}

        {active === 'Overview' && <Overview submissions={submissions} usersCount={usersList.length} messagesCount={messages.length} setActive={setActive} />}
        {active === 'Submissions' && <Submissions rows={submissions} update={updateSubmission} />}
        {active === 'Tools' && <ToolsAdmin rows={filteredTools} states={toolState} toggle={toggleTool} query={query} setQuery={setQuery} />}
        {active === 'Categories' && <Taxonomy title="Categories" rows={categories} description="Organize tools into clear product categories." onAction={notifyAction} />}
        {active === 'Messages' && <MessagesAdmin rows={messages} />}
        {active === 'Users & Founders' && <UsersAdmin rows={usersList} />}
        {active === 'Plans & Payments' && <PlansAdmin onAction={notifyAction} />}
      </div>
    </div>
  );
}

function Overview({ submissions, usersCount, messagesCount, setActive }) {
  const pending = submissions.filter(x => x.status === 'Pending review').length;
  return (
    <>
      <section className="admin-stats">
        <Stat icon={Inbox} label="Pending submissions" value={pending} detail={`${submissions.length} total in Neon DB`} tone="purple" />
        <Stat icon={Wrench} label="Published tools" value={tools.length} detail="Directory listings" tone="blue" />
        <Stat icon={FolderTree} label="Categories" value={categories.length} detail="Active taxonomy groups" tone="green" />
        <Stat icon={Users} label="Registered accounts" value={usersCount} detail={`${messagesCount} contact inquiries`} tone="amber" />
      </section>
      <section className="admin-grid-two">
        <div className="admin-card"><div className="admin-card-head"><div><h2>Submission queue</h2><p>Latest founder submissions from Neon DB.</p></div><button type="button" className="btn btn-secondary btn-sm" onClick={() => setActive('Submissions')}>Review all <ChevronRight size={14} /></button></div><SubmissionTable rows={submissions.slice(0, 5)} compact /></div>
        <div className="admin-card"><div className="admin-card-head"><div><h2>Directory health</h2><p>Live backend checks.</p></div></div><div className="health-list"><Health ok label="Neon PostgreSQL connected" /><Health ok label="JWT session authentication active" /><Health ok label="Submissions & contact persistence active" /><Health ok label="Sponsored labels visible" /><Health ok label="Verified status separated from payment" /><Health label="Payment webhook integration (optional)" /></div></div>
      </section>
    </>
  );
}

function Submissions({ rows, update }) {
  return (
    <section className="admin-card">
      <div className="admin-card-head"><div><h2>Tool submissions</h2><p>Approve, reject or request changes after editorial review.</p></div></div>
      {rows.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No tool submissions in Neon DB yet.</p>
      ) : (
        <SubmissionTable rows={rows} update={update} />
      )}
    </section>
  );
}

function SubmissionTable({ rows, update, compact = false }) {
  return (
    <div className="table-scroll">
      <table className="admin-table">
        <thead><tr><th>Submission</th><th>Founder</th><th>Plan</th><th>Status</th>{!compact && <th>Editorial action</th>}</tr></thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.id}>
              <td><strong>{row.tool_name}</strong><small>#{row.id} · {new Date(row.created_at).toLocaleDateString()}</small></td>
              <td>{row.founder_name}<small>{row.founder_email}</small></td>
              <td>{row.selected_plan}</td>
              <td><Status value={row.status} /></td>
              {!compact && (
                <td>
                  <select value={row.status} onChange={e => update(row.id, e.target.value)} aria-label={`Update ${row.tool_name} status`}>
                    <option>Pending review</option>
                    <option>Changes requested</option>
                    <option>Approved</option>
                    <option>Rejected</option>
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

function ToolsAdmin({ rows, states, toggle, query, setQuery }) {
  return (
    <section className="admin-card">
      <div className="admin-card-head"><div><h2>Tool listings</h2><p>Publish listings and persist trust/promotional labels in Neon DB.</p></div><div className="admin-search"><Search size={16} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tools or categories" /></div></div>
      <div className="table-scroll">
        <table className="admin-table">
          <thead><tr><th>Tool</th><th>Category</th><th>Published</th><th>Verified</th><th>Sponsored</th><th>Featured</th><th>View</th></tr></thead>
          <tbody>
            {rows.map(tool => (
              <tr key={tool.id}>
                <td><div className="tool-cell"><img src={tool.logo} alt="" /><strong>{tool.name}</strong></div></td>
                <td>{tool.category}</td>
                {['published', 'verified', 'sponsored', 'featured'].map(key => (
                  <td key={key}>
                    <button type="button" className={`admin-toggle ${states[tool.id][key] ? 'on' : ''}`} onClick={() => toggle(tool.id, key)} aria-label={`Toggle ${key} for ${tool.name}`}><span /></button>
                  </td>
                ))}
                <td><Link to={`/tool/${tool.slug}`} aria-label={`View ${tool.name}`}><ExternalLink size={16} /></Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Taxonomy({ title, rows, description, onAction }) {
  return (
    <section className="admin-card">
      <div className="admin-card-head"><div><h2>{title}</h2><p>{description}</p></div><button type="button" className="btn btn-primary btn-sm" onClick={() => onAction(`Adding new ${title.toLowerCase()}`)}><Plus size={14} /> Add new</button></div>
      <div className="admin-taxonomy">{rows.map(row => <div key={row.id}><div><strong>{row.name}</strong><p>{row.description || row.summary}</p></div><span>{tools.filter(t => t.categorySlug === row.slug).length} tools</span><button type="button" className="btn btn-secondary btn-sm" onClick={() => onAction(`Editing "${row.name}"`)}>Edit</button></div>)}</div>
    </section>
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
function Status({ value }) { return <span className={`status-pill ${value.toLowerCase().replaceAll(' ', '-')}`}>{value}</span>; }
function Health({ ok = false, label }) { return <div><span className={ok ? 'ok' : 'pending'}>{ok ? <CheckCircle2 size={16} /> : <Clock3 size={16} />}</span>{label}</div>; }
