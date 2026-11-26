import React from 'react';
import { formatTimeAgo } from '../../utils/formatters';

export const NotificationItem = ({ notification, onMarkAsRead }) => {
  const { id, title, message, type, timestamp, read } = notification;

  const getTypeIcon = () => {
    switch (type) {
      case 'EMERGENCY_ALERT': return '🚨';
      case 'REQUEST_UPDATE': return '📋';
      case 'INVENTORY_ALERT': return '⚠️';
      default: return '🔔';
    }
  };

  const isEmergency = type === 'EMERGENCY_ALERT';

  return (
    <div
      onClick={() => onMarkAsRead && onMarkAsRead(id)}
      style={{
        padding: 'var(--spacing-4) var(--spacing-5)',
        backgroundColor: read ? '#FFFFFF' : isEmergency ? 'rgba(254, 226, 226, 0.45)' : 'var(--color-primary-50)',
        borderBottom: '1px solid var(--color-border)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 'var(--spacing-3)',
        transition: 'background-color var(--transition-fast)'
      }}
    >
      <div
        style={{
          width: '38px',
          height: '38px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: isEmergency ? 'var(--color-danger-bg)' : 'var(--color-primary-100)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.25rem',
          flexShrink: 0
        }}
      >
        {getTypeIcon()}
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--spacing-2)' }}>
          <h4
            style={{
              fontSize: 'var(--font-size-sm)',
              fontWeight: read ? 'var(--font-weight-medium)' : 'var(--font-weight-bold)',
              color: 'var(--color-navy)',
              fontFamily: 'var(--font-family-heading)'
            }}
          >
            {title}
          </h4>
          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
            {formatTimeAgo(timestamp)}
          </span>
        </div>

        <p
          style={{
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-text-secondary)',
            marginTop: '2px',
            lineHeight: 1.4
          }}
        >
          {message}
        </p>
      </div>

      {!read && (
        <div
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: isEmergency ? 'var(--color-emergency)' : 'var(--color-primary)',
            marginTop: 'var(--spacing-2)',
            flexShrink: 0
          }}
        />
      )}
    </div>
  );
};

export default NotificationItem;
