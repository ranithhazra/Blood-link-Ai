import React from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import EmergencyRequestForm from '../../components/emergency/EmergencyRequestForm';
import { useBloodLink } from '../../hooks/useSocket';

export const CreateRequest = ({ onNavigateTab }) => {
  const navigate = useNavigate();
  const { createEmergencyRequest } = useBloodLink();

  const handleSubmit = async (formData) => {
    try {
      await createEmergencyRequest(formData);

      if (onNavigateTab) {
        onNavigateTab('requests');
      } else {
        navigate('/hospital/requests');
      }
    } catch (error) {
      console.error('Emergency request creation failed:', error);
      alert(error?.message || 'Unable to create emergency request. Please try again.');
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-6)',
        maxWidth: '780px',
        margin: '0 auto'
      }}
    >
      <DashboardHeader
        title="Broadcast Emergency Transfusion Request"
        subtitle="Submit a critical patient requisition to search all regional blood repositories and eligible voluntary donors."
      />

      {/* Emergency Protocol Advisory Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #FFF1F2 0%, #FEE2E2 100%)',
          border: '1.5px solid #FECACA',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--spacing-4) var(--spacing-5)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--spacing-3)',
          boxShadow: 'var(--shadow-xs)'
        }}
      >
        <span style={{ fontSize: '1.5rem' }}>🚨</span>
        <div style={{ fontSize: 'var(--font-size-xs)', color: '#991B1B' }}>
          <strong>High-Priority Alert Broadcast:</strong> Once submitted, the BloodLink AI engine notifies compatible voluntary donors within 10 km and accredited regional blood banks via real-time WebSocket feeds.
        </div>
      </div>

      <div
        className="card"
        style={{
          padding: 'var(--spacing-8)',
          borderRadius: 'var(--radius-xl)',
          backgroundColor: '#FFFFFF',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid var(--color-border)'
        }}
      >
        <EmergencyRequestForm
          onSubmit={handleSubmit}
          onCancel={() => {
            if (onNavigateTab) {
              onNavigateTab('dashboard');
            } else {
              navigate('/hospital');
            }
          }}
        />
      </div>
    </div>
  );
};

export default CreateRequest;
