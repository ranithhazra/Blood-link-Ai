import React from 'react';
import { NavLink } from 'react-router-dom';
import { useBloodLink } from '../../hooks/useSocket';

export const Sidebar = ({ isOpen = false, onClose }) => {
  const { currentRole, notifications } = useBloodLink();

  const unreadCount = notifications.filter((n) => !n.read).length;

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

  const getNavItems = () => {
    switch (role) {
      case 'admin':
        return [
          { to: '/admin', label: 'Administration Hub', icon: '🛡️', end: true },
          { to: '/search-blood', label: 'Blood Network Explorer', icon: '🔍' },
          { to: '/notifications', label: 'System Alerts', icon: '🔔', badge: unreadCount }
        ];
      case 'hospital':
        return [
          { to: '/hospital', label: 'Hospital Hub', icon: '🏥', end: true },
          { to: '/hospital/create-request', label: 'Broadcast Request', icon: '🚨' },
          { to: '/hospital/requests', label: 'Requisition Desk', icon: '📋' },
          { to: '/search-blood', label: 'Search Blood Banks', icon: '🔍' },
          { to: '/notifications', label: 'Alerts & Messages', icon: '🔔', badge: unreadCount }
        ];
      case 'bloodbank':
        return [
          { to: '/bloodbank', label: 'Depot Overview', icon: '📊', end: true },
          { to: '/bloodbank/inventory', label: 'Stock & Inventory', icon: '🩸' },
          { to: '/bloodbank/requests', label: 'Dispatches & Orders', icon: '🚚' },
          { to: '/bloodbank/camps', label: 'Donation Camps', icon: '📅' },
          { to: '/search-blood', label: 'Network Search', icon: '🔍' },
          { to: '/notifications', label: 'Alerts', icon: '🔔', badge: unreadCount },
          { to: '/bloodbank/profile', label: 'Depot Profile', icon: '🏢' }
        ];
      case 'donor':
      default:
        return [
          { to: '/donor', label: 'Donor Overview', icon: '📊', end: true },
          { to: '/donor/requests', label: 'Emergency Requests', icon: '🚨' },
          { to: '/donor/history', label: 'Donation History', icon: '📜' },
          { to: '/donor/appointments', label: 'Camps & Drives', icon: '📅' },
          { to: '/search-blood', label: 'Find Blood Depot', icon: '🔍' },
          { to: '/notifications', label: 'Alerts & Matches', icon: '🔔', badge: unreadCount },
          { to: '/donor/profile', label: 'Medical Profile', icon: '👤' }
        ];
    }
  };

  const navItems = getNavItems();

  const portalMeta = {
    admin: { name: 'Network Admin', tag: 'Privileged Control' },
    bloodbank: { name: 'Blood Bank Depot', tag: 'Certified Facility' },
    hospital: { name: 'Hospital Care Desk', tag: 'Emergency Desk' },
    donor: { name: 'Voluntary Donor Portal', tag: 'Life Saver Network' }
  }[role] || { name: 'Donor Portal', tag: 'Verified User' };

  return (
    <aside
      className={`sidebar ${isOpen ? 'open' : ''}`}
      style={{
        width: 'var(--sidebar-width)',
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid var(--color-border)',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: 'var(--spacing-6) var(--spacing-4)',
        gap: 'var(--spacing-2)',
        boxShadow: 'var(--shadow-xs)'
      }}
    >
      {/* Portal Badge Header */}
      <div
        style={{
          padding: 'var(--spacing-3) var(--spacing-3) var(--spacing-4)',
          borderBottom: '1px solid var(--color-border)',
          marginBottom: 'var(--spacing-2)'
        }}
      >
        <div
          style={{
            fontSize: '10px',
            textTransform: 'uppercase',
            color: 'var(--color-primary)',
            fontWeight: '700',
            letterSpacing: '0.08em'
          }}
        >
          {portalMeta.tag}
        </div>

        <div
          style={{
            fontSize: 'var(--font-size-base)',
            fontWeight: 'var(--font-weight-bold)',
            color: 'var(--color-navy)',
            marginTop: '2px',
            letterSpacing: '-0.01em'
          }}
        >
          {portalMeta.name}
        </div>
      </div>

      {/* Nav List */}
      <nav
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          flex: 1,
          overflowY: 'auto'
        }}
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span
              style={{
                fontSize: '1.2rem',
                lineHeight: 1,
                width: '24px',
                textAlign: 'center'
              }}
            >
              {item.icon}
            </span>

            <span style={{ flex: 1, letterSpacing: '-0.01em' }}>
              {item.label}
            </span>

            {item.badge > 0 && (
              <span
                className="badge badge-danger"
                style={{
                  fontSize: '10px',
                  padding: '2px 7px',
                  borderRadius: 'var(--radius-full)'
                }}
              >
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Emergency Hotline Box */}
      <div
        style={{
          marginTop: 'auto',
          padding: 'var(--spacing-4)',
          background: 'linear-gradient(135deg, #F0F6FF 0%, #E0FAFC 100%)',
          borderRadius: 'var(--radius-lg)',
          fontSize: 'var(--font-size-xs)',
          color: 'var(--color-text-secondary)',
          border: '1px solid var(--color-primary-200)',
          boxShadow: 'var(--shadow-xs)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '1rem' }}>🚨</span>
          <span
            style={{
              fontWeight: 'var(--font-weight-bold)',
              color: 'var(--color-navy)',
              fontFamily: 'var(--font-family-heading)'
            }}
          >
            Emergency 24/7 Hotline
          </span>
        </div>

        <div
          style={{
            marginTop: '6px',
            fontSize: 'var(--font-size-sm)',
            fontWeight: 'var(--font-weight-extrabold)',
            color: 'var(--color-primary)'
          }}
        >
          1800-BLOOD-LINK
        </div>

        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
          Toll-free rapid hospital coordination
        </div>
      </div>

      <style>{`
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: var(--spacing-3);
          padding: 0.65rem 0.85rem;
          border-radius: var(--radius-md);
          color: var(--color-text-secondary);
          text-decoration: none;
          font-family: var(--font-family-heading);
          font-size: var(--font-size-sm);
          font-weight: var(--font-weight-medium);
          transition: all var(--transition-fast);
          position: relative;
        }

        .sidebar-link:hover {
          background-color: var(--color-primary-50);
          color: var(--color-primary);
        }

        .sidebar-link.active {
          background: linear-gradient(90deg, #EAF4FF 0%, #F5F9FF 100%);
          color: var(--color-primary);
          font-weight: var(--font-weight-semibold);
          border-left: 3.5px solid var(--color-primary);
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
