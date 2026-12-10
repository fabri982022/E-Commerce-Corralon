// Runtime validation coverage for: map location selection and browser geolocation
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import L from 'leaflet';
import LocationPicker from './LocationPicker';

vi.mock('leaflet', () => {
  const map = {
    setView: vi.fn(),
    on: vi.fn(),
    remove: vi.fn(),
    getZoom: vi.fn(() => 12),
  };
  map.setView.mockReturnValue(map);
  const marker = {
    setLatLng: vi.fn(),
    addTo: vi.fn(),
  };
  marker.addTo.mockReturnValue(marker);

  return {
    default: {
      map: vi.fn(() => map),
      tileLayer: vi.fn(() => ({ addTo: vi.fn() })),
      marker: vi.fn(() => marker),
      divIcon: vi.fn(() => ({})),
    },
  };
});

const originalGeolocation = Object.getOwnPropertyDescriptor(navigator, 'geolocation');

function LocationPickerHarness({ onChange }) {
  const [location, setLocation] = useState({ latitud: null, longitud: null });
  const updateLocation = (latitud, longitud) => {
    onChange(latitud, longitud);
    setLocation({ latitud, longitud });
  };

  return (
    <LocationPicker
      latitud={location.latitud}
      longitud={location.longitud}
      onChange={updateLocation}
    />
  );
}

describe('LocationPicker', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    if (originalGeolocation) {
      Object.defineProperty(navigator, 'geolocation', originalGeolocation);
    } else {
      delete navigator.geolocation;
    }
  });

  it('updates the selected coordinates when the map is clicked', () => {
    const onChange = vi.fn();
    render(<LocationPickerHarness onChange={onChange} />);

    const map = L.map.mock.results[0].value;
    const clickHandler = map.on.mock.calls.find(([eventName]) => eventName === 'click')[1];
    act(() => clickHandler({ latlng: { lat: -34.6037, lng: -58.3816 } }));

    expect(onChange).toHaveBeenCalledWith(-34.6037, -58.3816);
    expect(L.tileLayer).toHaveBeenCalledWith(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      expect.objectContaining({ attribution: expect.stringContaining('OpenStreetMap') }),
    );
    expect(screen.getByText('Ubicación seleccionada (-34.60370, -58.38160)')).toBeTruthy();
  });

  it('uses the browser location after explicit permission action', () => {
    const onChange = vi.fn();
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((success) => success({
          coords: { latitude: -24.1858, longitude: -65.2995 },
        })),
      },
    });

    render(<LocationPickerHarness onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: /usar mi ubicación/i }));

    expect(onChange).toHaveBeenCalledWith(-24.1858, -65.2995);
    expect(screen.getByText('Ubicación seleccionada (-24.18580, -65.29950)')).toBeTruthy();
  });
});
