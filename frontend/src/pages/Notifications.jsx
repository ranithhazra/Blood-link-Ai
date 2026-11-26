import React, { useState } from 'react';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import NotificationItem from '../components/notifications/NotificationItem';
import { useBloodLink } from '../hooks/useSocket';

export const Notifications = () => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useBloodLink();
  const [filter, setFilter] = useState('all');

  const filteredNotifications = notifications.filter((notif) => {
    if (filter === 'unread') return !notif.read;
    if (filter === 'emergency') return notif.type === 'EMERGENCY_ALERT';
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <DashboardHeader
        title="Notifications & Emergency Radar"
        subtitle="Real-time alerts, emergency broadcasts, and transfusion tracking stream."
        actionLabel={unreadCount > 0 ? "✓ Mark All as Read" : undefined}
        onAction={unreadCount > 0 ? markAllNotificationsAsRead : undefined}
      />

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 'var(--spacing-2)', alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('all')}
          style={{ borderRadius: 'var(--radius-full)' }}
        >
          All Updates ({notifications.length})
        </button>
        <button
          className={`btn btn-sm ${filter === 'unread' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('unread')}
          style={{ borderRadius: 'var(--radius-full)' }}
        >
          Unread ({unreadCount})
        </button>
        <button
          className={`btn btn-sm ${filter === 'emergency' ? 'btn-danger' : 'btn-secondary'}`}
          onClick={() => setFilter('emergency')}
          style={{ borderRadius: 'var(--radius-full)' }}
        >
          🚨 Emergency Alerts
        </button>
      </div>

      {/* Notifications List */}
      <div
        className="card"
        style={{
          padding: 0,
          overflow: 'hidden',
          borderRadius: 'var(--radius-xl)',
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-border)'
        }}
      >
        {filteredNotifications.length === 0 ? (
          <div style={{ padding: 'var(--spacing-12)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <span style={{ fontSize: '2.5rem' }}>🔔</span>
            <div style={{ fontWeight: '700', color: 'var(--color-navy)', marginTop: 'var(--spacing-2)' }}>No Alerts Found</div>
            <p style={{ marginTop: '4px', fontSize: 'var(--font-size-xs)' }}>
              You are all caught up! Emergency broadcasts and donation matches will arrive in real-time.
            </p>
          </div>
        ) : (
          filteredNotifications.map((notif) => (
            <NotificationItem
              key={notif.id}
              notification={notif}
              onMarkAsRead={markNotificationAsRead}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
