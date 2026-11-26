import React, { useState } from 'react';
import Button from '../common/Button';
import Select from '../common/Select';
import Input from '../common/Input';
import { BLOOD_GROUPS, BLOOD_COMPONENTS } from '../../utils/constants';

export const BloodSearch = ({ onSearch, initialFilters = {} }) => {
  const [bloodGroup, setBloodGroup] = useState(initialFilters.bloodGroup ?? '');
  const [component, setComponent] = useState(initialFilters.component ?? '');
  const [state, setState] = useState(initialFilters.state ?? '');
  const [city, setCity] = useState(initialFilters.city ?? '');
  const [radius, setRadius] = useState(initialFilters.radius ?? '50');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ bloodGroup, component, state, city, radius });
    }
  };

  const handleReset = () => {
    setBloodGroup('');
    setComponent('');
    setState('');
    setCity('');
    setRadius('25');
    if (onSearch) {
      onSearch({ bloodGroup: '', component: '', state: '', city: '', radius: '25' });
    }
  };

  const quickGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div
      className="card"
      style={{
        padding: 'var(--spacing-6)',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow-md)',
        border: '1px solid var(--color-border)',
        backgroundColor: '#FFFFFF'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--spacing-2)', marginBottom: 'var(--spacing-4)' }}>
        <div>
          <div className="badge badge-primary" style={{ marginBottom: 'var(--spacing-1)' }}>
            Real-Time Network Search
          </div>
          <h2 style={{ fontSize: 'var(--font-size-xl)', color: 'var(--color-navy)' }}>
            Find Blood & Platelets Near You
          </h2>
          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
            Filter by blood type, component, and geographic radius across India.
          </p>
        </div>

        {/* Quick Blood Group Chips */}
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-text-muted)', marginRight: '4px' }}>
            QUICK PICK:
          </span>
          {quickGroups.map((bg) => (
            <button
              key={bg}
              type="button"
              onClick={() => {
                setBloodGroup(bg);
                if (onSearch) onSearch({ bloodGroup: bg, component, state, city, radius });
              }}
              style={{
                padding: '3px 8px',
                borderRadius: 'var(--radius-full)',
                fontFamily: 'var(--font-family-heading)',
                fontSize: '11px',
                fontWeight: '700',
                cursor: 'pointer',
                border: bloodGroup === bg ? '1.5px solid var(--color-primary)' : '1px solid var(--color-border)',
                backgroundColor: bloodGroup === bg ? 'var(--color-primary)' : 'var(--color-primary-50)',
                color: bloodGroup === bg ? '#FFFFFF' : 'var(--color-navy)',
                transition: 'all var(--transition-fast)'
              }}
            >
              {bg}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 'var(--spacing-4)',
            alignItems: 'flex-start'
          }}
        >
          {/* Blood Group */}
          <Select
            label="Blood Group"
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
            options={BLOOD_GROUPS}
            placeholder="All Groups"
          />

          {/* Blood Component */}
          <Select
            label="Component"
            value={component}
            onChange={(e) => setComponent(e.target.value)}
            options={BLOOD_COMPONENTS}
            placeholder="All Components"
          />

          {/* State */}
          <Input
            label="State / Union Territory"
            placeholder="e.g. West Bengal"
            value={state}
            onChange={(e) => setState(e.target.value)}
          />

          {/* District / City */}
          <Input
            label="District / City"
            placeholder="e.g. Kolkata"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />

          {/* Search Radius */}
          <Select
            label="Search Radius"
            value={radius}
            onChange={(e) => setRadius(e.target.value)}
            options={[
              { value: '5', label: 'Within 5 km' },
              { value: '10', label: 'Within 10 km' },
              { value: '15', label: 'Within 15 km' },
              { value: '25', label: 'Within 25 km' },
              { value: '50', label: 'Within 50 km' },
              { value: '75', label: 'Within 75 km' },
              { value: '100', label: 'Within 100 km' },
              { value: '250', label: 'Within 250 km' }
            ]}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-3)', marginTop: 'var(--spacing-5)' }}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            style={{ borderRadius: 'var(--radius-md)' }}
          >
            Reset Filters
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            style={{ borderRadius: 'var(--radius-md)', padding: '0.55rem 1.4rem' }}
          >
            <span>🔍</span> Search Available Stock
          </Button>
        </div>
      </form>
    </div>
  );
};

export default BloodSearch;
