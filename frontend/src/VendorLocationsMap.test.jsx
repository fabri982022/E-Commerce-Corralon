import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import L from 'leaflet';
import VendorLocationsMap from './VendorLocationsMap';

vi.mock('leaflet', () => {
  const map = {
    setView: vi.fn(),
    fitBounds: vi.fn(),
    remove: vi.fn(),
  };
  map.setView.mockReturnValue(map);

  const layer = {
    addTo: vi.fn(),
    clearLayers: vi.fn(),
  };
  layer.addTo.mockReturnValue(layer);

  const marker = {
    on: vi.fn(),
    bindTooltip: vi.fn(),
    addTo: vi.fn(),
  };
  marker.bindTooltip.mockReturnValue(marker);
  marker.addTo.mockReturnValue(marker);

  return {
    default: {
      map: vi.fn(() => map),
      tileLayer: vi.fn(() => ({ addTo: vi.fn() })),
      layerGroup: vi.fn(() => layer),
      circle: vi.fn(() => ({ addTo: vi.fn() })),
      marker: vi.fn(() => marker),
      divIcon: vi.fn(() => ({})),
      latLngBounds: vi.fn((points) => points),
    },
  };
});

describe('VendorLocationsMap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(cleanup);

  it('muestra nombre y productos en el tooltip y vincula hover con el perfil correspondiente', () => {
    const onVendorHover = vi.fn();
    const vendors = [
      {
        idUsuario: 1,
        nombre: 'Ana',
        apellido: 'Pérez',
        latitud: -34.61,
        longitud: -58.38,
        distanciaKm: 0.8,
        reputacionPromedio: 4.5,
        productos: ['Cemento', 'Arena', 'Piedra', 'Ladrillos'],
      },
      {
        idUsuario: 2,
        nombre: 'Luis',
        apellido: 'Gómez',
        latitud: -34.62,
        longitud: -58.39,
        distanciaKm: 1.4,
        reputacionPromedio: 4.2,
        productos: ['Ladrillos'],
      },
    ];

    const { getByLabelText, getByText, rerender } = render(
      <VendorLocationsMap
        vendors={vendors}
        origin={{ latitud: -34.6037, longitud: -58.3816 }}
        radioKm="5"
        onVendorHover={onVendorHover}
      />,
    );

    expect(L.marker).toHaveBeenCalledTimes(2);
    expect(L.marker).toHaveBeenNthCalledWith(1, [-34.61, -58.38], expect.objectContaining({ title: 'Ana Pérez' }));
    expect(L.marker).toHaveBeenNthCalledWith(2, [-34.62, -58.39], expect.objectContaining({ title: 'Luis Gómez' }));
    expect(getByLabelText('Mapa con 2 vendedores cercanos')).toBeTruthy();
    expect(getByText('2 ubicaciones')).toBeTruthy();

    const firstTooltip = L.marker.mock.results[0].value.bindTooltip.mock.calls[0][0];
    expect(firstTooltip.textContent).toContain('Ana Pérez');
    expect(firstTooltip.textContent).toContain('Ofrece Cemento, Arena, Piedra y otros productos.');
    expect(firstTooltip.children).toHaveLength(2);
    expect(firstTooltip.textContent).not.toContain('km');
    expect(firstTooltip.textContent).not.toContain('★');
    expect(firstTooltip.textContent).not.toContain('<');
    expect(L.latLngBounds).toHaveBeenCalledWith([
      [-34.6037, -58.3816],
      [-34.61, -58.38],
      [-34.62, -58.39],
    ]);

    const mouseOverHandler = L.marker.mock.results[0].value.on.mock.calls
      .find(([eventName]) => eventName === 'mouseover')[1];
    const mouseOutHandler = L.marker.mock.results[0].value.on.mock.calls
      .find(([eventName]) => eventName === 'mouseout')[1];
    mouseOverHandler();
    expect(onVendorHover).toHaveBeenLastCalledWith(1);
    mouseOutHandler();
    expect(onVendorHover).toHaveBeenLastCalledWith(null);

    rerender(
      <VendorLocationsMap
        vendors={[vendors[0]]}
        origin={{ latitud: -34.6037, longitud: -58.3816 }}
        radioKm="1"
        onVendorHover={onVendorHover}
      />,
    );

    expect(L.layerGroup().clearLayers).toHaveBeenCalledTimes(2);
    expect(L.marker).toHaveBeenCalledTimes(3);
    expect(L.circle).toHaveBeenLastCalledWith(
      [-34.6037, -58.3816],
      expect.objectContaining({ radius: 1000 }),
    );
  });
});
