import { useEffect, useRef } from 'react';
import L from 'leaflet';

const ARGENTINA_CENTER = [-38.4161, -63.6167];

function createVendorTooltip(vendor) {
  const content = document.createElement('div');
  content.className = 'vendor-map-tooltip-content';

  const name = document.createElement('strong');
  name.textContent = `${vendor.nombre} ${vendor.apellido}`;
  content.append(name);

  const products = document.createElement('p');
  const productNames = vendor.productos || [];
  products.textContent = productNames.length
    ? `Ofrece ${productNames.slice(0, 3).join(', ')}${productNames.length > 3 ? ' y otros productos.' : '.'}`
    : 'No tiene productos publicados por el momento.';
  content.append(products);

  return content;
}

export default function VendorLocationsMap({ vendors, origin, radioKm, onVendorHover }) {
  const mapElement = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    if (!mapElement.current) return undefined;

    const map = L.map(mapElement.current).setView(
      origin ? [origin.latitud, origin.longitud] : ARGENTINA_CENTER,
      origin ? 13 : 4,
    );
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();
    if (!origin) return;

    const originPoint = [origin.latitud, origin.longitud];
    L.circle(originPoint, {
      radius: Number(radioKm) * 1000,
      className: 'nearby-search-radius',
    }).addTo(markersLayer);

    const points = [originPoint];
    vendors.forEach((vendor) => {
      if (!Number.isFinite(vendor.latitud) || !Number.isFinite(vendor.longitud)) return;
      const point = [vendor.latitud, vendor.longitud];
      points.push(point);

      const marker = L.marker(point, {
        icon: L.divIcon({
          className: 'nearby-vendor-marker',
          html: '<span></span>',
          iconSize: [28, 36],
          iconAnchor: [14, 34],
        }),
        title: `${vendor.nombre} ${vendor.apellido}`,
      });
      marker.on('mouseover', () => onVendorHover(vendor.idUsuario));
      marker.on('mouseout', () => onVendorHover(null));
      marker
        .bindTooltip(createVendorTooltip(vendor), {
          direction: 'top',
          offset: [0, -30],
          opacity: 1,
          className: 'vendor-map-tooltip',
        })
        .addTo(markersLayer);
    });

    map.fitBounds(L.latLngBounds(points), { padding: [24, 24], maxZoom: 14 });
  }, [vendors, origin, radioKm, onVendorHover]);

  return (
    <section className="vendor-locations-section" aria-label="Ubicación de vendedores cercanos">
      <div className="vendor-locations-heading">
        <strong>Vendedores en el mapa</strong>
        <span>{vendors.length} {vendors.length === 1 ? 'ubicación' : 'ubicaciones'}</span>
      </div>
      <div
        className="vendor-locations-map"
        ref={mapElement}
        role="application"
        aria-label={`Mapa con ${vendors.length} vendedores cercanos`}
      />
      <p className="vendor-locations-help">Pasá el mouse sobre un marcador para ver el vendedor y sus productos.</p>
    </section>
  );
}
