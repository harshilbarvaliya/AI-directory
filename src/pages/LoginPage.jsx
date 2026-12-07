import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import Button from '../components/common/Button';
import { apiFetch, setLocalSession } from '../utils/api';
import { ADMIN_SITE_URL, isAdminHost } from '../utils/adminHost';

export default function LoginPage() {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const adminPortal = isAdminHost();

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
      navigate('/categories');
    } catch (err) {
      setError(err.message || 'Email or password is incorrect.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper container" style={{ maxWidth: '440px', paddingTop: '3.5rem' }}>
      <div className="glass-card" style={{ padding: '2.5rem', borderRadius: '24px', border: '1px solid var(--border-subtle)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', margin: '0 auto 1rem' }}>
            <Sparkles size={22} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
            {adminPortal ? 'Admin Portal' : 'Welcome Back'}
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            {adminPortal ? 'Sign in with your admin account to manage content and SEO.' : 'Access your saved tools, collections, and founder portal.'}
          </p>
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
