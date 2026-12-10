import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet default icon issues in React
const citizenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const collectorIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const recyclerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface MapComponentProps {
  center?: [number, number];
  zoom?: number;
  citizenPos?: [number, number];
  collectorPos?: [number, number];
  recyclerPos?: [number, number];
  waypoints?: Array<{ latitude: number; longitude: number }>;
  heatZones?: Array<{ ward: string; lat: number; lng: number; intensity: number; waste_kg: number }>;
  height?: string;
}

// Helper to auto-recenter map when coordinates change
function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

export const MapComponent: React.FC<MapComponentProps> = ({
  center = [19.1197, 72.8468],
  zoom = 13,
  citizenPos,
  collectorPos,
  recyclerPos,
  waypoints = [],
  heatZones = [],
  height = '400px'
}) => {
  const polylineCoords = waypoints.map(w => [w.latitude, w.longitude] as [number, number]);

  return (
    <div style={{ height, width: '100%' }} className="relative rounded-2xl overflow-hidden shadow-inner border border-slate-200">
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <RecenterMap center={center} />
        
        {/* OpenStreetMap Tile Layer */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Citizen House Marker */}
        {citizenPos && (
          <Marker position={citizenPos} icon={citizenIcon}>
            <Popup>
              <div className="text-xs font-semibold p-1">
                <span className="text-emerald-700 font-bold block">Pickup Location (Citizen)</span>
                Doorstep Scrap Pickup Point
              </div>
            </Popup>
          </Marker>
        )}

        {/* Collector Live Moving Marker */}
        {collectorPos && (
          <Marker position={collectorPos} icon={collectorIcon}>
            <Popup>
              <div className="text-xs font-semibold p-1">
                <span className="text-amber-700 font-bold block">EcoCycle Collector (Live Tempo)</span>
                Speed: ~20 km/h | On the way
              </div>
            </Popup>
          </Marker>
        )}

        {/* Recycler Processing Hub Marker */}
        {recyclerPos && (
          <Marker position={recyclerPos} icon={recyclerIcon}>
            <Popup>
              <div className="text-xs font-semibold p-1">
                <span className="text-blue-700 font-bold block">Authorized Recycler Hub</span>
                GreenEarth Polymers Plant
              </div>
            </Popup>
          </Marker>
        )}

        {/* Turn-by-Turn Route Polyline */}
        {polylineCoords.length > 0 && (
          <Polyline
            positions={polylineCoords}
            pathOptions={{ color: '#059669', weight: 4, dashArray: '8, 8' }}
          />
        )}

        {/* Ward Heatmap Circles for Municipal Governance */}
        {heatZones.map((zone, idx) => (
          <Circle
            key={idx}
            center={[zone.lat, zone.lng]}
            radius={zone.intensity * 1200}
            pathOptions={{
              color: zone.intensity > 0.8 ? '#ef4444' : zone.intensity > 0.6 ? '#f59e0b' : '#10b981',
              fillColor: zone.intensity > 0.8 ? '#ef4444' : zone.intensity > 0.6 ? '#f59e0b' : '#10b981',
              fillOpacity: 0.35
            }}
          >
            <Popup>
              <div className="text-xs p-1">
                <p className="font-bold text-slate-900">{zone.ward}</p>
                <p className="text-slate-600">Total Scrap Collected: <span className="font-bold">{zone.waste_kg} kg</span></p>
                <p className="text-slate-600">Collection Density: <span className="font-bold text-amber-600">{Math.round(zone.intensity * 100)}%</span></p>
              </div>
            </Popup>
          </Circle>
        ))}
      </MapContainer>
    </div>
  );
};
