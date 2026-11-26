import React from 'react';
import Button from '../common/Button';
import { formatUnits } from '../../utils/formatters';

export const BloodBankCard = ({
  bloodBank,
  selectedComponent = 'Platelets',
  selectedGroup = 'O+',
  onViewDetails,
  onRequestBlood
}) => {
  const {
    name,
    location,
    city,
    distanceKm,
    availableUnits,
    components,
    status = 'Available',
    lastUpdated = 'Recently',
    phone,
    verified
  } = bloodBank;

  const componentUnits = components && components[selectedComponent] !== undefined
    ? components[selectedComponent]
    : availableUnits;

  const getStatusBadge = () => {
    switch (status) {
      case 'Available':
        return <span className="badge badge-success">● Available</span>;
      case 'Limited':
        return <span className="badge badge-warning">▲ Limited Stock</span>;
      case 'Unavailable':
      default:
        return <span className="badge badge-danger">✕ Depleted</span>;
    }
  };

  return (
    <div
      className="card card-hover-lift"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-3)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)',
        backgroundColor: '#FFFFFF',
        padding: 'var(--spacing-5)'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--spacing-2)' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
            <h3 style={{ fontSize: 'var(--font-size-base)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-navy)' }}>
              {name}
            </h3>
            {verified && (
              <span className="badge badge-info" style={{ fontSize: '10px', padding: '1px 6px' }}>
                ✓ Certified
              </span>
            )}
          </div>
          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '3px' }}>
            📍 {location}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
          {getStatusBadge()}
          {distanceKm !== null && distanceKm !== undefined && (
            <span
              style={{
                fontSize: '11px',
                fontWeight: '700',
                color: 'var(--color-primary)',
                backgroundColor: 'var(--color-primary-50)',
                padding: '2px 6px',
                borderRadius: 'var(--radius-full)'
              }}
            >
              {distanceKm} km away
            </span>
          )}
        </div>
      </div>

      {/* Component & Units Info Box */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
          gap: 'var(--spacing-2)',
          backgroundColor: 'var(--color-bg-muted)',
          padding: 'var(--spacing-3)',
          borderRadius: 'var(--radius-md)',
          fontSize: 'var(--font-size-xs)',
          border: '1px solid var(--color-border)'
        }}
      >
        <div>
          <span style={{ color: 'var(--color-text-muted)' }}>Target Group:</span>
          <div style={{ fontWeight: 'var(--font-weight-extrabold)', color: 'var(--color-navy)', fontSize: 'var(--font-size-sm)' }}>
            {selectedGroup || 'Any'}
          </div>
        </div>
        <div>
          <span style={{ color: 'var(--color-text-muted)' }}>Component:</span>
          <div style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-text-primary)' }}>
            {selectedComponent || 'Whole Blood'}
          </div>
        </div>
        <div>
          <span style={{ color: 'var(--color-text-muted)' }}>Stock Ready:</span>
          <div style={{ fontWeight: 'var(--font-weight-extrabold)', color: 'var(--color-success)', fontSize: 'var(--font-size-sm)' }}>
            {formatUnits(componentUnits)}
          </div>
        </div>
        <div>
          <span style={{ color: 'var(--color-text-muted)' }}>Last Synced:</span>
          <div style={{ color: 'var(--color-text-secondary)', fontSize: '11px' }}>
            {lastUpdated ? new Date(lastUpdated).toLocaleDateString() : 'Active'}
          </div>
        </div>
      </div>

      {/* Contact & Action */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 'var(--spacing-2)', borderTop: '1px solid var(--color-border)' }}>
        <a
          href={`tel:${phone}`}
          style={{
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-navy)',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <span>📞</span> <span>{phone}</span>
        </a>

        <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
          {onRequestBlood && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => onRequestBlood(bloodBank)}
              style={{ borderRadius: 'var(--radius-sm)', padding: '0.35rem 0.85rem' }}
            >
              Request Units
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onViewDetails && onViewDetails(bloodBank)}
            style={{ borderRadius: 'var(--radius-sm)', padding: '0.35rem 0.85rem' }}
          >
            Locate Depot
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BloodBankCard;
