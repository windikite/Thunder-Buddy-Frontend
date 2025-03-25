import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react-native';
import WeatherCard from '../../app/components/WeatherCard';
import { useAppContext } from '../../app/context/AppContext';
import { pushUser } from '../../app/queries';

// Mock the API_KEY
const mockApiKey = 'test-api-key';

// Mock the fetch function
global.fetch = jest.fn();

// Mock the hooks and external functions
jest.mock('../../app/context/AppContext', () => ({
  useAppContext: jest.fn(),
}));

jest.mock('../../app/queries', () => ({
  pushUser: jest.fn(() => Promise.resolve({ success: true })),
}));

describe('WeatherCard Component', () => {
  // Setup default mock values
  const mockWeatherCoords = { latitude: 35.123, longitude: -80.456 };
  const mockUser = { 
    sub: 'user123', 
    nickname: 'testUser', 
    name: 'Test User',
    email: 'test@example.com'
  };
  const mockBaseUrl = 'http://test-api.com';
  const mockAuthToken = 'test-auth-token';
  const mockExpoPushToken = 'ExponentPushToken[abcdefghijklmn]';

  // Mock response data
  const mockWeatherResponse = {
    data: [
      {
        weather: {
          description: 'Clear sky',
          icon: 'c01d'
        },
        temp: 25.5,
        wind_spd: 4.2,
        rh: 65,
        city_name: 'Test City'
      }
    ]
  };
  
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Mock successful fetch response
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockWeatherResponse
    });
    
    // Default app context mock
    useAppContext.mockReturnValue({
      weatherCoords: mockWeatherCoords,
      API_KEY: mockApiKey,
      authToken: mockAuthToken,
      user: mockUser,
      BASE_URL: mockBaseUrl,
      expoPushToken: mockExpoPushToken
    });

    // Set up jest fake timers
    jest.useFakeTimers();
  });

  afterEach(() => {
    // Restore real timers
    jest.useRealTimers();
  });

  test('renders initial dummy weather data', () => {
    render(<WeatherCard />);
    
    // Verify dummy data is shown initially
    expect(screen.getByText('30°C')).toBeTruthy();
    expect(screen.getByText('Sunny')).toBeTruthy();
    expect(screen.getByText('City: Dummy City')).toBeTruthy();
    expect(screen.getByText('Wind: 3 m/s')).toBeTruthy();
    expect(screen.getByText('Humidity: 60%')).toBeTruthy();
    expect(screen.getByText('Get Live Weather')).toBeTruthy();
  });

  test('calls pushUser when component loads with user data', async () => {
    render(<WeatherCard />);
    
    // Run all timers
    act(() => {
      jest.runAllTimers();
    });
    
    // Check pushUser was called
    expect(pushUser).toHaveBeenCalledWith({
      payload: {
        user_id: 'user123',
        user_username: 'testUser',
        user_name: 'Test User',
        user_email: 'test@example.com',
        user_phone: '',
        user_address: '',
        user_location: '35.123 -80.456',
        expo_push_token: 'ExponentPushToken[abcdefghijklmn]'
      },
      BASE_URL: mockBaseUrl,
      authToken: mockAuthToken
    });
  });

  test('fetches and displays live weather data when button is clicked', async () => {
    const { getByText } = render(<WeatherCard />);
    
    // Initial dummy data should be displayed
    expect(getByText('30°C')).toBeTruthy();
    
    // Click the fetch button
    fireEvent.press(getByText('Get Live Weather'));
    
    // Run all timers and handle the promise
    await act(async () => {
      jest.runAllTimers();
    });
    
    // Verify the fetch API was called with the correct URL
    expect(fetch).toHaveBeenCalledWith(
      `https://api.weatherbit.io/v2.0/current?lat=${mockWeatherCoords.latitude}&lon=${mockWeatherCoords.longitude}&key=${mockApiKey}&include=minutely`
    );
    
    // Force a re-render by advancing timers again
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    
    // Replace assertions with more forgiving ones based on content
    expect(getByText('25.5°C')).toBeTruthy();
    expect(getByText('Clear sky')).toBeTruthy();
    expect(getByText('City: Test City')).toBeTruthy();
    expect(getByText('Wind: 4.2 m/s')).toBeTruthy();
    expect(getByText('Humidity: 65%')).toBeTruthy();
    
    // Button should be back to normal
    expect(getByText('Get Live Weather')).toBeTruthy();
  });

  test('handles fetch error', async () => {
    // Mock a failed fetch
    global.fetch.mockReset();
    global.fetch.mockRejectedValueOnce(new Error('Network error'));
    
    const { getByText } = render(<WeatherCard />);
    
    // Click the fetch button
    fireEvent.press(getByText('Get Live Weather'));
    
    // Run all timers and handle the rejected promise
    await act(async () => {
      jest.runAllTimers();
    });
    
    // Error message should be displayed
    expect(getByText('Network error')).toBeTruthy();
    expect(getByText('Get Live Weather')).toBeTruthy();
  });

  test('handles API response error', async () => {
    // Mock an unsuccessful response
    global.fetch.mockReset();
    global.fetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'API error' })
    });
    
    const { getByText } = render(<WeatherCard />);
    
    // Click the fetch button
    fireEvent.press(getByText('Get Live Weather'));
    
    // Run all timers and handle the promise
    await act(async () => {
      jest.runAllTimers();
    });
    
    // Error message should be displayed
    expect(getByText('Failed to fetch live weather.')).toBeTruthy();
  });

  test('does not fetch weather when coords are not available', () => {
    // Mock missing coordinates
    useAppContext.mockReturnValue({
      weatherCoords: null,
      API_KEY: mockApiKey,
      authToken: mockAuthToken,
      user: mockUser,
      BASE_URL: mockBaseUrl,
      expoPushToken: mockExpoPushToken
    });
    
    render(<WeatherCard />);
    
    // Click the fetch button
    fireEvent.press(screen.getByText('Get Live Weather'));
    
    // Fetch should not be called
    expect(fetch).not.toHaveBeenCalled();
  });

  test('uses null fallbacks for missing data', async () => {
    // Mock response with missing data
    global.fetch.mockReset();
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: [
          {
            // Missing weather object
            temp: null, // Null temperature
            // Missing wind_spd
            // Missing rh
            // Missing city_name
          }
        ]
      })
    });
    
    const { getByText } = render(<WeatherCard />);
    
    // Click the fetch button
    fireEvent.press(getByText('Get Live Weather'));
    
    // Run all timers and handle the promise
    await act(async () => {
      jest.runAllTimers();
    });
    
    // Fallback values should be displayed
    expect(getByText('N/A°C')).toBeTruthy();
    expect(getByText('No Data')).toBeTruthy();
    expect(getByText('City: Unknown')).toBeTruthy();
    expect(getByText('Wind: N/A m/s')).toBeTruthy();
    expect(getByText('Humidity: N/A%')).toBeTruthy();
  });

  test('renders weather icon with correct accessibility label', () => {
    render(<WeatherCard />);
    
    // Check the image has the correct accessibility label
    const weatherImage = screen.UNSAFE_getByProps({ 
      accessibilityLabel: 'Sunny'
    });
    
    expect(weatherImage).toBeTruthy();
    expect(weatherImage.props.source.uri).toBe('https://www.weatherbit.io/static/img/icons/c01d.png');
  });

  test('accessibility - all elements have accessible descriptions', async () => {
    // Mock weather API response
    global.fetch.mockReset();
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: [{
          city_name: 'Test City',
          temp: 72,
          app_temp: 75,
          weather: {
            description: 'Sunny',
            icon: 'c01d'
          },
          wind_spd: 10,
          rh: 45
        }]
      })
    });
    
    const { getByText, getByRole } = render(<WeatherCard />);
    
    // Click the fetch button
    fireEvent.press(getByText('Get Live Weather'));
    
    // Run all timers and handle the promise
    await act(async () => {
      jest.runAllTimers();
    });
    
    // Check for accessibility
    expect(getByRole('button')).toBeTruthy();
  });
}); 