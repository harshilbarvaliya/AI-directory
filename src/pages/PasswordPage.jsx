import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../components/common/Button';

export default function PasswordPage() {
  const { pathname } = useLocation();
  const reset = pathname === '/reset-password';
  const [sent, setSent] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (reset && newPassword !== confirmPassword) {
      setError('Passwords do not match. Please enter the same password in both fields.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <div className="page-wrapper container-narrow">
      <div className="page-hero">
        <h1 className="page-hero-title">{reset ? 'Set a new password' : 'Reset your password'}</h1>
        <p className="page-hero-desc">{reset ? 'Choose a strong password for your account.' : 'Enter your account email and we’ll send reset instructions.'}</p>
      </div>
      <form className="simple-panel" style={{ maxWidth: 480, margin: '0 auto', display: 'grid', gap: '1rem' }} onSubmit={handleSubmit}>
        {sent ? (
          <>
            <p role="status">{reset ? 'Password updated in this demo flow.' : 'If an account exists, reset instructions have been prepared.'}</p>
            <Button to="/login">Return to login</Button>
          </>
        ) : (
          <>
            {error && <p role="alert" style={{ color: '#e11d48', fontSize: '0.875rem', margin: 0 }}>{error}</p>}
            {!reset && (
              <label>
                Email address
                <input type="email" required style={fieldStyle} />
              </label>
            )}
            {reset && (
              <>
                <label>
                  New password
                  <input type="password" minLength={8} required value={newPassword} onChange={e => setNewPassword(e.target.value)} style={fieldStyle} />
                </label>
                <label>
                  Confirm password
                  <input type="password" minLength={8} required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={fieldStyle} />
                </label>
              </>
            )}
            <Button type="submit">{reset ? 'Update password' : 'Send reset instructions'}</Button>
            <Link to="/login">Back to login</Link>
          </>
        )}
      </form>
    </div>
  );
}

const fieldStyle = {
  display: 'block',
  width: '100%',
  padding: '0.75rem',
  marginTop: '0.35rem',
  borderRadius: '10px',
  border: '1px solid var(--border-medium)',
  background: 'var(--bg-card)',
  color: 'var(--text-primary)'
};
