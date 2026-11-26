import React, { useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Component to dynamically animate the map when the center changes
const MapUpdater = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, zoom, {
        duration: 1.5,
        easeLinearity: 0.25
      });
    }
  }, [center, zoom, map]);
  return null;
};

// Custom DivIcons for healthcare markers
const createCustomIcon = (type, label = '') => {
  let bgColor = '#1769FF';
  let symbol = '🩸';

  if (type === 'hospital') {
    bgColor = '#EF4444';
    symbol = '🏥';
  } else if (type === 'bloodbank') {
    bgColor = '#21C8D8';
    symbol = '🏢';
  } else if (type === 'donor') {
    bgColor = '#10B981';
    symbol = '👤';
  }

  const html = `
    <div style="
      background-color: ${bgColor};
      color: white;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 10px rgba(16, 42, 86, 0.25);
      border: 2px solid white;
      font-size: 15px;
      position: relative;
    ">
      <span>${symbol}</span>
      ${label ? `<div style="
        position: absolute;
        top: -18px;
        background: rgba(16, 42, 86, 0.9);
        color: white;
        padding: 2px 6px;
        border-radius: 4px;
        font-size: 9px;
        font-weight: 700;
        white-space: nowrap;
        box-shadow: 0 2px 4px rgba(0,0,0,0.15);
      ">${label}</div>` : ''}
    </div>
  `;

  return L.divIcon({
    html,
    className: 'bloodlink-map-marker',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18]
  });
};

export const MapView = ({
  center,
  zoom = 12,
  bloodBanks = [],
  markers = [],
  hospitalLocation = null,
  donors = [],
  onSelectMarker,
  onMarkerSelect,
  height = '460px',
  className = ''
}) => {
  const activeBloodBanks = bloodBanks.length > 0 ? bloodBanks : markers;
  const handleMarkerSelect = onSelectMarker || onMarkerSelect;

  // Determine dynamic map center
  const mapCenter = useMemo(() => {
    if (center && center.lat && center.lng) {
      return [center.lat, center.lng];
    }
    if (hospitalLocation && hospitalLocation.lat && hospitalLocation.lng) {
      return [hospitalLocation.lat, hospitalLocation.lng];
    }
    if (activeBloodBanks.length > 0 && activeBloodBanks[0].coordinates) {
      return [activeBloodBanks[0].coordinates.lat, activeBloodBanks[0].coordinates.lng];
    }
    // Default fallback (Kolkata)
    return [22.5726, 88.3639];
  }, [center, hospitalLocation, activeBloodBanks]);

  const hospitalIcon = useMemo(() => createCustomIcon('hospital', 'HOSPITAL'), []);
  const bloodBankIcon = useMemo(() => createCustomIcon('bloodbank', 'DEPOT'), []);
  const donorIcon = useMemo(() => createCustomIcon('donor', 'DONOR'), []);

  return (
    <div
      className={`card ${className}`.trim()}
      style={{
        position: 'relative',
        height,
        width: '100%',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
        padding: 0,
        boxShadow: 'var(--shadow-md)',
        border: '1px solid var(--color-border)'
      }}
    >
      {/* Legend Badge */}
      <div
        style={{
          position: 'absolute',
          top: 'var(--spacing-3)',
          right: 'var(--spacing-3)',
          zIndex: 1000,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          padding: 'var(--spacing-3) var(--spacing-4)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-md)',
          fontSize: 'var(--font-size-xs)',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          backdropFilter: 'blur(8px)',
          border: '1px solid var(--color-border)'
        }}
      >
        <div style={{ fontWeight: 'var(--font-weight-bold)', color: 'var(--color-navy)', fontFamily: 'var(--font-family-heading)' }}>
          Map Radar Legend
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>🏢</span> <span>Blood Bank Depots</span>
        </div>
        {hospitalLocation && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>🏥</span> <span>Emergency Hospital Site</span>
          </div>
        )}
        {donors.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>👤</span> <span>Eligible Donor Radius</span>
          </div>
        )}
      </div>

      <MapContainer
        center={mapCenter}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ width: '100%', height: '100%' }}
      >
        <MapUpdater center={mapCenter} zoom={zoom > 14 ? zoom : 14} />

        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {hospitalLocation && hospitalLocation.lat && hospitalLocation.lng && (
          <Marker position={[hospitalLocation.lat, hospitalLocation.lng]} icon={hospitalIcon}>
            <Popup>
              <div style={{ fontWeight: 'bold', color: 'var(--color-danger)' }}>
                🏥 {hospitalLocation.name || 'Emergency Hospital Requisition Point'}
              </div>
              <div style={{ marginTop: '4px', fontSize: '11px' }}>{hospitalLocation.address || 'Active Emergency Zone'}</div>
            </Popup>
          </Marker>
        )}

        {activeBloodBanks.map((bank) => {
          if (!bank.coordinates?.lat || !bank.coordinates?.lng) return null;
          return (
            <Marker
              key={bank.id}
              position={[bank.coordinates.lat, bank.coordinates.lng]}
              icon={bloodBankIcon}
              eventHandlers={{
                click: () => handleMarkerSelect && handleMarkerSelect(bank)
              }}
            >
              <Popup>
                <div>
                  <strong style={{ fontSize: '13px', color: 'var(--color-navy)' }}>
                    🏢 {bank.name}
                  </strong>
                  <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                    📍 {bank.location || bank.address}
                  </div>
                  <div style={{ fontSize: '11px', marginTop: '4px', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                    Stock Units Ready: {bank.availableUnits}
                  </div>
                  {bank.components && (
                    <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                      Whole: {bank.components['Whole Blood'] || 0} | Platelets: {bank.components['Platelets'] || 0} | Plasma: {bank.components['Plasma'] || 0}
                    </div>
                  )}
                  <div style={{ fontSize: '10px', color: '#16a34a', marginTop: '4px' }}>
                    📞 {bank.phone}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {donors.map((donor) => {
          const coords = donor.approxCoordinates || donor.coordinates;
          if (!coords?.lat || !coords?.lng) return null;
          return (
            <React.Fragment key={donor.id}>
              <Circle
                center={[coords.lat, coords.lng]}
                radius={600}
                pathOptions={{ fillColor: '#10B981', fillOpacity: 0.18, color: '#10B981', weight: 1.5, dashArray: '4, 4' }}
              />
              <Marker position={[coords.lat, coords.lng]} icon={donorIcon}>
                <Popup>
                  <div>
                    <strong style={{ color: '#065F46' }}>👤 Voluntary Donor ({donor.bloodGroup})</strong>
                    <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                      Status: <strong>{donor.eligibility || 'Eligible'}</strong>
                    </div>
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default MapView;
