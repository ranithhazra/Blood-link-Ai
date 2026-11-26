import React, { useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import Button from './Button';
import { useBloodLink } from '../../hooks/useSocket';

export const Navbar = () => {
  const { currentRole, notifications } = useBloodLink();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const isPublic =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/search-blood' ||
    location.pathname === '/search';

  const getStoredRole = () => {
    try {
      const storedUser = localStorage.getItem('bloodlink_user');
      if (!storedUser) return '';
      const user = JSON.parse(storedUser);
      return String(user?.role || '').toLowerCase().replace('_', '');
    } catch {
      return '';
    }
  };

  const role = getStoredRole() || String(currentRole || '').toLowerCase().replace('_', '');

  const handleLogout = () => {
    localStorage.removeItem('bloodlink_token');
    localStorage.removeItem('bloodlink_user');
    window.location.href = '/login';
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const renderNavLinks = () => {
    if (isPublic) {
      return (
        <>
          <NavLink
            to="/search-blood"
            className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            <span style={{ fontSize: '1rem', marginRight: '6px' }}>🔍</span>
            Find Blood
          </NavLink>

          <a
            href="#about"
            className="navbar-pill"
            onClick={(e) => {
              e.preventDefault();
              closeMobileMenu();
              navigate('/');
              setTimeout(() => {
                const el = document.getElementById('how-it-works') || document.getElementById('about');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
          >
            How It Works
          </a>

          <a
            href="#impact"
            className="navbar-pill"
            onClick={(e) => {
              e.preventDefault();
              closeMobileMenu();
              navigate('/');
              setTimeout(() => {
                const el = document.getElementById('live-stats') || document.getElementById('impact');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
          >
            Network Stats
          </a>
        </>
      );
    }

    if (role === 'hospital') {
      return (
        <>
          <NavLink
            to="/hospital"
            end
            className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Hospital Hub
          </NavLink>

          <NavLink
            to="/hospital/create-request"
            className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            <span style={{ color: 'var(--color-emergency)', marginRight: '4px' }}>●</span>
            Create Request
          </NavLink>

          <NavLink
            to="/hospital/requests"
            className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Requisitions
          </NavLink>

          <NavLink
            to="/search-blood"
            className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Find Blood
          </NavLink>

          <NavLink
            to="/notifications"
            className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Alerts
            {unreadCount > 0 && (
              <span className="badge badge-danger" style={{ fontSize: '10px', marginLeft: '6px', padding: '2px 6px' }}>
                {unreadCount}
              </span>
            )}
          </NavLink>
        </>
      );
    }

    if (role === 'bloodbank') {
      return (
        <>
          <NavLink
            to="/bloodbank"
            end
            className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Overview
          </NavLink>

          <NavLink
            to="/bloodbank/inventory"
            className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Stock Inventory
          </NavLink>

          <NavLink
            to="/bloodbank/requests"
            className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Dispatches
          </NavLink>

          <NavLink
            to="/search-blood"
            className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Network
          </NavLink>

          <NavLink
            to="/notifications"
            className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
            onClick={closeMobileMenu}
          >
            Alerts
            {unreadCount > 0 && (
              <span className="badge badge-danger" style={{ fontSize: '10px', marginLeft: '6px', padding: '2px 6px' }}>
                {unreadCount}
              </span>
            )}
          </NavLink>
        </>
      );
    }

    // Default: Donor
    return (
      <>
        <NavLink
          to="/donor"
          end
          className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
          onClick={closeMobileMenu}
        >
          Donor Dashboard
        </NavLink>

        <NavLink
          to="/donor/requests"
          className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
          onClick={closeMobileMenu}
        >
          <span style={{ color: 'var(--color-emergency)', marginRight: '4px' }}>●</span>
          Emergency Requests
        </NavLink>

        <NavLink
          to="/donor/history"
          className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
          onClick={closeMobileMenu}
        >
          History
        </NavLink>

        <NavLink
          to="/search-blood"
          className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
          onClick={closeMobileMenu}
        >
          Find Blood
        </NavLink>

        <NavLink
          to="/notifications"
          className={({ isActive }) => `navbar-pill ${isActive ? 'active' : ''}`}
          onClick={closeMobileMenu}
        >
          Alerts
          {unreadCount > 0 && (
            <span className="badge badge-danger" style={{ fontSize: '10px', marginLeft: '6px', padding: '2px 6px' }}>
              {unreadCount}
            </span>
          )}
        </NavLink>
      </>
    );
  };

  const getRoleBadge = () => {
    if (!role) return null;
    let label = 'Donor';
    let badgeClass = 'badge-primary';
    if (role === 'hospital') { label = 'Hospital Desk'; badgeClass = 'badge-info'; }
    else if (role === 'bloodbank') { label = 'Blood Bank'; badgeClass = 'badge-success'; }
    else if (role === 'admin') { label = 'Admin'; badgeClass = 'badge-navy'; }
    return <span className={`badge ${badgeClass}`} style={{ fontSize: '11px', textTransform: 'uppercase' }}>{label}</span>;
  };

  return (
    <header
      className="navbar"
      style={{
        height: 'var(--navbar-height)',
        backgroundColor: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--spacing-6)',
        position: 'sticky',
        top: 0,
        zIndex: 'var(--z-fixed)',
        boxShadow: 'var(--shadow-xs)'
      }}
    >
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)' }}>
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-2)',
            textDecoration: 'none'
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, #1769FF 0%, #21C8D8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(23, 105, 255, 0.3)',
              color: '#FFFFFF'
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fillOpacity="0.85" />
              <path d="M12 12v4m-2-2h4" stroke="#FFFFFF" strokeWidth="2" />
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  fontFamily: 'var(--font-family-heading)',
                  fontWeight: 'var(--font-weight-extrabold)',
                  fontSize: 'var(--font-size-xl)',
                  color: 'var(--color-navy)',
                  letterSpacing: '-0.03em',
                  lineHeight: 1
                }}
              >
                BloodLink
              </span>
              <span
                style={{
                  background: 'linear-gradient(135deg, #1769FF, #21C8D8)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontFamily: 'var(--font-family-heading)',
                  fontWeight: '800',
                  fontSize: '11px',
                  letterSpacing: '0.05em',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  border: '1px solid rgba(23, 105, 255, 0.25)',
                  backgroundClip: 'text'
                }}
              >
                AI
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Desktop Navigation */}
      <nav
        className="hide-sm"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--spacing-2)',
          background: 'rgba(240, 246, 255, 0.65)',
          padding: '4px',
          borderRadius: 'var(--radius-full)',
          border: '1px solid var(--color-border)'
        }}
      >
        {renderNavLinks()}
      </nav>

      {/* Action / Auth Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)' }}>
        {getRoleBadge()}

        {isPublic ? (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/login')}
              style={{ borderRadius: 'var(--radius-full)', padding: '0.45rem 1.1rem' }}
            >
              Sign In
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/register')}
              style={{ borderRadius: 'var(--radius-full)', padding: '0.45rem 1.25rem' }}
            >
              Get Started
            </Button>
          </>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            style={{ borderRadius: 'var(--radius-full)', padding: '0.4rem 1rem' }}
          >
            <span>🚪</span> Sign Out
          </Button>
        )}

        {/* Mobile Hamburger Button */}
        <button
          className="show-sm"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
          style={{
            background: 'var(--color-primary-50)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            fontSize: '1.25rem',
            cursor: 'pointer',
            padding: '6px 10px',
            color: 'var(--color-navy)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'var(--navbar-height)',
            left: 0,
            right: 0,
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-xl)',
            padding: 'var(--spacing-4)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--spacing-2)',
            zIndex: 'var(--z-overlay)',
            animation: 'fadeIn 0.2s ease-out'
          }}
        >
          {renderNavLinks()}
        </div>
      )}

      <style>{`
        .navbar-pill {
          font-family: var(--font-family-heading);
          font-size: var(--font-size-xs);
          font-weight: var(--font-weight-semibold);
          color: var(--color-text-secondary);
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          padding: 6px 14px;
          border-radius: var(--radius-full);
          transition: all var(--transition-fast);
        }

        .navbar-pill:hover {
          color: var(--color-primary);
          background-color: rgba(255, 255, 255, 0.85);
        }

        .navbar-pill.active {
          color: var(--color-primary);
          background-color: #FFFFFF;
          box-shadow: 0 2px 6px rgba(23, 105, 255, 0.12);
        }
      `}</style>
    </header>
  );
};

export default Navbar;
