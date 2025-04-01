/* global describe, it, expect, jest, beforeEach, afterEach */
import React from 'react';
import { fireEvent, act, waitFor } from '@testing-library/react-native';
import { render } from './jest-utility';
import * as Location from 'expo-location';
import WeatherCard from '../app/components/WeatherCard';

// Mock external modules
jest.mock('expo-location');
jest.mock('../app/queries', () => ({
  pushUser: jest.fn(() => Promise.resolve({ success: true })),
}));

// Provide a default AppContext mock
jest.mock('../app/context/AppContext', () => ({
  useAppContext: jest.fn(),
}));

describe('WeatherCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    require('../app/context/AppContext').useAppContext.mockReturnValue({
      weatherCoords: { latitude: 40, longitude: -74 },
      API_KEY: 'test_key',
      authToken: 'test_token',
      user: { sub: 'test_user', name: 'Test User', email: 'test@example.com' },
      BASE_URL: 'http://localhost',
      expoPushToken: 'test_expo_token',
    });

    // Mock Location APIs
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Location.getCurrentPositionAsync.mockResolvedValue({ coords: { latitude: 40, longitude: -74 } });

    // Global fetch simulates a successful weather API response.
    global.fetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          data: [
            {
              temp: 25,
              weather: { description: 'Clear sky', icon: 'c01d' },
              wind_spd: 5,
              rh: 60,
              city_name: 'Test City',
            },
          ],
        }),
    });

    // Use fake timers for asynchronous delays.
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.resetAllMocks();
    jest.useRealTimers();
  });

  it('renders initial placeholder data and then updated weather data', async () => {
    const { queryByText, getByText } = render(<WeatherCard />);

    // Before fetch completes, the updated data is not yet rendered.
    expect(queryByText('Clear sky')).toBeNull();

    // Wait for fetchLiveWeather to complete.
    await act(async () => {
      jest.runAllTimers();
    });
    await waitFor(() => {
      expect(getByText('25°C')).toBeTruthy();
      expect(getByText('Clear sky')).toBeTruthy();
      expect(getByText(/Test City/)).toBeTruthy();
      expect(getByText(/Wind:/)).toBeTruthy();
      expect(getByText(/Humidity:/)).toBeTruthy();
    });
  });

  it('shows loading state when the fetch button is pressed', () => {
    const { getByRole } = render(<WeatherCard />);
    // Assume the button has an accessibilityRole of "button"
    const button = getByRole('button');
    expect(button).toBeTruthy();

    act(() => {
      fireEvent.press(button);
    });

    // Instead of checking exact text, ensure the button text changes to a loading indicator.
    expect(getByRole('button').props.children).toContain('Fetching');
  });
});
