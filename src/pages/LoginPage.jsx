import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import Button from '../components/common/Button';
import { apiFetch, setLocalSession } from '../utils/api';
import { setUserIdentity, trackEvent } from '../utils/analytics';
import { ADMIN_SITE_URL, isAdminHost } from '../utils/adminHost';

export default function LoginPage() {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawNext = searchParams.get('next') || '';
  const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';
  const adminPortal = isAdminHost();

  useEffect(() => {
    if (adminPortal) {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, [adminPortal]);

  const signIn = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') || '').trim().toLowerCase();
    const password = String(data.get('password') || '');

    try {
      const result = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      setLocalSession(result.user);
      setUserIdentity(result.user);
      trackEvent('login', {
        method: 'email',
        user_id: result.user?.id ? String(result.user.id) : undefined,
        user_role: result.user?.role || 'user'
      });
      if (isAdminHost()) {
        if (result.user?.role !== 'admin') {
          setError('Admin account required for admin.onlineaitoolsdirectory.com.');
          return;
        }
        navigate('/');
        return;
      }
      if (result.user?.role === 'admin') {
        window.location.href = ADMIN_SITE_URL;
        return;
      }
      navigate(safeNext);
    } catch (err) {
      setError(err.message || 'Email or password is incorrect.');
    } finally {
      setSubmitting(false);
    }
  };

  if (adminPortal) {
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
          <div className="vz-auth-card">
            <div className="vz-auth-card-head">
              <h1>Welcome Online AI Directory !</h1>
              <p>Please Sign in to continue</p>
            </div>
            <form onSubmit={signIn} className="vz-auth-form">
              {error && <p role="alert" className="vz-auth-error">{error}</p>}
              <div className="vz-auth-field">
                <label htmlFor="admin-email">Email</label>
                <input id="admin-email" name="email" type="email" required placeholder="admin@onlineaitoolsdirectory.com" />
              </div>
              <div className="vz-auth-field">
                <label htmlFor="admin-password">Password</label>
                <div className="vz-auth-pass-wrap">
                  <input id="admin-password" name="password" type={showPassword ? 'text' : 'password'} required placeholder="••••••••" />
                  <button type="button" className="vz-auth-eye" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <label className="vz-auth-remember">
                <input type="checkbox" defaultChecked />
                <span>Remember me</span>
              </label>
              <button type="submit" className="vz-btn-teal" disabled={submitting}>
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper container" style={{ maxWidth: '440px', paddingTop: '3.5rem' }}>
      <div className="glass-card" style={{ padding: '2.5rem', borderRadius: '24px', border: '1px solid var(--border-subtle)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <img src="/assets/brand-icon.png" alt="Best AI Tools Directory" style={{ width: '46px', height: '46px', borderRadius: '12px', objectFit: 'cover', margin: '0 auto 1rem', display: 'block' }} />
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>Welcome Back</h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Access your saved tools, collections, and founder portal.</p>
        </div>

        <form onSubmit={signIn} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {error && <p role="alert" style={{ color: '#e11d48', fontSize: '0.84rem', margin: 0 }}>{error}</p>}
          <div>
            <label style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Email Address</label>
            <input name="email" type="email" required placeholder="name@company.com" style={inputStyle} />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
              <label style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Password</label>
              <Link to="/forgot-password" style={{ fontSize: '0.75rem', color: 'var(--accent-primary)' }}>Forgot password?</Link>
            </div>
            <input name="password" type="password" required placeholder="••••••••" style={inputStyle} />
          </div>

          <Button type="submit" variant="primary" size="lg" disabled={submitting} style={{ width: '100%', marginTop: '0.5rem' }}>
            {submitting ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.84375rem', color: 'var(--text-secondary)' }}>
          Don't have an account? <Link to="/signup" style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>Create one free</Link>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  background: 'var(--bg-card)',
  border: '1px solid var(--border-medium)',
  borderRadius: '10px',
  padding: '0.625rem 0.875rem',
  color: 'var(--text-primary)',
  fontSize: '0.875rem',
  outline: 'none'
};
