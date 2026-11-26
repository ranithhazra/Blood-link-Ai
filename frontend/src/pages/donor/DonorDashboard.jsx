import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../../components/dashboard/StatCard';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import BloodGroupBadge from '../../components/blood/BloodGroupBadge';
import { useBloodLink } from '../../hooks/useSocket';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { getDonorRankings } from '../../services/api';

export const DonorDashboard = ({ onNavigateTab }) => {
  const navigate = useNavigate();
  const {
    requests: contextRequests,
    donors: contextDonors
  } = useBloodLink();

  const currentDonor = contextDonors?.[0] || null;
  const requests = contextRequests || [];
  const [rankingOpen, setRankingOpen] = useState(false);
  const [rankings, setRankings] = useState([]);
  const [rankingError, setRankingError] = useState('');
  const [rankingLoading, setRankingLoading] = useState(false);

  const donorName = currentDonor?.name || 'Donor';
  const bloodGroup = currentDonor?.bloodGroup || '—';
  const totalDonations = Number(currentDonor?.donationCount || 0);

  const lastDonationDate = currentDonor?.lastDonationDate
    ? new Date(currentDonor.lastDonationDate).toLocaleDateString()
    : 'Not available';

  const openRankings = async () => {
    setRankingOpen(true);
    setRankingLoading(true);
    setRankingError('');
    try {
      const response = await getDonorRankings();
      setRankings(response.rankings || []);
    } catch (error) {
      setRankingError(error.message || 'Unable to load donor rankings.');
    } finally {
      setRankingLoading(false);
    }
  };

  const recentHistory = currentDonor?.donationHistory || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <DashboardHeader
        title={`Welcome back, ${donorName}`}
        subtitle={
          bloodGroup !== '—'
            ? `Your blood group ${bloodGroup} can save lives in regional emergency trauma cases.`
            : 'Your donor profile and cooldown eligibility records are active.'
        }
        actionLabel="🚨 View Emergency Requests"
        onAction={() => {
          if (onNavigateTab) onNavigateTab('requests');
          else navigate('/donor/requests');
        }}
        secondaryActionLabel="📜 Donation History"
        onSecondaryAction={() => {
          if (onNavigateTab) onNavigateTab('history');
          else navigate('/donor/history');
        }}
      />

      {/* Donor Cooldown & Status Card */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #FFFFFF 0%, #F0F6FF 100%)',
          border: '1.5px solid var(--color-primary-200)',
          borderRadius: 'var(--radius-xl)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 'var(--spacing-4)',
          padding: 'var(--spacing-6)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)' }}>
          <BloodGroupBadge bloodGroup={bloodGroup} size="lg" />

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
              <h3 style={{ fontSize: 'var(--font-size-xl)', color: 'var(--color-navy)', letterSpacing: '-0.02em' }}>
                {donorName}
              </h3>

              {currentDonor?.badge && (
                <span className="badge badge-primary">
                  {currentDonor.badge}
                </span>
              )}
            </div>

            <div
              style={{
                fontSize: 'var(--font-size-sm)',
                color: 'var(--color-text-secondary)',
                marginTop: '4px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap'
              }}
            >
              <span>Eligibility Status:</span>
              <strong style={{ color: currentDonor?.eligible ? 'var(--color-success)' : 'var(--color-warning)' }}>
                {currentDonor?.eligible
                  ? '✓ Ready to Donate'
                  : currentDonor
                    ? '⏳ 90-Day Cooldown Active'
                    : 'Profile Active'}
              </strong>
              <span>•</span>
              <span>Last Donation: <strong style={{ color: 'var(--color-navy)' }}>{lastDonationDate}</strong></span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--spacing-2)', flexWrap: 'wrap' }}>
          <span className="badge badge-success" style={{ fontSize: '11px', padding: '4px 10px' }}>
            ✓ Verified Donor
          </span>
          <span className="badge badge-info" style={{ fontSize: '11px', padding: '4px 10px' }}>
            ⚡ Instant Alerts
          </span>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="Total Donations"
          value={totalDonations}
          icon="🩸"
          change={currentDonor ? 'Verified donation count' : 'Active record'}
          trend={currentDonor ? 'positive' : undefined}
        />

        <StatCard
          title="Lives Saved"
          value={totalDonations * 3}
          icon="❤️"
          change="3 patients per unit"
          trend={currentDonor ? 'positive' : undefined}
        />

        <StatCard
          title="Active Requests"
          value={requests.length}
          icon="🚨"
          change={requests.length > 0 ? 'Urgent hospital requests' : 'All requests addressed'}
          trend={requests.length > 0 ? 'negative' : 'positive'}
        />

        <StatCard
          title="Donor Ranking"
          value={totalDonations >= 5 ? 'Gold' : totalDonations >= 2 ? 'Silver' : totalDonations >= 1 ? 'Bronze' : 'Donor'}
          icon="🏆"
          change="Click for leaderboard"
          onClick={openRankings}
        />
      </div>

      {/* Recent History Table Card */}
      <div className="card" style={{ padding: 'var(--spacing-6)', borderRadius: 'var(--radius-xl)', backgroundColor: '#FFFFFF' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--spacing-3)', flexWrap: 'wrap', marginBottom: 'var(--spacing-4)' }}>
          <div>
            <h3 style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-navy)' }}>Recent Donation Records</h3>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              Accredited hospital certifications for your voluntary blood donations.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate('/donor/history')}>
            View Full Records →
          </Button>
        </div>

        {recentHistory.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)' }}>
            {recentHistory.slice(0, 3).map((item, index) => (
              <div
                key={item._id || index}
                style={{
                  padding: 'var(--spacing-3) var(--spacing-4)',
                  background: 'var(--color-bg-muted)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 'var(--font-size-sm)',
                  border: '1px solid var(--color-border)'
                }}
              >
                <div>
                  <strong style={{ color: 'var(--color-navy)' }}>{item.bloodGroup} {item.component?.replace('_', ' ')}</strong>
                  <span style={{ color: 'var(--color-text-secondary)', marginLeft: '8px' }}>— {item.hospitalName || 'Certified facility'}</span>
                </div>
                <span className="badge badge-success" style={{ fontSize: '11px' }}>
                  {new Date(item.date).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: 'var(--spacing-6)', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
            No verified donations have been recorded yet. Respond to an emergency request to make your first donation!
          </div>
        )}
      </div>

      {/* Leaderboard Modal */}
      <Modal isOpen={rankingOpen} onClose={() => setRankingOpen(false)} title="🏆 Network Donor Leaderboard" maxWidth="620px">
        <p style={{ marginBottom: 'var(--spacing-4)', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
          Rankings are calculated strictly from verified donation logs.
        </p>
        {rankingLoading && <p>Loading leaderboard...</p>}
        {rankingError && <div className="badge badge-danger" style={{ marginBottom: 'var(--spacing-3)' }}>{rankingError}</div>}
        {!rankingLoading && !rankingError && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)' }}>
            {rankings.map((donor) => (
              <div
                key={donor.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: 'var(--spacing-3) var(--spacing-4)',
                  background: donor.id === currentDonor?._id ? 'var(--color-primary-50)' : '#FFFFFF',
                  border: donor.id === currentDonor?._id ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)' }}>
                  <span style={{ fontWeight: '800', color: 'var(--color-primary)', fontSize: 'var(--font-size-base)' }}>
                    #{donor.rank}
                  </span>
                  <span style={{ fontWeight: '600', color: 'var(--color-navy)' }}>{donor.name}</span>
                  <span className="badge badge-info" style={{ fontSize: '10px' }}>{donor.bloodGroup}</span>
                </div>
                <div>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginRight: '8px' }}>
                    {donor.donationCount} donation(s)
                  </span>
                  <span className="badge badge-primary">{donor.badge}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DonorDashboard;
