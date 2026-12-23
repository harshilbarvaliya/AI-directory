import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Lock, Plus, Wrench } from 'lucide-react';
import { categories } from '../data/mockData';
import { apiFetch, getLocalSession } from '../utils/api';

function toSlug(name = '') {
  return String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const statusStyles = {
  Approved: { bg: 'rgba(16, 185, 129, 0.14)', color: '#059669', border: 'rgba(16, 185, 129, 0.35)' },
  Rejected: { bg: 'rgba(225, 29, 72, 0.1)', color: '#e11d48', border: 'rgba(225, 29, 72, 0.3)' },
  'Pending review': { bg: 'rgba(245, 158, 11, 0.14)', color: '#b45309', border: 'rgba(245, 158, 11, 0.35)' }
};

export default function MyToolsPage() {
  const [user, setUser] = useState(() => getLocalSession());
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    apiFetch('/api/auth/me')
      .then(async (authRes) => {
        if (cancelled) return;
        const currentUser = authRes?.user || null;
        setUser(currentUser);
        if (!currentUser) {
          setLoading(false);
          return;
        }
        const subRes = await apiFetch('/api/submissions?mine=1');
        if (!cancelled) {
          setRows(subRes?.submissions || []);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load your tools.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="route-loader" role="status" aria-live="polite" style={{ minHeight: '55vh' }}>
        <span className="route-loader-spinner" aria-hidden="true" />
        <span>Loading your tools…</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page-wrapper container" style={{ maxWidth: '520px', paddingTop: '3.5rem', paddingBottom: '4rem' }}>
        <div className="glass-card" style={{ padding: '2.5rem 2rem', borderRadius: '22px', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(99, 102, 241, 0.12)', color: 'var(--accent-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <Lock size={22} />
          </div>
          <h1 style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Login to View Your Tools
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
            Sign in to view the AI tools you submitted and track their review status.
          </p>
          <Link to="/login?next=%2Fmy-tools" className="btn btn-primary">
            Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper container" style={{ maxWidth: '960px' }}>
      <div className="page-hero" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>
            <Wrench size={14} /> My Submissions
          </div>
          <h1 className="page-hero-title" style={{ marginBottom: '0.35rem' }}>My Tool</h1>
          <p className="page-hero-desc" style={{ margin: 0 }}>
            Track all AI tools submitted with {user.email}.
          </p>
        </div>
        <Link to="/submit/new" className="btn btn-primary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Plus size={15} /> Submit New Tool
        </Link>
      </div>

      {error && (
        <div className="glass-card" style={{ padding: '1rem 1.25rem', borderRadius: '14px', color: '#e11d48', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem 2rem', borderRadius: '20px', textAlign: 'center', border: '1px solid var(--border-subtle)' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>No tools submitted yet</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
            Submit your first AI tool to get listed in the Online AI Tools Directory.
          </p>
          <Link to="/submit/new" className="btn btn-primary btn-sm">
            Submit AI Tool
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.9rem' }}>
          {rows.map((item) => {
            const st = statusStyles[item.status] || statusStyles['Pending review'];
            const toolSlug = toSlug(item.tool_name);
            const categoryName =
              categories.find(c => c.slug === item.primary_category || c.id === item.primary_category)?.name ||
              item.primary_category;
            return (
              <div
                key={item.id}
                className="glass-card"
                style={{
                  padding: '1.15rem 1.35rem',
                  borderRadius: '16px',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', minWidth: 0, flex: 1 }}>
                  {item.logo_url ? (
                    <img
                      src={item.logo_url}
                      alt={item.tool_name}
                      style={{ width: '44px', height: '44px', borderRadius: '10px', objectFit: 'cover', border: '1px solid var(--border-subtle)', flexShrink: 0 }}
                    />
                  ) : (
                    <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Wrench size={18} />
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{item.tool_name}</strong>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '0.18rem 0.55rem',
                          borderRadius: '999px',
                          background: st.bg,
                          color: st.color,
                          border: `1px solid ${st.border}`
                        }}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {categoryName} · {item.pricing_model} · {new Date(item.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                </div>

                {item.status === 'Approved' && toolSlug && (
                  <Link to={`/tool/${toolSlug}`} className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <ExternalLink size={14} /> View Live
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
