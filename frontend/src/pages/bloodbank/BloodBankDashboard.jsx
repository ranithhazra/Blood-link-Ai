import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../../components/dashboard/StatCard';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import InventoryTable from '../../components/blood/InventoryTable';
import { useBloodLink } from '../../hooks/useSocket';

export const BloodBankDashboard = ({ onNavigateTab }) => {
  const navigate = useNavigate();
  const { inventory } = useBloodLink();

  const currentInventory = inventory || [];
  const activeInventory = currentInventory.filter((item) => !item.expired);

  const totalUnits = activeInventory.reduce(
    (total, item) => total + Number(item.units || 0),
    0
  );

  const expiredCount = currentInventory.filter((item) => item.expired).length;

  const lastUpdated = currentInventory.length
    ? currentInventory.reduce((latest, item) => {
      if (!item.updatedAt) return latest;
      if (!latest) return item.updatedAt;
      return new Date(item.updatedAt) > new Date(latest)
        ? item.updatedAt
        : latest;
    }, null)
    : null;

  const formattedLastUpdated = lastUpdated
    ? new Date(lastUpdated).toLocaleString()
    : 'No inventory data';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <DashboardHeader
        title="Regional Blood Depot Management"
        subtitle="Live inventory surveillance, depletion forecasting, and instant emergency cross-matching."
        actionLabel="📦 Manage Inventory Stock"
        onAction={() => {
          if (onNavigateTab) onNavigateTab('inventory');
          else navigate('/bloodbank/inventory');
        }}
      />

      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="Total Stock Ready"
          value={totalUnits}
          icon="🩸"
          change="Available across blood groups"
          trend="positive"
        />

        <StatCard
          title="Expired / Quarantined"
          value={expiredCount}
          icon="⚠️"
          change="Excluded from availability"
          trend={expiredCount > 0 ? 'negative' : 'positive'}
        />

        <StatCard
          title="Inventory Records"
          value={currentInventory.length}
          icon="📦"
          change="Live database records"
          trend="neutral"
        />

        <StatCard
          title="Active Depots"
          value={
            new Set(
              activeInventory
                .filter((item) => item.bloodBankId?._id)
                .map((item) => item.bloodBankId._id)
            ).size || 1
          }
          icon="🏥"
          change="Certified facilities"
          trend="positive"
        />
      </div>

      <div className="card" style={{ padding: 'var(--spacing-6)', borderRadius: 'var(--radius-xl)', backgroundColor: '#FFFFFF' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--spacing-4)',
            flexWrap: 'wrap',
            gap: 'var(--spacing-2)'
          }}
        >
          <div>
            <h3 style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-navy)' }}>
              Live Stock Surveillance Table
            </h3>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
              Last synchronized {formattedLastUpdated}
            </span>
          </div>

          <span className="badge badge-success">● Live Sync</span>
        </div>

        <InventoryTable inventory={currentInventory} />
      </div>
    </div>
  );
};

export default BloodBankDashboard;
