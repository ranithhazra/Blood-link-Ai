import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { useBloodLink } from '../hooks/useSocket';
import { loginUser } from '../services/api';

export const Login = ({ onLogin, onNavigate }) => {
  const navigate = useNavigate();
  const { setCurrentRole } = useBloodLink();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fillDemoAccount = (demoEmail, demoRole) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const response = await loginUser({
        email,
        password
      });

      localStorage.setItem('bloodlink_token', response.token);
      localStorage.setItem('bloodlink_user', JSON.stringify(response.user));

      const actualRole = String(response.user.role || '')
        .toLowerCase()
        .replace('_', '');

      setCurrentRole(actualRole);

      if (onLogin) {
        onLogin(response.user);
      }

      if (actualRole === 'hospital') {
        navigate('/hospital');
      } else if (actualRole === 'bloodbank') {
        navigate('/bloodbank');
      } else if (actualRole === 'admin') {
        navigate('/admin');
      } else {
        navigate('/donor');
      }
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '960px', margin: 'var(--spacing-8) auto' }}>
      <div
        className="card auth-split-layout"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.15fr',
          padding: 0,
          borderRadius: 'var(--radius-2xl)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-xl)',
          border: '1px solid var(--color-border)'
        }}
      >
        {/* Left Side: Healthcare Brand Hero Banner */}
        <div
          className="auth-hero-banner"
          style={{
            background: 'linear-gradient(135deg, #102A56 0%, #1769FF 65%, #21C8D8 100%)',
            color: '#FFFFFF',
            padding: 'var(--spacing-10) var(--spacing-8)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', marginBottom: 'var(--spacing-6)' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fillOpacity="0.85" />
                </svg>
              </div>
              <span style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', fontFamily: 'var(--font-family-heading)' }}>
                BloodLink <span style={{ color: '#E0FAFC' }}>AI</span>
              </span>
            </div>

            <h2 style={{ fontSize: 'var(--font-size-2xl)', color: '#FFFFFF', lineHeight: 1.25, marginBottom: 'var(--spacing-4)' }}>
              Intelligent Transfusion Network
            </h2>

            <p style={{ fontSize: 'var(--font-size-sm)', color: 'rgba(255, 255, 255, 0.85)', lineHeight: 'var(--line-height-relaxed)' }}>
              Secure portal access for verified blood banks, trauma centers, and registered voluntary donors across India.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', marginTop: 'var(--spacing-8)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--font-size-xs)' }}>
              <span style={{ color: '#21C8D8' }}>✓</span> Real-Time WebSocket Notifications
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--font-size-xs)' }}>
              <span style={{ color: '#21C8D8' }}>✓</span> 90-Day Medical Cooldown Verification
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--font-size-xs)' }}>
              <span style={{ color: '#21C8D8' }}>✓</span> Multi-Role Authorization & Audit Trails
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div style={{ padding: 'var(--spacing-10) var(--spacing-8)', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ marginBottom: 'var(--spacing-6)' }}>
            <h2 style={{ fontSize: 'var(--font-size-2xl)', color: 'var(--color-navy)', letterSpacing: '-0.02em' }}>
              Welcome Back
            </h2>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Enter your credentials to access your healthcare portal.
            </p>
          </div>

          {/* Quick Fill Demo Accounts */}
          <div
            style={{
              padding: 'var(--spacing-3)',
              backgroundColor: 'var(--color-primary-50)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-primary-100)',
              marginBottom: 'var(--spacing-5)'
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-navy)', textTransform: 'uppercase', marginBottom: '6px' }}>
              ⚡ Quick Demo Logins:
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => fillDemoAccount('donor.demo@bloodlink.org', 'donor')}
                className="btn btn-secondary btn-sm"
                style={{ padding: '3px 8px', fontSize: '10px' }}
              >
                👤 Donor
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('hospital.demo@bloodlink.org', 'hospital')}
                className="btn btn-secondary btn-sm"
                style={{ padding: '3px 8px', fontSize: '10px' }}
              >
                🏥 Hospital
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('bloodbank.demo@bloodlink.org', 'bloodbank')}
                className="btn btn-secondary btn-sm"
                style={{ padding: '3px 8px', fontSize: '10px' }}
              >
                🏢 Blood Bank
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin.demo@bloodlink.org', 'admin')}
                className="btn btn-secondary btn-sm"
                style={{ padding: '3px 8px', fontSize: '10px' }}
              >
                🛡️ Admin
              </button>
            </div>
          </div>

          {error && (
            <div
              style={{
                color: 'var(--color-danger)',
                marginBottom: 'var(--spacing-4)',
                padding: 'var(--spacing-3)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-danger-bg)',
                border: '1px solid #FECACA',
                fontSize: 'var(--font-size-xs)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--spacing-4)'
            }}
          >
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="e.g. user@bloodlink.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              style={{
                marginTop: 'var(--spacing-2)',
                borderRadius: 'var(--radius-md)',
                width: '100%'
              }}
              disabled={loading}
            >
              {loading ? 'Authenticating...' : 'Sign In to Dashboard →'}
            </Button>
          </form>

          <div
            style={{
              marginTop: 'var(--spacing-6)',
              textAlign: 'center',
              fontSize: 'var(--font-size-xs)',
              color: 'var(--color-text-secondary)'
            }}
          >
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => {
                if (onNavigate) {
                  onNavigate('register');
                } else {
                  navigate('/register');
                }
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-primary)',
                fontWeight: 'var(--font-weight-bold)',
                cursor: 'pointer',
                fontFamily: 'var(--font-family-base)'
              }}
            >
              Register here
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
