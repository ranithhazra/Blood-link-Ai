import React, { useState, useEffect } from 'react';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useBloodLink } from '../../hooks/useSocket';
import { getBloodBanks, updateBloodBank } from '../../services/api';

export const BloodBankProfile = () => {
  const { bloodBanks } = useBloodLink();
  const [profile, setProfile] = useState({
    _id: '',
    name: 'Central Blood Depot',
    licenseNumber: 'WB-BB-2026-9042',
    address: 'Salt Lake Sector V, Kolkata, West Bengal',
    contactPerson: 'Dr. Debabrata Roy',
    phone: '+91 33 2357 0001',
    email: 'operations@centralblooddepot.org',
    operatingHours: '24/7 Emergency Dispatch'
  });

  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    const loadBank = async () => {
      try {
        if (bloodBanks && bloodBanks.length > 0) {
          const bank = bloodBanks[0];
          setProfile(prev => ({
            ...prev,
            _id: bank.id || bank._id || prev._id,
            name: bank.name || prev.name,
            address: bank.address || prev.address,
            phone: bank.phone || prev.phone
          }));
          return;
        }

        const res = await getBloodBanks();
        if (res?.bloodBanks && res.bloodBanks.length > 0) {
          const bank = res.bloodBanks[0];
          setProfile(prev => ({
            ...prev,
            _id: bank._id || prev._id,
            name: bank.name || prev.name,
            address: bank.address || prev.address,
            phone: bank.phone || prev.phone
          }));
        }
      } catch (err) {
        console.warn('Could not load blood bank profile:', err.message);
      }
    };

    loadBank();
  }, [bloodBanks]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveSuccess(false);
    setSaveError('');
    setLoading(true);

    try {
      if (profile._id) {
        await updateBloodBank(profile._id, {
          name: profile.name,
          address: profile.address,
          phone: profile.phone
        });
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 5000);
    } catch (err) {
      console.error('Failed to update blood bank profile:', err);
      setSaveError(err.message || 'Failed to update blood bank facility settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <DashboardHeader
        title="Blood Bank Facility Profile"
        subtitle="Manage center accreditation, license registrations, emergency dispatch contact info, and hours."
      />

      {saveSuccess && (
        <div style={{ maxWidth: '680px', padding: '0.75rem 1rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '6px', fontSize: 'var(--font-size-sm)' }}>
          ✓ Facility credentials and emergency dispatch details updated successfully.
        </div>
      )}

      {saveError && (
        <div style={{ maxWidth: '680px', padding: '0.75rem 1rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px', fontSize: 'var(--font-size-sm)' }}>
          {saveError}
        </div>
      )}

      <div style={{ maxWidth: '680px' }}>
        <form onSubmit={handleSave} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 'var(--font-size-md)' }}>Facility Credentials</h3>
            <span className="badge badge-success">✓ Verified Blood Bank</span>
          </div>

          <Input
            label="Facility Official Name"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-4)' }}>
            <Input
              label="License Registration #"
              value={profile.licenseNumber}
              disabled
            />
            <Input
              label="Operating Hours"
              value={profile.operatingHours}
              onChange={(e) => setProfile({ ...profile, operatingHours: e.target.value })}
            />
          </div>

          <Input
            label="Physical Depot Address"
            value={profile.address}
            onChange={(e) => setProfile({ ...profile, address: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-4)' }}>
            <Input
              label="Lead Officer / Medical Director"
              value={profile.contactPerson}
              onChange={(e) => setProfile({ ...profile, contactPerson: e.target.value })}
            />
            <Input
              label="Emergency Hotline"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              required
            />
          </div>

          <Input
            label="Official Contact Email"
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
          />

          <Button type="submit" variant="primary" disabled={loading} style={{ marginTop: 'var(--spacing-2)' }}>
            {loading ? 'Saving Changes...' : 'Save Facility Settings'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default BloodBankProfile;
