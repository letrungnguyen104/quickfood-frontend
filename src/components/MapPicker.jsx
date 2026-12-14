import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });
  return position === null ? null : <Marker position={position}></Marker>;
}

export default function MapPicker({ position, setPosition }) {
  const defaultCenter = [16.047079, 108.206230]; 
  const center = position ? [position.lat, position.lng] : defaultCenter;
  const cartoApiKey = import.meta.env.VITE_CARTO_API_KEY?.trim();

  return (
    <div className="h-[300px] w-full rounded-xl overflow-hidden border border-gray-200 relative z-0">
      <MapContainer 
        center={center} 
        zoom={13} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
      >
        {cartoApiKey && (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url={`https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoApiKey)}`}
          />
        )}
        <LocationMarker position={position} setPosition={setPosition} />
      </MapContainer>
      <div className="absolute bottom-2 left-2 z-[400] bg-white/90 px-3 py-1 rounded shadow text-xs font-medium text-gray-700 pointer-events-none">
        {cartoApiKey
          ? 'Click on the map to pin location'
          : 'Set VITE_CARTO_API_KEY in .env to load map tiles'}
      </div>
    </div>
  );
}