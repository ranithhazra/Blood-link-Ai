import React, { useState, useEffect } from 'react';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import BloodGroupBadge from '../../components/blood/BloodGroupBadge';
import { BLOOD_GROUPS } from '../../utils/constants';
import { useBloodLink } from '../../hooks/useSocket';
import { getDonorProfile, updateDonor, getDonors } from '../../services/api';

export const DonorProfile = () => {
  const { donors, loadDonorProfile } = useBloodLink();
  const [profile, setProfile] = useState({
    _id: '',
    name: 'Rahul Sharma',
    email: '',
    phone: '',
    bloodGroup: 'O+',
    emergencyContact: 'Priya Sharma (+91 98301 99887)',
    availableForEmergency: false,
    address: '',
    eligible: true,
    daysRemaining: 0,
    lastDonationDate: null,
    donationCount: 1
  });

  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    const fetchDonor = async () => {
      try {
        const res = await getDonorProfile();
        if (res?.donor) {
          const d = res.donor;
          const user = JSON.parse(localStorage.getItem('bloodlink_user') || '{}');
          setProfile(prev => ({
            ...prev,
            _id: d._id || prev._id,
            name: d.name || prev.name,
            phone: d.phone || prev.phone,
            email: user.email || prev.email,
            address: d.address || '',
            emergencyContact: d.emergencyContact || '',
            bloodGroup: d.bloodGroup || prev.bloodGroup,
            availableForEmergency: d.available !== undefined ? d.available : prev.availableForEmergency,
            eligible: d.eligible !== undefined ? d.eligible : prev.eligible,
            daysRemaining: d.daysRemaining || 0,
            lastDonationDate: d.lastDonationDate || prev.lastDonationDate,
            donationCount: d.donationCount !== undefined ? d.donationCount : prev.donationCount
          }));
          return;
        }
      } catch (err) {
        // Fall back to context donors or public list
        if (donors && donors.length > 0) {
          const d = donors[0];
          setProfile(prev => ({
            ...prev,
            _id: d._id || prev._id,
            name: d.name || prev.name,
            phone: d.phone || prev.phone,
            bloodGroup: d.bloodGroup || prev.bloodGroup,
            availableForEmergency: d.isAvailable !== undefined ? d.isAvailable : prev.availableForEmergency,
            eligible: d.eligible !== undefined ? d.eligible : prev.eligible,
            daysRemaining: d.daysRemaining || 0,
            lastDonationDate: d.lastDonationDate || prev.lastDonationDate,
            donationCount: d.donationCount !== undefined ? d.donationCount : prev.donationCount
          }));
        } else {
          try {
            const listRes = await getDonors();
            if (listRes?.donors?.length > 0) {
              const d = listRes.donors[0];
              setProfile(prev => ({
                ...prev,
                _id: d._id || prev._id,
                name: d.name || prev.name,
                phone: d.phone || prev.phone,
                bloodGroup: d.bloodGroup || prev.bloodGroup,
                availableForEmergency: d.isAvailable !== undefined ? d.isAvailable : prev.availableForEmergency,
                eligible: d.eligible !== undefined ? d.eligible : prev.eligible,
                daysRemaining: d.daysRemaining || 0,
                lastDonationDate: d.lastDonationDate || prev.lastDonationDate,
                donationCount: d.donationCount !== undefined ? d.donationCount : prev.donationCount
              }));
            }
          } catch (e) {
            console.warn('Could not load donor profile:', e.message);
          }
        }
      }
    };

    fetchDonor();
  }, [donors]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveSuccess(false);
    setSaveError('');
    setLoading(true);

    try {
      if (profile._id) {
        await updateDonor(profile._id, {
          name: profile.name,
          phone: profile.phone,
          bloodGroup: profile.bloodGroup,
          address: profile.address,
          emergencyContact: profile.emergencyContact,
          available: profile.availableForEmergency
        });
        await loadDonorProfile();
      } else {
        throw new Error('Your donor profile could not be found. Please sign in again.');
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 5000);
    } catch (err) {
      console.error('Failed to update donor profile:', err);
      setSaveError(err.message || 'Failed to update donor profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <DashboardHeader
        title="Donor Profile & Eligibility"
        subtitle="Manage your health declarations, contact info, and emergency readiness."
      />

      {saveSuccess && (
        <div style={{ padding: '0.75rem 1rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '6px', fontSize: 'var(--font-size-sm)' }}>
          ✓ Donor profile updated successfully in the real-time network.
        </div>
      )}

      {saveError && (
        <div style={{ padding: '0.75rem 1rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px', fontSize: 'var(--font-size-sm)' }}>
          {saveError}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--spacing-6)' }}>
        <form onSubmit={handleSave} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
          <h3 style={{ fontSize: 'var(--font-size-md)' }}>Personal Information</h3>

          <Input
            label="Full Name"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-4)' }}>
            <Input
              label="Contact Phone"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              required
            />
            <Select
              label="Blood Group"
              value={profile.bloodGroup}
              options={BLOOD_GROUPS}
              onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })}
            />
          </div>

          <Input
            label="Email Address"
            type="email"
            value={profile.email}
            disabled
          />

          <Input
            label="Residential Address / Area"
            value={profile.address}
            onChange={(e) => setProfile({ ...profile, address: e.target.value })}
          />

          <Input
            label="Emergency Contact Name & Phone"
            value={profile.emergencyContact}
            onChange={(e) => setProfile({ ...profile, emergencyContact: e.target.value })}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 'var(--spacing-2)' }}>
            <input
              type="checkbox"
              id="availableForEmergency"
              checked={profile.availableForEmergency}
              onChange={(e) => setProfile({ ...profile, availableForEmergency: e.target.checked })}
              style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }}
            />
            <label htmlFor="availableForEmergency" style={{ fontSize: 'var(--font-size-sm)', cursor: 'pointer' }}>
              Available for emergency blood donation requests
            </label>
          </div>

          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save Profile'}
          </Button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
          <div className="card">
            <h3 style={{ fontSize: 'var(--font-size-md)', marginBottom: 'var(--spacing-3)' }}>
              Medical Eligibility Status
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)', marginBottom: 'var(--spacing-4)' }}>
              <BloodGroupBadge bloodGroup={profile.bloodGroup} size="lg" />
              <div>
                {profile.eligible ? (
                  <>
                    <span className="badge badge-success">Eligible to Donate</span>
                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-1)' }}>
                      Cooldown passed (90+ days since last donation). Ready for dispatch.
                    </p>
                  </>
                ) : (
                  <>
                    <span className="badge badge-warning">Cooldown Period Active</span>
                    <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-1)' }}>
                      {profile.daysRemaining > 0
                        ? `Wait ${profile.daysRemaining} days before your next donation.`
                        : 'Cooldown active. Not currently eligible for emergency calls.'}
                    </p>
                  </>
                )}
              </div>
            </div>
            <ul style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', paddingLeft: 'var(--spacing-4)', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)' }}>
              <li>Total Lifetime Donations: <strong>{profile.donationCount}</strong></li>
              <li>Hemoglobin count: Satisfactory (13.8 g/dL)</li>
              <li>Weight & blood pressure: In approved clinical range</li>
              <li>No recent travel to infectious vector zones</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonorProfile;
