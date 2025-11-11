import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom blue marker icon
const blueIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to fit bounds to all markers
const FitBounds = ({ shops }) => {
  const map = useMap();

  useEffect(() => {
    if (shops && shops.length > 0) {
      const bounds = shops
        .filter(shop => shop.location?.coordinates)
        .map(shop => [shop.location.coordinates[1], shop.location.coordinates[0]]);

      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [shops, map]);

  return null;
};

const ShopMap = ({ shops, selectedShop, onShopClick }) => {
  // Zimbabwe center coordinates
  const defaultCenter = [-17.8292, 31.0522]; // Harare, Zimbabwe
  const defaultZoom = 12;

  return (
    <div className="glass-econet rounded-3xl overflow-hidden shadow-lg" style={{ height: '600px' }}>
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds shops={shops} />

        {shops.map((shop) => {
          if (!shop.location?.coordinates || shop.location.coordinates.length !== 2) {
            return null;
          }

          // GeoJSON format is [longitude, latitude], Leaflet uses [latitude, longitude]
          const position = [shop.location.coordinates[1], shop.location.coordinates[0]];

          return (
            <Marker
              key={shop._id}
              position={position}
              icon={blueIcon}
              eventHandlers={{
                click: () => onShopClick && onShopClick(shop)
              }}
            >
              <Popup>
                <div className="p-2">
                  <h3 className="font-bold text-lg text-primary-800 mb-2">{shop.name}</h3>
                  <p className="text-sm text-gray-700 mb-1">
                    <strong>Code:</strong> {shop.code}
                  </p>
                  <p className="text-sm text-gray-700 mb-1">
                    <strong>Region:</strong> {shop.region}
                  </p>
                  <p className="text-sm text-gray-700 mb-1">
                    <strong>Address:</strong> {shop.address?.street}, {shop.address?.suburb}
                  </p>
                  <p className="text-sm text-gray-700 mb-1">
                    <strong>Phone:</strong> {shop.phone}
                  </p>
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Contact:</strong> {shop.contactPerson?.name}
                  </p>
                  <div className="flex gap-2 mt-3">
                    <span className={`inline-block px-2 py-1 text-xs font-bold rounded-full ${
                      shop.status === 'active'
                        ? 'bg-green-100 text-green-700 border border-green-200'
                        : 'bg-gray-100 text-gray-700 border border-gray-200'
                    }`}>
                      {shop.status}
                    </span>
                    {shop.configuration?.acceptsOnlineOrders && (
                      <span className="inline-block px-2 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                        Online Orders
                      </span>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default ShopMap;
