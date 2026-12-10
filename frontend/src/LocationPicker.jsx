import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';

const ARGENTINA_CENTER = [-38.4161, -63.6167];

export default function LocationPicker({ latitud, longitud, onChange, label = 'Ubicación' }) {
  const mapElement = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!mapElement.current) return undefined;

    const hasLocation = Number.isFinite(latitud) && Number.isFinite(longitud);
    const map = L.map(mapElement.current).setView(
      hasLocation ? [latitud, longitud] : ARGENTINA_CENTER,
      hasLocation ? 14 : 4,
    );
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    map.on('click', (event) => {
      setLocation(event.latlng.lat, event.latlng.lng, true);
    });
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (Number.isFinite(latitud) && Number.isFinite(longitud)) {
      setMarker(latitud, longitud, false);
    }
  }, [latitud, longitud]);

  const setMarker = (latitude, longitude, recenter) => {
    const map = mapRef.current;
    if (!map) return;

    const point = [latitude, longitude];
    if (markerRef.current) {
      markerRef.current.setLatLng(point);
    } else {
      markerRef.current = L.marker(point, {
        icon: L.divIcon({
          className: 'location-marker',
          html: '<span></span>',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        }),
        title: label,
      }).addTo(map);
    }
    if (recenter) map.setView(point, Math.max(map.getZoom(), 14));
  };

  const setLocation = (latitude, longitude, recenter = false) => {
    setError('');
    setMarker(latitude, longitude, recenter);
    onChangeRef.current(latitude, longitude);
  };

  const locateMe = () => {
    if (!navigator.geolocation) {
      setError('Este navegador no permite obtener la ubicación.');
      return;
    }

    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation(coords.latitude, coords.longitude, true);
        setLocating(false);
      },
      (locationError) => {
        setError(locationError.code === 1
          ? 'No se concedió permiso para acceder a la ubicación.'
          : 'No pudimos obtener la ubicación. Marcala directamente en el mapa.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="location-picker">
      <div className="location-picker-heading">
        <strong>{label}</strong>
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={locateMe} disabled={locating}>
          <i className="bi bi-crosshair me-1" />
          {locating ? 'Buscando...' : 'Usar mi ubicación'}
        </button>
      </div>
      <p className="location-picker-help">Hacé clic en el mapa para elegir o ajustar el punto.</p>
      <div className="location-picker-map" ref={mapElement} role="application" aria-label={`Mapa para elegir ${label}`} />
      {error && <p className="location-picker-error" role="alert">{error}</p>}
      {Number.isFinite(latitud) && Number.isFinite(longitud) && (
        <p className="location-picker-coordinates">
          Ubicación seleccionada ({latitud.toFixed(5)}, {longitud.toFixed(5)})
        </p>
      )}
    </div>
  );
}
