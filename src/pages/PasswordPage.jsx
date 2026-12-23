import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Button from '../components/common/Button';
import { apiFetch, getLocalSession, setLocalSession } from '../utils/api';

export default function PasswordPage() {
  const { pathname } = useLocation();
  const reset = pathname === '/reset-password';
  const [user, setUser] = useState(() => getLocalSession());
  const [checking, setChecking] = useState(reset);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!reset) return undefined;
    let cancelled = false;
    apiFetch('/api/auth/me')
      .then((res) => {
        if (!cancelled) {
          const u = res?.user || null;
          setUser(u);
          setLocalSession(u);
        }
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => { cancelled = true; };
  }, [reset]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) {
      return setError('New password must contain at least 6 characters.');
    }
    if (newPassword !== confirmPassword) {
      return setError('Passwords do not match. Please enter the same password in both fields.');
    }
    setSubmitting(true);
    try {
      await apiFetch('/api/auth/login', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      setSaved(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Unable to update password.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!reset) {
    return (
      <div className="page-wrapper container-narrow">
        <div className="page-hero">
          <h1 className="page-hero-title">Forgot Password</h1>
          <p className="page-hero-desc">
            Automated email password reset is not enabled yet. Contact our support team with your registered email address and we will reset your account password.
          </p>
        </div>
        <div className="simple-panel" style={{ maxWidth: 480, margin: '0 auto', display: 'grid', gap: '1rem', textAlign: 'center' }}>
          <Link to="/contact" className="btn btn-primary" style={{ color: '#ffffff' }}>Contact Support for Password Reset</Link>
          <Link to="/reset-password" style={{ fontSize: '0.875rem', color: 'var(--accent-primary)' }}>
            Already logged in? Change your password
          </Link>
          <Link to="/login" style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper container-narrow">
      <div className="page-hero">
        <h1 className="page-hero-title">Change Password</h1>
        <p className="page-hero-desc">Update the password for your signed-in account.</p>
      </div>
      <div className="simple-panel" style={{ maxWidth: 480, margin: '0 auto', display: 'grid', gap: '1rem' }}>
        {checking ? (
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Checking account session…</p>
        ) : !user ? (
          <>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Please log in first to change your password, or contact support if you forgot your password.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/login?next=%2Freset-password" className="btn btn-primary" style={{ color: '#ffffff' }}>Login</Link>
              <Link to="/contact" className="btn btn-secondary">Contact Support</Link>
            </div>
          </>
        ) : saved ? (
          <>
            <p role="status" style={{ margin: 0, color: '#059669', fontWeight: 600 }}>
              Your password has been updated successfully.
            </p>
            <Link to="/my-tools" className="btn btn-primary" style={{ color: '#ffffff' }}>Go to My Tool</Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
            {error && <p role="alert" style={{ color: '#e11d48', fontSize: '0.875rem', margin: 0 }}>{error}</p>}
            <label>
              Current password
              <div style={wrapStyle}>
                <input
                  type={showCurrent ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  style={fieldStyle}
                />
                <button type="button" onClick={() => setShowCurrent(v => !v)} aria-label={showCurrent ? 'Hide current password' : 'Show current password'} style={eyeBtnStyle}>
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            <label>
              New password
              <div style={wrapStyle}>
                <input
                  type={showNew ? 'text' : 'password'}
                  minLength={6}
                  required
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  style={fieldStyle}
                />
                <button type="button" onClick={() => setShowNew(v => !v)} aria-label={showNew ? 'Hide new password' : 'Show new password'} style={eyeBtnStyle}>
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            <label>
              Confirm new password
              <div style={wrapStyle}>
                <input
                  type={showConfirm ? 'text' : 'password'}
                  minLength={6}
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  style={fieldStyle}
                />
                <button type="button" onClick={() => setShowConfirm(v => !v)} aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'} style={eyeBtnStyle}>
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Updating...' : 'Update Password'}
            </Button>
            <Link to="/login">Back to login</Link>
          </form>
        )}
      </div>
    </div>
  );
}

const wrapStyle = {
  position: 'relative',
  marginTop: '0.35rem'
};

const fieldStyle = {
  display: 'block',
  width: '100%',
  padding: '0.75rem 2.5rem 0.75rem 0.75rem',
  borderRadius: '10px',
  border: '1px solid var(--border-medium)',
  background: 'var(--bg-card)',
  color: 'var(--text-primary)'
};

const eyeBtnStyle = {
  position: 'absolute',
  right: '0.65rem',
  top: '50%',
  transform: 'translateY(-50%)',
  background: 'transparent',
  border: 'none',
  color: 'var(--text-muted)',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0.2rem'
};
