import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Select from '../components/common/Select';
import { BLOOD_GROUPS, USER_ROLES } from '../utils/constants';
import { useBloodLink } from '../hooks/useSocket';
import { geocodeIndianLocation, registerUser } from '../services/api';

export const Register = ({ onRegister, onNavigate }) => {
  const navigate = useNavigate();
  const { setCurrentRole } = useBloodLink();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: USER_ROLES.DONOR,
    bloodGroup: 'O+',
    phone: '',
    address: '',
    state: 'West Bengal',
    city: 'Kolkata',
    consentAccepted: true
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [coordinates, setCoordinates] = useState(null);
  const [locationStatus, setLocationStatus] = useState('');

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.consentAccepted) {
      setError('Please confirm consent to share your contact details with verified blood banks for emergency coordination.');
      return;
    }

    setLoading(true);

    try {
      let registrationCoordinates = coordinates;
      if (!registrationCoordinates && formData.city.trim()) {
        const geocoded = await geocodeIndianLocation({ state: formData.state, city: formData.city });
        registrationCoordinates = { lat: Number(geocoded.location.lat), lng: Number(geocoded.location.lng) };
        setCoordinates(registrationCoordinates);
        setLocationStatus(`Using ${geocoded.location.displayName} for nearby matching.`);
      }
      if (!registrationCoordinates) {
        throw new Error('Add your city and state, or use your current location, so nearby donation matching can work.');
      }
      const formattedRole = formData.role.toLowerCase().replace('_', '');

      const response = await registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formattedRole,
        phone: formData.phone,
        bloodGroup: formData.bloodGroup,
        address: formData.address || [formData.city, formData.state].filter(Boolean).join(', '),
        consentAccepted: formData.consentAccepted,
        location: {
          lat: Number(registrationCoordinates.lat),
          lng: Number(registrationCoordinates.lng)
        }
      });

      if (response?.token) {
        localStorage.setItem('bloodlink_token', response.token);
      }

      if (response?.user) {
        localStorage.setItem('bloodlink_user', JSON.stringify(response.user));
      }

      setCurrentRole(formattedRole);

      if (formattedRole === 'hospital') {
        navigate('/hospital');
      } else if (formattedRole === 'bloodbank') {
        navigate('/bloodbank');
      } else {
        navigate('/donor');
      }
    } catch (error) {
      console.error('Registration failed:', error);
      setError(error.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Location services are not supported by this browser. Enter your state and city instead.');
      return;
    }
    if (!window.isSecureContext) {
      setLocationStatus('Location is available only on localhost or HTTPS. Open this site at http://localhost:3000, then try again.');
      return;
    }
    setLocationStatus('Getting your current location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({ lat: coords.latitude, lng: coords.longitude });
        setLocationStatus('✓ Precise coordinates captured for nearby matching.');
      },
      (positionError) => {
        if (positionError.code === positionError.PERMISSION_DENIED) {
          setLocationStatus('Location access was denied. You can proceed seamlessly by entering State and City below.');
        } else if (positionError.code === positionError.POSITION_UNAVAILABLE) {
          setLocationStatus('Device position unavailable. Please enter State and City.');
        } else {
          setLocationStatus('Location request timed out. Please enter State and City.');
        }
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 }
    );
  };

  return (
    <div style={{ maxWidth: '640px', margin: 'var(--spacing-8) auto' }}>
      <div
        className="card"
        style={{
          padding: 'var(--spacing-8)',
          borderRadius: 'var(--radius-2xl)',
          boxShadow: 'var(--shadow-xl)',
          border: '1px solid var(--color-border)',
          backgroundColor: '#FFFFFF'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-6)' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--gradient-primary)',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(23, 105, 255, 0.3)',
              marginBottom: 'var(--spacing-2)'
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fillOpacity="0.85" />
            </svg>
          </div>

          <h2 style={{ fontSize: 'var(--font-size-2xl)', color: 'var(--color-navy)', letterSpacing: '-0.02em' }}>
            Create Your Account
          </h2>

          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Join the verified network as a Voluntary Donor, Hospital, or Blood Bank
          </p>
        </div>

        {error && (
          <div
            style={{
              color: 'var(--color-danger)',
              marginBottom: 'var(--spacing-4)',
              padding: 'var(--spacing-3)',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-danger-bg)',
              border: '1px solid #FECACA',
              fontSize: 'var(--font-size-xs)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
          {/* Role Selector */}
          <Select
            label="Account Category"
            value={formData.role}
            onChange={(e) => handleChange('role', e.target.value)}
            options={[
              { value: USER_ROLES.DONOR, label: '🩸 Voluntary Blood Donor' },
              { value: USER_ROLES.HOSPITAL, label: '🏥 Hospital / Trauma Care Hub' },
              { value: USER_ROLES.BLOOD_BANK, label: '🏢 Certified Regional Blood Bank' }
            ]}
          />

          <Input
            label={formData.role === USER_ROLES.DONOR ? 'Full Legal Name' : 'Facility / Organization Name'}
            required
            placeholder={formData.role === USER_ROLES.DONOR ? 'Jane Doe' : 'Metro General Hospital'}
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-4)' }}>
            <Input
              label="Contact Phone"
              required
              placeholder="9876543210"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
            />

            {formData.role === USER_ROLES.DONOR ? (
              <Select
                label="Blood Group"
                value={formData.bloodGroup}
                onChange={(e) => handleChange('bloodGroup', e.target.value)}
                options={BLOOD_GROUPS}
              />
            ) : (
              <Input
                label="Registration License #"
                placeholder="e.g. WB-BL-2026-09"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
              />
            )}
          </div>

          {/* Location Fields */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-4)' }}>
            <Input
              label="State / Union Territory"
              placeholder="e.g. West Bengal"
              value={formData.state}
              onChange={(e) => handleChange('state', e.target.value)}
            />
            <Input
              label="City / District"
              placeholder="e.g. Kolkata"
              value={formData.city}
              onChange={(e) => handleChange('city', e.target.value)}
            />
          </div>

          <Input
            label="Full Address / Locality"
            placeholder="e.g. Sector V, Salt Lake, Kolkata"
            value={formData.address}
            onChange={(e) => handleChange('address', e.target.value)}
          />

          <div
            style={{
              padding: 'var(--spacing-3)',
              backgroundColor: 'var(--color-primary-50)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-primary-100)',
              fontSize: 'var(--font-size-xs)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--spacing-2)' }}>
              <span style={{ color: 'var(--color-navy)', fontWeight: '500' }}>
                📍 Geolocation matching enables instant proximity notifications:
              </span>
              <Button type="button" variant="secondary" size="sm" onClick={useCurrentLocation} style={{ fontSize: '11px' }}>
                Detect My GPS Location
              </Button>
            </div>
            {locationStatus && (
              <div style={{ marginTop: '6px', color: 'var(--color-primary)', fontWeight: '600' }}>
                {locationStatus}
              </div>
            )}
          </div>

          <Input
            label="Email Address"
            type="email"
            required
            placeholder="e.g. contact@domain.org"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            required
            placeholder="Create a strong password (min 6 characters)"
            value={formData.password}
            onChange={(e) => handleChange('password', e.target.value)}
          />

          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 'var(--spacing-2)',
              fontSize: 'var(--font-size-xs)',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              lineHeight: 1.4,
              marginTop: '4px'
            }}
          >
            <input
              type="checkbox"
              checked={formData.consentAccepted}
              onChange={(e) => handleChange('consentAccepted', e.target.checked)}
              style={{ marginTop: '2px', accentColor: 'var(--color-primary)' }}
            />
            <span>
              I consent to share my blood group and contact coordinates with certified medical facilities strictly for emergency donation matching.
            </span>
          </label>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            style={{ marginTop: 'var(--spacing-2)', borderRadius: 'var(--radius-md)', width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Registering Account...' : 'Complete Registration & Join Network →'}
          </Button>
        </form>

        <div
          style={{
            marginTop: 'var(--spacing-6)',
            textAlign: 'center',
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-text-secondary)'
          }}
        >
          Already registered?{' '}
          <button
            type="button"
            onClick={() => {
              if (onNavigate) {
                onNavigate('login');
              } else {
                navigate('/login');
              }
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-primary)',
              fontWeight: 'var(--font-weight-bold)',
              cursor: 'pointer',
              fontFamily: 'var(--font-family-base)'
            }}
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;
