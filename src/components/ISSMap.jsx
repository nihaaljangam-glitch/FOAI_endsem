import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useDashboard } from '../context/DashboardContext';
import { RefreshCw, Users } from 'lucide-react';
import axios from 'axios';

// Custom ISS Icon
const issIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 30],
  iconAnchor: [25, 15],
  popupAnchor: [0, -15],
});

// Component to recenter map when ISS moves
const RecenterAutomatically = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng]);
  }, [lat, lng, map]);
  return null;
};

const ISSMap = () => {
  const { issData, fetchISSLocation, astronauts } = useDashboard();
  const { position, speed, path } = issData;
  const [locationName, setLocationName] = useState('Ocean / Unknown');

  useEffect(() => {
    // Reverse geocode to get location name
    const getLocationName = async () => {
      if (position.lat === 0 && position.lng === 0) return;
      try {
        const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.lat}&lon=${position.lng}&zoom=10`);
        if (res.data && res.data.display_name) {
          const parts = res.data.display_name.split(',');
          setLocationName(parts.slice(0, 2).join(', '));
        } else {
          setLocationName('Ocean / Unknown Location');
        }
      } catch (error) {
        setLocationName('Ocean / Unknown Location');
      }
    };
    
    getLocationName();
  }, [position.lat, position.lng]);

  const polylinePositions = path.map(p => [p.lat, p.lng]);

  return (
    <div className="bg-card text-card-foreground rounded-xl shadow-lg border border-border overflow-hidden">
      <div className="p-4 border-b border-border flex justify-between items-center bg-muted/30">
        <div>
          <h2 className="text-xl font-bold">Live ISS Tracker</h2>
          <p className="text-sm text-muted-foreground">{locationName}</p>
        </div>
        <button 
          onClick={fetchISSLocation}
          className="p-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-full transition-colors"
          title="Refresh Location"
        >
          <RefreshCw size={18} />
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-0">
        <div className="md:col-span-3 h-[400px] relative">
          {position.lat !== 0 && (
            <MapContainer 
              center={[position.lat, position.lng]} 
              zoom={4} 
              style={{ height: '100%', width: '100%', zIndex: 10 }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              />
              <Marker position={[position.lat, position.lng]} icon={issIcon}>
                <Popup>
                  <div className="text-center font-semibold">
                    ISS is here!<br />
                    Speed: {speed.toFixed(2)} km/h
                  </div>
                </Popup>
              </Marker>
              {polylinePositions.length > 1 && (
                <Polyline positions={polylinePositions} color="red" weight={3} opacity={0.7} />
              )}
              <RecenterAutomatically lat={position.lat} lng={position.lng} />
            </MapContainer>
          )}
          {position.lat === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/20">
              <span className="animate-pulse">Locating ISS...</span>
            </div>
          )}
        </div>
        
        <div className="p-4 bg-muted/10 flex flex-col gap-4 border-l border-border">
          <div className="bg-background rounded-lg p-3 border border-border">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Current Speed</p>
            <p className="text-2xl font-bold font-mono text-primary">
              {speed > 0 ? speed.toFixed(0) : '---'} <span className="text-sm font-normal text-foreground">km/h</span>
            </p>
          </div>
          
          <div className="bg-background rounded-lg p-3 border border-border">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Coordinates</p>
            <p className="font-mono text-sm mt-1">Lat: {position.lat.toFixed(4)}</p>
            <p className="font-mono text-sm">Lng: {position.lng.toFixed(4)}</p>
          </div>
          
          <div className="bg-background rounded-lg p-3 border border-border">
             <div className="flex items-center justify-between mb-2">
               <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">People in Space</p>
               <Users size={14} className="text-primary" />
             </div>
             <p className="text-2xl font-bold text-primary">{astronauts.total}</p>
             <div className="mt-2 flex flex-wrap gap-1">
               {astronauts.list.slice(0, 3).map((a, i) => (
                 <span key={i} className="text-[10px] bg-muted px-2 py-1 rounded-full">{a.name}</span>
               ))}
               {astronauts.list.length > 3 && (
                 <span className="text-[10px] bg-muted px-2 py-1 rounded-full">+{astronauts.list.length - 3}</span>
               )}
             </div>
          </div>
          
          <div className="bg-background rounded-lg p-3 border border-border mt-auto">
             <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Path History</p>
             <p className="text-sm font-medium">{path.length} positions tracked</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ISSMap;
