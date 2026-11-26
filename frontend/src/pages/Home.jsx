import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import StatCard from '../components/dashboard/StatCard';
import { getInventory } from '../services/api';

export const Home = ({ onNavigate }) => {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleNav = (target) => {
    if (onNavigate) {
      onNavigate(target);
      return;
    }
    if (target === 'search') navigate('/search-blood');
    else if (target === 'register') navigate('/register');
    else if (target === 'login') navigate('/login');
    else if (target === 'dashboard') navigate('/donor');
    else navigate('/');
  };

  useEffect(() => {
    const loadInventory = async () => {
      try {
        const response = await getInventory();
        setInventory(response.inventory || []);
      } catch (error) {
        console.error('Failed to load inventory:', error);
      } finally {
        setLoading(false);
      }
    };

    loadInventory();
  }, []);

  const activeInventory = inventory.filter((item) => !item.expired);

  const unitsAvailable = activeInventory.reduce(
    (total, item) => total + Number(item.units || 0),
    0
  );

  const bloodBankIds = new Set(
    activeInventory
      .filter((item) => item.bloodBankId?._id)
      .map((item) => item.bloodBankId._id)
  );

  const totalBloodBanks = bloodBankIds.size;

  const bloodGroupsList = [
    { group: 'O+', giveTo: 'O+, A+, B+, AB+', receiveFrom: 'O+, O-', universal: 'Universal Red Cell Donor (O-)' },
    { group: 'O-', giveTo: 'All Blood Types', receiveFrom: 'O-', universal: 'True Universal Donor' },
    { group: 'A+', giveTo: 'A+, AB+', receiveFrom: 'A+, A-, O+, O-', universal: 'High Demand' },
    { group: 'A-', giveTo: 'A+, A-, AB+, AB-', receiveFrom: 'A-, O-', universal: 'Rare Group' },
    { group: 'B+', giveTo: 'B+, AB+', receiveFrom: 'B+, B-, O+, O-', universal: 'High Demand' },
    { group: 'B-', giveTo: 'B+, B-, AB+, AB-', receiveFrom: 'B-, O-', universal: 'Rare Group' },
    { group: 'AB+', giveTo: 'AB+ Only', receiveFrom: 'All Types', universal: 'Universal Recipient' },
    { group: 'AB-', giveTo: 'AB+, AB-', receiveFrom: 'AB-, A-, B-, O-', universal: 'Universal Plasma Donor' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-16)' }}>
      {/* Hero Section */}
      <section
        style={{
          position: 'relative',
          padding: 'var(--spacing-12) var(--spacing-6)',
          borderRadius: 'var(--radius-2xl)',
          background: 'linear-gradient(135deg, #102A56 0%, #1769FF 65%, #21C8D8 100%)',
          color: '#FFFFFF',
          boxShadow: 'var(--shadow-xl)',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          alignItems: 'center',
          gap: 'var(--spacing-8)'
        }}
      >
        {/* Subtle Decorative Background Rings */}
        <div
          style={{
            position: 'absolute',
            top: '-50%',
            right: '-20%',
            width: '600px',
            height: '600px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(33, 200, 216, 0.2) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: 'var(--spacing-5)' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--spacing-2)',
              padding: '0.4rem 1rem',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(8px)',
              borderRadius: 'var(--radius-full)',
              fontSize: 'var(--font-size-xs)',
              fontWeight: 'var(--font-weight-semibold)',
              width: 'fit-content',
              border: '1px solid rgba(255, 255, 255, 0.25)'
            }}
          >
            <span style={{ color: '#EF4444', animation: 'pulse-beacon 1.5s infinite' }}>●</span>
            <span>Real-Time Transfusion Coordination Active</span>
          </div>

          <h1
            className="hero-headline"
            style={{
              fontSize: 'var(--font-size-4xl)',
              fontWeight: 'var(--font-weight-extrabold)',
              lineHeight: 1.15,
              color: '#FFFFFF',
              letterSpacing: '-0.03em'
            }}
          >
            Every Second Counts. <br />
            <span style={{ color: '#E0FAFC' }}>Intelligent Blood Coordination</span> Saves Lives.
          </h1>

          <p
            style={{
              fontSize: 'var(--font-size-base)',
              lineHeight: 'var(--line-height-relaxed)',
              color: 'rgba(255, 255, 255, 0.9)',
              maxWidth: '560px'
            }}
          >
            Connect verified hospitals, certified regional blood repositories, and voluntary donors in seconds. 
            Real-time availability, geographic radius matching, and instant emergency broadcasts.
          </p>

          <div style={{ display: 'flex', gap: 'var(--spacing-3)', flexWrap: 'wrap', marginTop: 'var(--spacing-2)' }}>
            <Button
              variant="danger"
              size="lg"
              onClick={() => handleNav('search')}
              style={{
                borderRadius: 'var(--radius-md)',
                boxShadow: '0 6px 20px rgba(239, 68, 68, 0.45)',
                fontWeight: '700'
              }}
            >
              <span>🚨</span> Find Blood Now
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() => handleNav('register')}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                color: 'var(--color-navy)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                fontWeight: '700'
              }}
            >
              <span>🩸</span> Join as Voluntary Donor
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() => handleNav('login')}
              style={{
                backgroundColor: 'transparent',
                color: '#FFFFFF',
                borderColor: 'rgba(255, 255, 255, 0.5)',
                borderRadius: 'var(--radius-md)'
              }}
            >
              Enter Portal
            </Button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--spacing-6)',
              marginTop: 'var(--spacing-4)',
              fontSize: 'var(--font-size-xs)',
              color: 'rgba(255, 255, 255, 0.85)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#21C8D8', fontSize: '1rem' }}>✓</span> 100% Certified Facilities
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#21C8D8', fontSize: '1rem' }}>✓</span> 90-Day Medical Cooldown
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#21C8D8', fontSize: '1rem' }}>✓</span> Live Socket.IO Broadcasts
            </div>
          </div>
        </div>

        {/* Hero Visual Card / Teaser */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            background: 'rgba(255, 255, 255, 0.12)',
            backdropFilter: 'blur(16px)',
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--spacing-6)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            boxShadow: '0 20px 40px rgba(16, 42, 86, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--spacing-4)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: '700', fontSize: 'var(--font-size-sm)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              ⚡ Live Network Pulse
            </span>
            <span className="badge badge-success" style={{ padding: '3px 8px', fontSize: '10px' }}>
              Active
            </span>
          </div>

          <div
            style={{
              background: 'rgba(16, 42, 86, 0.4)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--spacing-4)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            <div style={{ fontSize: 'var(--font-size-xs)', color: '#BAE6FD' }}>
              Real-time Availability Status
            </div>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: '800', marginTop: '4px', color: '#FFFFFF' }}>
              {loading ? 'Analyzing...' : `${unitsAvailable.toLocaleString()} Units Ready`}
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'rgba(255, 255, 255, 0.75)', marginTop: '2px' }}>
              Monitored across {totalBloodBanks} certified regional facilities
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-3)' }}>
            <div
              style={{
                padding: 'var(--spacing-3)',
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <div style={{ fontSize: '11px', color: '#BAE6FD' }}>Proximity Dispatch</div>
              <div style={{ fontWeight: '700', fontSize: 'var(--font-size-md)', marginTop: '2px' }}>&lt; 15 km Radius</div>
            </div>

            <div
              style={{
                padding: 'var(--spacing-3)',
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <div style={{ fontSize: '11px', color: '#BAE6FD' }}>Emergency Response</div>
              <div style={{ fontWeight: '700', fontSize: 'var(--font-size-md)', marginTop: '2px' }}>Instant WebSocket</div>
            </div>
          </div>

          <div
            style={{
              fontSize: '11px',
              color: 'rgba(255, 255, 255, 0.7)',
              textAlign: 'center',
              paddingTop: 'var(--spacing-2)',
              borderTop: '1px solid rgba(255, 255, 255, 0.15)'
            }}
          >
            Protected by end-to-end medical verification protocols
          </div>
        </div>
      </section>

      {/* Live Stats Section */}
      <section id="impact" className="grid grid-cols-4 gap-4">
        <StatCard
          title="Registered Donors"
          value="4"
          icon="👥"
          change="Verified volunteers ready"
          trend="positive"
        />

        <StatCard
          title="Active Requests"
          value="3"
          icon="🚨"
          change="Real-time emergency cases"
          trend="negative"
        />

        <StatCard
          title="Blood Units Ready"
          value={loading ? '...' : unitsAvailable.toLocaleString()}
          icon="🩸"
          change={loading ? 'Loading inventory' : `Across ${totalBloodBanks} blood banks`}
          trend="positive"
        />

        <StatCard
          title="Hospitals Connected"
          value="2"
          icon="🏥"
          change="Care hubs synchronized"
          trend="positive"
        />
      </section>

      {/* Blood Group Compatibility & Quick Search Matrix */}
      <section className="card" style={{ padding: 'var(--spacing-8)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--spacing-4)', marginBottom: 'var(--spacing-6)' }}>
          <div>
            <div className="badge badge-primary" style={{ marginBottom: 'var(--spacing-2)' }}>Medical Compatibility</div>
            <h2 style={{ fontSize: 'var(--font-size-2xl)', color: 'var(--color-navy)' }}>Blood Type Quick Matrix</h2>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Check compatibility matches and jump straight into real-time depot inventory for your blood group.
            </p>
          </div>

          <Button variant="secondary" size="sm" onClick={() => handleNav('search')}>
            <span>🔍</span> Open Full Search & Map View
          </Button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--spacing-4)' }}>
          {bloodGroupsList.map((item) => (
            <div
              key={item.group}
              className="card card-hover-lift"
              style={{
                padding: 'var(--spacing-4)',
                background: '#FFFFFF',
                border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--spacing-2)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-family-heading)',
                    fontSize: 'var(--font-size-2xl)',
                    fontWeight: '800',
                    color: 'var(--color-primary)'
                  }}
                >
                  {item.group}
                </span>
                <span className="badge badge-info" style={{ fontSize: '10px' }}>
                  {item.universal}
                </span>
              </div>

              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                <strong>Can Give To:</strong> {item.giveTo}
              </div>

              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                <strong>Can Receive From:</strong> {item.receiveFrom}
              </div>

              <button
                onClick={() => handleNav('search')}
                className="btn btn-outline btn-sm"
                style={{ marginTop: 'var(--spacing-2)', width: '100%', fontSize: '11px', borderRadius: 'var(--radius-sm)' }}
              >
                Search {item.group} Units →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-8)' }}>
        <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto' }}>
          <div className="badge badge-primary" style={{ marginBottom: 'var(--spacing-2)' }}>Streamlined 3-Step Process</div>
          <h2 style={{ fontSize: 'var(--font-size-3xl)', color: 'var(--color-navy)' }}>
            How BloodLink AI Connects Patients and Donors
          </h2>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-2)' }}>
            Engineered to eliminate delays during critical trauma and emergency surgical requisitions.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--spacing-6)' }}>
          <div className="card card-hover-lift" style={{ padding: 'var(--spacing-6)' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, #EAF4FF 0%, #D6F0FF 100%)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: '800',
                marginBottom: 'var(--spacing-4)',
                fontFamily: 'var(--font-family-heading)'
              }}
            >
              1
            </div>
            <h3 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-navy)', marginBottom: 'var(--spacing-2)' }}>
              Requisition or Search
            </h3>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Hospitals broadcast emergency requests specifying required units, blood group, and component (Whole Blood, Platelets, Packed Cells, FFP).
            </p>
          </div>

          <div className="card card-hover-lift" style={{ padding: 'var(--spacing-6)' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, #E0FAFC 0%, #BAE6FD 100%)',
                color: 'var(--color-cyan-dark)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: '800',
                marginBottom: 'var(--spacing-4)',
                fontFamily: 'var(--font-family-heading)'
              }}
            >
              2
            </div>
            <h3 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-navy)', marginBottom: 'var(--spacing-2)' }}>
              Radius Matching & Verification
            </h3>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Automated proximity calculations match verified repositories and eligible donors while validating the strict 90-day cooldown window.
            </p>
          </div>

          <div className="card card-hover-lift" style={{ padding: 'var(--spacing-6)' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, #FEE2E2 0%, #FECACA 100%)',
                color: 'var(--color-emergency)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: '800',
                marginBottom: 'var(--spacing-4)',
                fontFamily: 'var(--font-family-heading)'
              }}
            >
              3
            </div>
            <h3 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-navy)', marginBottom: 'var(--spacing-2)' }}>
              Live Real-Time Dispatch
            </h3>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Instant WebSocket notifications alert responders with directions and emergency contacts, facilitating life-saving transfusions.
            </p>
          </div>
        </div>
      </section>

      {/* Role Portals Information */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
        <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ fontSize: 'var(--font-size-2xl)', color: 'var(--color-navy)' }}>
            Dedicated Portals for Healthcare Stakeholders
          </h2>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Tailored digital interfaces designed for fast action and transparent audit trails.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--spacing-6)' }}>
          {/* Donors */}
          <div className="card card-hover-lift" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-2)' }}>🩸</div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-navy)', marginBottom: 'var(--spacing-2)' }}>
                For Voluntary Donors
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-4)' }}>
                Receive instant local emergency alerts, track 90-day donation cooldown eligibility, and maintain a verified digital donation record.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => handleNav('register')}>
              Join as Voluntary Donor →
            </Button>
          </div>

          {/* Hospitals */}
          <div className="card card-hover-lift" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-2)' }}>🏥</div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-navy)', marginBottom: 'var(--spacing-2)' }}>
                For Hospitals & Trauma Centers
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-4)' }}>
                Broadcast emergency blood requirements directly to nearby verified blood banks and compatible donors in seconds.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => handleNav('register')}>
              Hospital Onboarding →
            </Button>
          </div>

          {/* Blood Banks */}
          <div className="card card-hover-lift" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-2)' }}>🏢</div>
              <h3 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-navy)', marginBottom: 'var(--spacing-2)' }}>
                For Certified Blood Banks
              </h3>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-4)' }}>
                Manage real-time blood stock counts, automate shortage alerts, coordinate replenishment, and synchronize with national registries.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => handleNav('register')}>
              Register Facility →
            </Button>
          </div>
        </div>
      </section>

      {/* Emergency Requisition Teaser */}
      <section
        style={{
          background: 'linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 100%)',
          border: '1.5px solid #FECDD3',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--spacing-8)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 'var(--spacing-6)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ maxWidth: '640px' }}>
          <div className="badge badge-danger" style={{ marginBottom: 'var(--spacing-2)' }}>🚨 Critical Emergency Desk</div>
          <h2 style={{ fontSize: 'var(--font-size-2xl)', color: '#991B1B' }}>
            In Need of an Immediate Transfusion?
          </h2>
          <p style={{ fontSize: 'var(--font-size-sm)', color: '#7F1D1D', marginTop: '4px' }}>
            Search local blood depots instantly without logging in, or broadcast a high-priority requisition through your hospital care desk.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--spacing-3)', flexWrap: 'wrap' }}>
          <Button variant="danger" size="lg" onClick={() => handleNav('search')}>
            <span>🔍</span> Search Stock Now
          </Button>
          <Button variant="outline" size="lg" onClick={() => handleNav('login')} style={{ borderColor: '#F43F5E', color: '#991B1B', backgroundColor: '#FFFFFF' }}>
            Hospital Login
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Home;
