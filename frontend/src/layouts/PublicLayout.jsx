import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';

export const PublicLayout = ({ children }) => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg-main)' }}>
      <Navbar />

      <main style={{ flex: 1, padding: 'var(--spacing-8) 0' }}>
        <div className="container">
          {children || <Outlet />}
        </div>
      </main>

      {/* Modern Healthcare Footer */}
      <footer
        id="about"
        style={{
          background: 'linear-gradient(180deg, #FFFFFF 0%, #F0F6FF 100%)',
          borderTop: '1px solid var(--color-border)',
          padding: 'var(--spacing-12) 0 var(--spacing-8)',
          marginTop: 'auto',
          fontSize: 'var(--font-size-sm)',
          color: 'var(--color-text-secondary)'
        }}
      >
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 'var(--spacing-8)',
            marginBottom: 'var(--spacing-8)'
          }}
        >
          {/* Brand & Mission */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', marginBottom: 'var(--spacing-3)' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--gradient-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF'
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fillOpacity="0.85" />
                </svg>
              </div>
              <strong style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-navy)', fontFamily: 'var(--font-family-heading)' }}>
                BloodLink <span style={{ color: 'var(--color-primary)' }}>AI</span>
              </strong>
            </div>

            <p style={{ fontSize: 'var(--font-size-xs)', lineHeight: 'var(--line-height-relaxed)', color: 'var(--color-text-secondary)' }}>
              Intelligent, real-time emergency blood coordination platform uniting voluntary donors, certified regional blood repositories, and accredited hospitals across India.
            </p>

            <div style={{ display: 'flex', gap: 'var(--spacing-2)', marginTop: 'var(--spacing-4)' }}>
              <span className="badge badge-success" style={{ fontSize: '10px' }}>✓ 24/7 Verified</span>
              <span className="badge badge-info" style={{ fontSize: '10px' }}>⚡ Sub-second Latency</span>
            </div>
          </div>

          {/* Direct Portals */}
          <div>
            <h4
              style={{
                fontSize: 'var(--font-size-xs)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: 'var(--spacing-4)',
                color: 'var(--color-navy)'
              }}
            >
              Direct Portals
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)', fontSize: 'var(--font-size-xs)' }}>
              <li><Link to="/search-blood" style={{ color: 'var(--color-text-secondary)' }}>🔍 Live Inventory Search</Link></li>
              <li><Link to="/donor" style={{ color: 'var(--color-text-secondary)' }}>🩸 Voluntary Donor Desk</Link></li>
              <li><Link to="/hospital" style={{ color: 'var(--color-text-secondary)' }}>🏥 Hospital Emergency Hub</Link></li>
              <li><Link to="/bloodbank" style={{ color: 'var(--color-text-secondary)' }}>🏢 Regional Blood Banks</Link></li>
            </ul>
          </div>

          {/* Quick Actions */}
          <div>
            <h4
              style={{
                fontSize: 'var(--font-size-xs)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: 'var(--spacing-4)',
                color: 'var(--color-navy)'
              }}
            >
              Quick Requisitions
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)', fontSize: 'var(--font-size-xs)' }}>
              <li><Link to="/login" style={{ color: 'var(--color-text-secondary)' }}>Sign In to Portal</Link></li>
              <li><Link to="/register" style={{ color: 'var(--color-text-secondary)' }}>Register New Account</Link></li>
              <li><Link to="/search-blood" style={{ color: 'var(--color-text-secondary)' }}>Check Local Blood Stock</Link></li>
              <li><Link to="/notifications" style={{ color: 'var(--color-text-secondary)' }}>Emergency Broadcast Alerts</Link></li>
            </ul>
          </div>

          {/* Emergency & Helpline Notice */}
          <div>
            <h4
              style={{
                fontSize: 'var(--font-size-xs)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: 'var(--spacing-4)',
                color: 'var(--color-emergency)'
              }}
            >
              Emergency Helpline
            </h4>
            <p style={{ fontSize: 'var(--font-size-xs)', lineHeight: 'var(--line-height-relaxed)', marginBottom: 'var(--spacing-3)' }}>
              National Emergency Service: <strong style={{ color: 'var(--color-navy)' }}>108 / 102</strong><br />
              BloodLink Toll-Free: <strong style={{ color: 'var(--color-primary)' }}>1800-BLOOD-LINK</strong>
            </p>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
              All donations subject to 90-day medical interval cooldown.
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className="container"
          style={{
            borderTop: '1px solid var(--color-border)',
            paddingTop: 'var(--spacing-4)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 'var(--spacing-2)',
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-text-muted)'
          }}
        >
          <div>
            © {new Date().getFullYear()} BloodLink AI Healthcare Systems. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: 'var(--spacing-4)' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Clinical Protocols</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
