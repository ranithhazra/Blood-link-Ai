import React, { useState } from 'react';
import Button from '../common/Button';
import RequestStatus from './RequestStatus';
import BloodGroupBadge from '../blood/BloodGroupBadge';

export const EmergencyRequestCard = ({ request, onViewDetails, onFulfill, onDispatchCourier }) => {
  const [isFulfilling, setIsFulfilling] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  
  if (!request) return null;

  const formatComponent = (comp) => {
    if (comp === 'WHOLE_BLOOD') return 'Whole Blood';
    if (comp === 'PLASMA') return 'Plasma';
    if (comp === 'PLATELETS') return 'Platelets';
    return comp || 'Unknown';
  };

  const hospitalName = request.hospitalName || request.hospital?.name || 'Unknown Facility';
  const bloodGroup = request.bloodGroup || 'Unknown';
  const component = formatComponent(request.component);
  const units = request.unitsRequired || 0;
  const patientId = request.patientId || 'N/A';
  const requiredBy = request.requiredBy || 'Immediate';
  const id = request._id || request.id;

  const handleFulfill = async () => {
    if (!onFulfill) return;
    setIsFulfilling(true);
    try {
      await onFulfill(id);
    } catch (error) {
      console.error('Failed to fulfill request:', error);
      alert('Failed to verify donation. Please try again.');
    } finally {
      setIsFulfilling(false);
    }
  };

  const handleDispatch = async () => {
    setIsDispatching(true);
    try {
      if (onDispatchCourier) {
        await onDispatchCourier(id);
      } else {
        alert('Courier dispatched successfully from Blood Bank depot!');
      }
    } catch (error) {
      console.error('Failed to dispatch courier:', error);
    } finally {
      setIsDispatching(false);
    }
  };

  const isUrgent = request.urgency === 'CRITICAL' || request.urgency === 'URGENT';

  return (
    <div 
      className="card card-hover-lift" 
      style={{ 
        padding: 'var(--spacing-5)', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: 'var(--spacing-4)', 
        border: isUrgent ? '1.5px solid rgba(239, 68, 68, 0.35)' : '1px solid var(--color-border)', 
        borderRadius: 'var(--radius-lg)',
        backgroundColor: '#FFFFFF',
        boxShadow: isUrgent ? '0 4px 16px rgba(239, 68, 68, 0.08)' : 'var(--shadow-sm)'
      }}
    >
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          borderBottom: '1px solid var(--color-border)', 
          paddingBottom: 'var(--spacing-3)',
          flexWrap: 'wrap',
          gap: 'var(--spacing-2)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)' }}>
          <BloodGroupBadge bloodGroup={bloodGroup} size="md" />

          <div>
            <span style={{ fontWeight: '700', color: 'var(--color-navy)', fontSize: 'var(--font-size-base)', letterSpacing: '-0.01em' }}>
              {hospitalName}
            </span>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
              Case Ref: <strong style={{ color: 'var(--color-navy)' }}>{patientId}</strong>
            </div>
          </div>
        </div>
        
        <RequestStatus status={request.status || 'OPEN'} urgency={request.urgency} />
      </div>

      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', 
          gap: 'var(--spacing-2)', 
          color: 'var(--color-text-secondary)', 
          fontSize: 'var(--font-size-xs)',
          backgroundColor: 'var(--color-bg-muted)',
          padding: 'var(--spacing-3)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)'
        }}
      >
        <div>
          <span style={{ color: 'var(--color-text-muted)' }}>Component:</span>
          <div style={{ fontWeight: '600', color: 'var(--color-navy)' }}>{component}</div>
        </div>
        <div>
          <span style={{ color: 'var(--color-text-muted)' }}>Units Needed:</span>
          <div style={{ fontWeight: '700', color: 'var(--color-emergency)' }}>{units} unit(s)</div>
        </div>
        <div>
          <span style={{ color: 'var(--color-text-muted)' }}>Timeline:</span>
          <div style={{ fontWeight: '600', color: 'var(--color-navy)' }}>{requiredBy}</div>
        </div>
        <div>
          <span style={{ color: 'var(--color-text-muted)' }}>Status:</span>
          <div style={{ fontWeight: '600', color: 'var(--color-primary)' }}>{request.status || 'OPEN'}</div>
        </div>
        
        {/* Live Donor Accepted Block */}
        {(request.status === 'DONOR_MATCHED' || request.matchedDonor) && (
          <div style={{ gridColumn: '1 / -1', marginTop: '4px', padding: 'var(--spacing-3)', background: 'var(--color-success-bg)', borderRadius: 'var(--radius-sm)', color: '#065F46', border: '1px solid #A7F3D0' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>👤</span> Live Donor Matched:
            </div>
            <div>{request.matchedDonor?.name || 'A registered voluntary donor'} has accepted this emergency request and is en route.</div>
          </div>
        )}

        {/* Blood Bank Depot Offer Block */}
        {request.bloodBankOffered && (
          <div style={{ gridColumn: '1 / -1', marginTop: '4px', padding: 'var(--spacing-3)', background: 'var(--color-cyan-light)', borderRadius: 'var(--radius-sm)', color: 'var(--color-navy)', border: '1px solid #BAE6FD' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>📦</span> Blood Bank Depot Offer:
            </div>
            <div>{request.bloodBankName || 'Central Blood Bank'} has pledged {units} units of {bloodGroup} ready for instant courier pickup.</div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-start', gap: 'var(--spacing-3)', marginTop: '2px', flexWrap: 'wrap', alignItems: 'center' }}>
        <Button 
          variant="secondary" 
          size="sm"
          onClick={() => onViewDetails && onViewDetails(request)}
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          View Case Details
        </Button>

        {/* Hospital Action for Blood Bank Offer */}
        {request.bloodBankOffered && (
          <Button 
            variant="cyan" 
            size="sm"
            onClick={handleDispatch}
            disabled={isDispatching}
            style={{ borderRadius: 'var(--radius-sm)' }}
          >
            {isDispatching ? 'Dispatching...' : '🚚 Dispatch Blood Bank Courier'}
          </Button>
        )}

        {/* Hospital Action for Live Donor */}
        {(request.status === 'DONOR_MATCHED' || request.matchedDonor) && onFulfill && (
          <Button 
            variant="success" 
            size="sm"
            onClick={handleFulfill}
            disabled={isFulfilling}
            style={{ borderRadius: 'var(--radius-sm)' }}
          >
            {isFulfilling ? 'Verifying...' : '✓ Verify & Complete Donation'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default EmergencyRequestCard;
