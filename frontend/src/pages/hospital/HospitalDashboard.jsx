import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../../components/dashboard/StatCard';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import EmergencyRequestCard from '../../components/emergency/EmergencyRequestCard';
import { useBloodLink } from '../../hooks/useSocket';

export const HospitalDashboard = ({ onNavigateTab }) => {
  const navigate = useNavigate();
  const { requests: contextRequests } = useBloodLink();

  const requests = contextRequests || [];

  const activeCount = requests.filter(
    (request) =>
      request.status === 'OPEN' ||
      request.status === 'SEARCHING'
  ).length;

  const matchedCount = requests.filter(
    (request) => request.status === 'DONOR_MATCHED'
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <DashboardHeader
        title="Hospital Emergency Hub"
        subtitle="Real-time transfusion tracking, blood depot dispatches, and emergency response surveillance."
        actionLabel="🚨 Broadcast Emergency Request"
        onAction={() => {
          if (onNavigateTab) onNavigateTab('create-request');
          else navigate('/hospital/create-request');
        }}
      />

      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="Active Requisitions"
          value={activeCount}
          icon="🚨"
          change="Real-time WebSocket sync"
          trend={activeCount > 0 ? 'negative' : 'positive'}
        />

        <StatCard
          title="Donors Matched"
          value={matchedCount}
          icon="👥"
          change="Responders en route"
          trend={matchedCount > 0 ? 'positive' : undefined}
        />

        <StatCard
          title="Connected Blood Banks"
          value="8"
          icon="🏢"
          change="Regional depots on call"
          trend="positive"
        />

        <StatCard
          title="Emergency Hotline"
          value="24/7"
          icon="⏱️"
          change="Sub-second socket routing"
          trend="positive"
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 'var(--spacing-2)',
            borderBottom: '1px solid var(--color-border)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
            <h3 style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-navy)' }}>
              Active Hospital Emergency Requisitions
            </h3>
            <span className="badge badge-primary">{requests.length} Total</span>
          </div>

          <button
            onClick={() => {
              if (onNavigateTab) onNavigateTab('requests');
              else navigate('/hospital/requests');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-primary)',
              fontSize: 'var(--font-size-xs)',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            View All Requisitions ({requests.length}) →
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
          {requests.length > 0 ? (
            requests.slice(0, 3).map((req) => (
              <EmergencyRequestCard
                key={req._id || req.id}
                request={req}
                onViewDetails={() => {
                  if (onNavigateTab) onNavigateTab('requests');
                  else navigate('/hospital/requests');
                }}
              />
            ))
          ) : (
            <div className="card" style={{ padding: 'var(--spacing-8)', textAlign: 'center', color: 'var(--color-text-secondary)', backgroundColor: '#FFFFFF' }}>
              <div style={{ fontSize: '2rem', marginBottom: 'var(--spacing-2)' }}>📋</div>
              <div style={{ fontWeight: '700', color: 'var(--color-navy)' }}>No Active Requisitions</div>
              <div style={{ fontSize: 'var(--font-size-xs)', marginTop: '4px' }}>
                All current transfusion demands have been fulfilled. Click "Broadcast Emergency Request" above if immediate units are required.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HospitalDashboard;
