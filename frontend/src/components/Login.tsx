import React, { useState } from 'react';
import api from '../api';
import { getTheme } from '../theme';

interface Props { darkMode: boolean; onLogin: () => void; }

export default function Login({ darkMode, onLogin }: Props) {
  const t = getTheme(darkMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await api.post('/api/auth/register', { email, password });
        setError('Registration successful. Please log in.');
        setIsRegister(false);
        return;
      }
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);
      const res = await api.post('/api/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      localStorage.setItem('token', res.data.access_token);
      onLogin();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Something went wrong');
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', borderRadius: 6,
    border: `1px solid ${t.inputBorder}`, backgroundColor: t.inputBg,
    color: t.text, fontSize: 14, outline: 'none',
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', backgroundColor: t.bg }}>
      <div style={{ width: 380, padding: 32, borderRadius: 12,
                    backgroundColor: t.card, border: `1px solid ${t.border}`,
                    boxShadow: `0 4px 24px ${t.shadow}` }}>
        <h1 style={{ color: t.text, fontSize: 24, marginBottom: 4 }}>
          ValuationReport
        </h1>
        <p style={{ color: t.textMuted, fontSize: 13, marginBottom: 24 }}>
          SaaS Company Valuation Tool
        </p>

        {error && (
          <div style={{ padding: '8px 12px', borderRadius: 6, marginBottom: 16, fontSize: 13,
                        backgroundColor: error.includes('successful') ? t.successSubtle : t.dangerSubtle,
                        color: error.includes('successful') ? t.success : t.danger }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label style={{ color: t.textSecondary, fontSize: 12, display: 'block', marginBottom: 4 }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                   required style={inputStyle} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ color: t.textSecondary, fontSize: 12, display: 'block', marginBottom: 4 }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                   required minLength={8} style={inputStyle} />
          </div>
          <button type="submit" style={{
            width: '100%', padding: '10px 0', borderRadius: 6, border: 'none',
            backgroundColor: t.primary, color: '#fff', fontSize: 14,
            fontWeight: 600, cursor: 'pointer',
          }}>
            {isRegister ? 'Register' : 'Log In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: t.textMuted }}>
          <span onClick={() => { setIsRegister(!isRegister); setError(''); }}
                style={{ color: t.primary, cursor: 'pointer' }}>
            {isRegister ? 'Back to login' : 'Create account'}
          </span>
        </p>
      </div>
    </div>
  );
}
