import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import Button from '../components/common/Button';
import { apiFetch, setLocalSession } from '../utils/api';
import { setUserIdentity, trackEvent } from '../utils/analytics';

export default function SignUpPage() {
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawNext = searchParams.get('next') || '';
  const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';

  const createAccount = async (event) => {
    event.preventDefault();
    setError('');
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim().toLowerCase();
    const password = String(data.get('password') || '');
    if (password.length < 6) return setError('Password must contain at least 6 characters.');

    setSubmitting(true);
    try {
      const result = await apiFetch('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role })
      });
      setLocalSession(result.user);
      setUserIdentity(result.user);
      trackEvent('sign_up', {
        method: 'email',
        user_id: result.user?.id ? String(result.user.id) : undefined,
        user_role: result.user?.role || role
      });
      navigate(safeNext);
    } catch (err) {
      setError(err.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper container" style={{ maxWidth: '480px', paddingTop: '3rem' }}>
      <div className="glass-card" style={{ padding: '2.5rem', borderRadius: '24px', border: '1px solid var(--border-subtle)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', margin: '0 auto 1rem' }}>
            <Sparkles size={22} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.35rem' }}>Create Your Account</h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Join Online AI Tools Directory to save tools, track stacks, or list products.</p>
        </div>

        {/* Role Selector */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.5rem', background: 'var(--bg-elevated)', padding: '0.3rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
          <button
            type="button"
            onClick={() => setRole('user')}
            style={{
              padding: '0.5rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.8125rem',
              fontWeight: '600',
              cursor: 'pointer',
              background: role === 'user' ? 'var(--accent-primary)' : 'transparent',
              color: role === 'user' ? '#ffffff' : 'var(--text-secondary)'
            }}
          >
            I'm an AI User / Explorer
          </button>
          <button
            type="button"
            onClick={() => setRole('founder')}
            style={{
              padding: '0.5rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.8125rem',
              fontWeight: '600',
              cursor: 'pointer',
              background: role === 'founder' ? 'var(--accent-primary)' : 'transparent',
              color: role === 'founder' ? '#ffffff' : 'var(--text-secondary)'
            }}
          >
            I'm a Tool Founder
          </button>
        </div>

        <form onSubmit={createAccount} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {error && <p role="alert" style={{ color: '#e11d48', fontSize: '0.84rem', margin: 0 }}>{error}</p>}
          <div>
            <label style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Full Name</label>
            <input name="name" type="text" required placeholder="Alex Mercer" style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Email Address</label>
            <input name="email" type="email" required placeholder="alex@company.com" style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Password</label>
            <input name="password" type="password" minLength={6} required placeholder="••••••••" style={inputStyle} />
          </div>

          <Button type="submit" variant="primary" size="lg" disabled={submitting} style={{ width: '100%', marginTop: '0.5rem' }}>
            {submitting ? 'Creating Account...' : 'Create Free Account'}
          </Button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.84375rem', color: 'var(--text-secondary)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>Log In</Link>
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
