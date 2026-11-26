import React, { useEffect, useState } from 'react';
import BloodSearch from '../components/blood/BloodSearch';
import BloodBankCard from '../components/blood/BloodBankCard';
import MapView from '../components/map/MapView';
import Button from '../components/common/Button';
import { geocodeIndianLocation, getInventory, searchBloodBanks } from '../services/api';

export const SearchBlood = ({ onRequestBlood }) => {
  const [bloodBanks, setBloodBanks] = useState([]);
  const [allInventory, setAllInventory] = useState([]);
  const [selectedBank, setSelectedBank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentLocation, setCurrentLocation] = useState(null);
  const [searchCenter, setSearchCenter] = useState(null);
  const [searchCenterLabel, setSearchCenterLabel] = useState('');
  const [locationStatus, setLocationStatus] = useState('');
  const [activeFilters, setActiveFilters] = useState({
    bloodGroup: '', component: '', state: '', city: '', radius: '50'
  });

  const transformInventoryToBloodBanks = (inventory) => {
    const banks = {};

    inventory.forEach((item) => {
      if (item.expired || !item.bloodBankId) return;

      const bank = item.bloodBankId;

      if (!banks[bank._id]) {
        banks[bank._id] = {
          id: bank._id,
          name: bank.name,
          location: bank.address,
          address: bank.address,
          city: 'Kolkata',
          state: 'West Bengal',
          distanceKm: null,
          phone: bank.phone,
          operatingHours: '24/7 Service',
          availableUnits: 0,
          components: {},
          status: 'Available',
          lastUpdated: item.updatedAt,
          coordinates: {
            lat: bank.location?.lat,
            lng: bank.location?.lng
          },
          verified: true
        };
      }

      const componentName = item.component
        .replace('_', ' ')
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());

      banks[bank._id].components[componentName] =
        (banks[bank._id].components[componentName] || 0) + item.units;

      banks[bank._id].availableUnits += item.units;

      if (new Date(item.updatedAt) > new Date(banks[bank._id].lastUpdated)) {
        banks[bank._id].lastUpdated = item.updatedAt;
      }
    });

    return Object.values(banks);
  };

  useEffect(() => {
    const loadInventory = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await getInventory();
        const inventory = response.inventory || [];

        setAllInventory(inventory);
        setBloodBanks(transformInventoryToBloodBanks(inventory));
      } catch (err) {
        console.error('Failed to load blood inventory:', err);
        setError(err.message || 'Failed to load blood inventory.');
      } finally {
        setLoading(false);
      }
    };

    loadInventory();
  }, []);

  const handleSearch = (filters = activeFilters, locationOverride = null) => {
    setActiveFilters(filters);
    const runSearch = async () => {
      setLoading(true);
      setError('');
      try {
        let searchLocation = locationOverride;
        let centerLabel = locationOverride ? 'your current location' : '';

        if (!searchLocation && filters.city?.trim()) {
          setLocationStatus(`Locating ${filters.city.trim()}${filters.state?.trim() ? `, ${filters.state.trim()}` : ''}…`);
          const geocoded = await geocodeIndianLocation({ state: filters.state, city: filters.city });
          searchLocation = geocoded.location;
          centerLabel = geocoded.location.displayName || `${filters.city.trim()}, ${filters.state?.trim() || 'India'}`;
          setSearchCenter(searchLocation);
          setSearchCenterLabel(centerLabel);
        } else if (searchLocation) {
          setSearchCenter(searchLocation);
          setSearchCenterLabel(centerLabel);
        }

        if (searchLocation) {
          const response = await searchBloodBanks({
            bloodGroup: filters.bloodGroup || undefined,
            component: filters.component ? filters.component.replace(/\s+/g, '_').toUpperCase() : undefined,
            latitude: searchLocation.lat,
            longitude: searchLocation.lng,
            radius: filters.radius || 25
          });

          const grouped = {};
          (response.results || []).forEach((item) => {
            const bank = item.bloodBank;
            if (!bank) return;
            if (!grouped[bank.id]) {
              grouped[bank.id] = {
                id: bank.id,
                name: bank.name,
                location: bank.address,
                address: bank.address,
                city: '',
                state: '',
                distanceKm: item.distance,
                phone: bank.phone,
                operatingHours: '24/7 Service',
                availableUnits: 0,
                components: {},
                status: 'Available',
                lastUpdated: item.lastUpdated,
                coordinates: bank.location,
                verified: true
              };
            }
            const componentName = item.component.replace('_', ' ').toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
            grouped[bank.id].components[componentName] = (grouped[bank.id].components[componentName] || 0) + item.units;
            grouped[bank.id].availableUnits += item.units;
          });
          setBloodBanks(Object.values(grouped).sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)));
          setSelectedBank(null);
          setLocationStatus(`Showing ${Object.keys(grouped).length} verified facility result(s) within ${filters.radius || 25} km of ${centerLabel}, ordered by proximity.`);
          return;
        }

        const { bloodGroup, component, state, city, location } = filters;
        let filteredInventory = allInventory.filter((item) => !item.expired);

        if (bloodGroup && bloodGroup.trim() !== '') {
          filteredInventory = filteredInventory.filter(
            (item) => item.bloodGroup?.toUpperCase() === bloodGroup.trim().toUpperCase()
          );
        }

        if (component && component.trim() !== '') {
          const normComponent = component.replace(/_/g, ' ').trim().toLowerCase();
          filteredInventory = filteredInventory.filter((item) => {
            const itemComp = (item.component || '').replace(/_/g, ' ').trim().toLowerCase();
            return itemComp.includes(normComponent) || normComponent.includes(itemComp);
          });
        }

        const filteredBanks = transformInventoryToBloodBanks(filteredInventory).filter(
          (bank) => {
            const bankName = (bank.name || '').toLowerCase();
            const bankAddress = (bank.address || '').toLowerCase();
            const bankCity = (bank.city || '').toLowerCase();
            const bankState = (bank.state || '').toLowerCase();

            if (state && state.trim() !== '') {
              const s = state.trim().toLowerCase();
              const matchesState = bankState.includes(s) || bankAddress.includes(s);
              if (!matchesState) return false;
            }

            if (city && city.trim() !== '') {
              const c = city.trim().toLowerCase();
              const matchesCity = bankCity.includes(c) || bankAddress.includes(c) || bankName.includes(c);
              if (!matchesCity) return false;
            }

            if (location && location.trim() !== '') {
              const loc = location.trim().toLowerCase();
              const matchesLoc = bankName.includes(loc) || bankAddress.includes(loc) || bankCity.includes(loc) || bankState.includes(loc);
              if (!matchesLoc) return false;
            }

            return true;
          }
        );

        setBloodBanks(filteredBanks);
        setSelectedBank(null);
        setSearchCenter(null);
        setSearchCenterLabel('');
        setLocationStatus('Enter an Indian city to search regional inventory, or use your GPS coordinates.');
      } catch (err) {
        setError(err.message || 'Unable to search available blood.');
      } finally {
        setLoading(false);
      }
    };

    runSearch();
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Location services are not supported by this browser. Search with State and City instead.');
      return;
    }
    if (!window.isSecureContext) {
      setLocationStatus('Location is available only on localhost or HTTPS. Open this site at http://localhost:3000, then try again.');
      return;
    }
    setLocationStatus('Getting your location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const location = { lat: coords.latitude, lng: coords.longitude };
        setCurrentLocation(location);
        setSearchCenter(location);
        setSearchCenterLabel('your current location');
        setLocationStatus('GPS active. Searching nearby blood-bank availability…');
        handleSearch(activeFilters, location);
      },
      (positionError) => {
        if (positionError.code === positionError.PERMISSION_DENIED) {
          setLocationStatus('Browser location permission denied. You can still search by State and City.');
        } else if (positionError.code === positionError.POSITION_UNAVAILABLE) {
          setLocationStatus('Device position unavailable. Please search by State and City.');
        } else {
          setLocationStatus('Location request timed out. Please search by State and City.');
        }
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: 'var(--font-size-3xl)', color: 'var(--color-navy)', letterSpacing: '-0.02em' }}>
          Blood Availability Search
        </h1>
        <p
          style={{
            color: 'var(--color-text-secondary)',
            fontSize: 'var(--font-size-sm)',
            marginTop: '4px'
          }}
        >
          Search current BloodLink inventory by city, radius, blood group, and component.
        </p>
      </div>

      <BloodSearch onSearch={handleSearch} initialFilters={activeFilters} />

      {/* GPS Location Bar */}
      <div
        className="card"
        style={{
          padding: 'var(--spacing-4) var(--spacing-6)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 'var(--spacing-4)',
          flexWrap: 'wrap',
          borderRadius: 'var(--radius-lg)',
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--color-border)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.1rem' }}>📍</span>
            <strong style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-navy)' }}>
              Proximity GPS Radar
            </strong>
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
            {locationStatus || 'Click to detect your current position for precise radial proximity search.'}
          </div>
          {currentLocation && searchCenterLabel === 'your current location' && (
            <div style={{ marginTop: '4px', fontSize: '11px', color: 'var(--color-success)', fontWeight: '600' }}>
              ✓ Live GPS active — results and radar map are centered around you.
            </div>
          )}
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={useCurrentLocation}
          style={{ borderRadius: 'var(--radius-full)' }}
        >
          <span>🎯</span> Detect My GPS Location
        </Button>
      </div>

      {loading && (
        <div style={{ padding: 'var(--spacing-8)', textAlign: 'center', color: 'var(--color-primary)' }}>
          <div style={{ fontSize: '2rem', animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</div>
          <div style={{ marginTop: 'var(--spacing-2)', fontWeight: '600' }}>Scanning verified inventory network...</div>
        </div>
      )}

      {error && (
        <div
          style={{
            color: 'var(--color-danger)',
            backgroundColor: 'var(--color-danger-bg)',
            padding: 'var(--spacing-4)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid #FECACA',
            fontSize: 'var(--font-size-sm)'
          }}
        >
          {error}
        </div>
      )}

      {!loading && !error && (
        <div
          className="search-page-layout"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.1fr 1fr',
            gap: 'var(--spacing-6)',
            alignItems: 'flex-start'
          }}
        >
          {/* Results List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: 'var(--spacing-2)',
                borderBottom: '1px solid var(--color-border)'
              }}
            >
              <h3 style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-navy)' }}>
                Verified Depots ({bloodBanks.length})
              </h3>

              <span className="badge badge-info" style={{ fontSize: '10px' }}>
                BloodLink inventory
              </span>
            </div>

            {bloodBanks.length === 0 ? (
              <div
                className="card"
                style={{
                  padding: 'var(--spacing-8)',
                  textAlign: 'center',
                  color: 'var(--color-text-secondary)',
                  backgroundColor: '#FFFFFF'
                }}
              >
                <div style={{ fontSize: '2.5rem', marginBottom: 'var(--spacing-2)' }}>🔍</div>
                <div style={{ fontWeight: '700', color: 'var(--color-navy)' }}>No Facilities Found</div>
                <div style={{ fontSize: 'var(--font-size-xs)', marginTop: '4px' }}>
                  No currently usable BloodLink inventory matches this group, component, city, and radius. Try widening the radius or changing the component.
                </div>
                <a
                  href="https://www.eraktkosh.mohfw.gov.in/BLDAHIMS/bloodbank/stockAvailability.cnt"
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-block', marginTop: 'var(--spacing-3)', color: 'var(--color-primary)', fontSize: 'var(--font-size-sm)', fontWeight: '600' }}
                >
                  Check official India-wide eRaktKosh availability ↗
                </a>
              </div>
            ) : (
              bloodBanks.map((bank) => (
                <BloodBankCard
                  key={bank.id}
                  bloodBank={bank}
                  selectedGroup={activeFilters.bloodGroup}
                  selectedComponent={activeFilters.component}
                  onRequestBlood={onRequestBlood}
                  onViewDetails={(b) => {
                    setSelectedBank(b);
                    if (b.coordinates) setSearchCenter(b.coordinates);
                  }}
                />
              ))
            )}
          </div>

          {/* Interactive Map View (Sticky) */}
          <div
            className="search-map-container"
            style={{
              position: 'sticky',
              top: 'calc(var(--navbar-height) + 16px)'
            }}
          >
            <MapView
              center={selectedBank?.coordinates || searchCenter || currentLocation}
              bloodBanks={bloodBanks}
              height="540px"
              onSelectMarker={(bank) => setSelectedBank(bank)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBlood;
