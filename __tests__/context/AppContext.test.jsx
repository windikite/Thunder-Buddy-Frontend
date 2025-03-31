import React from 'react';
import { render, waitFor, act } from '@testing-library/react-native';
import { Text, View } from 'react-native';
import { AppProvider, useAppContext } from '../../app/context/AppContext';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

// Mock the config module instead of environment variables
jest.mock('../../app/config', () => ({
  WEATHERBIT_API_KEY: 'test_api_key',
  API_URL: 'localhost',
  API_PORT: '5000',
  AUTH_DOMAIN: 'dev-test.us.auth0.com',
  CLIENT_ID: 'test_client_id',
  getBaseUrl: () => 'http://localhost:5000'
}));

// Mock react-native-dotenv using a direct approach
jest.mock('react-native-dotenv', () => ({
  API_URL: '192.168.1.1'
}));

// Mock dependencies
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  getCurrentPositionAsync: jest.fn().mockResolvedValue({
    coords: { latitude: 40.7128, longitude: -74.006 }
  })
}));

jest.mock('expo-notifications', () => ({
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  getExpoPushTokenAsync: jest.fn().mockResolvedValue({ data: 'mock-expo-token' }),
  AndroidImportance: { MAX: 4 }
}));

// Mock Platform
jest.mock('react-native/Libraries/Utilities/Platform', () => ({
  OS: 'ios',
  select: jest.fn(obj => obj.ios)
}));

// Mock Alert
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn()
}));

// Suppress specific console logs for cleaner test output
beforeAll(() => {
  const originalLog = console.log;
  const originalWarn = console.warn;
  
  console.log = (...args) => {
    // Suppress Expo Push Token log
    if (args[0] && (
      args[0].includes('Expo Push Token') || 
      args[0].includes('BASE_URL')
    )) {
      return;
    }
    originalLog(...args);
  };
  
  console.warn = (...args) => {
    // Suppress specific warnings
    if (args[0] && typeof args[0] === 'string' && 
      args[0].includes('expo-notifications')) {
      return;
    }
    originalWarn(...args);
  };
});

// Test component that consumes the context
const TestComponent = () => {
  const context = useAppContext();
  return (
    <View>
      <Text testID="user">{JSON.stringify(context.user)}</Text>
      <Text testID="weatherCoords">{JSON.stringify(context.weatherCoords)}</Text>
      <Text testID="alert">{JSON.stringify(context.alert)}</Text>
      <Text testID="authToken">{JSON.stringify(context.authToken)}</Text>
      <Text testID="expoPushToken">{JSON.stringify(context.expoPushToken)}</Text>
      <Text testID="initialLoadComplete">{JSON.stringify(context.initialLoadComplete)}</Text>
      <Text testID="baseUrl">{context.BASE_URL || 'none'}</Text>
    </View>
  );
};

describe('AppContext', () => {
  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Reset expo-location mocks for each test
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Location.getCurrentPositionAsync.mockResolvedValue({
      coords: { latitude: 40.7128, longitude: -74.006 }
    });
    
    // Reset expo-notifications mocks for each test
    Notifications.getPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Notifications.getExpoPushTokenAsync.mockResolvedValue({ data: 'mock-expo-token' });
    
    // Set up fake timers
    jest.useFakeTimers();
  });
  
  afterEach(() => {
    // Clean up fake timers
    jest.useRealTimers();
  });
  
  test('initializes with default values', async () => {
    const { getByTestId } = render(
      <AppProvider>
        <TestComponent />
      </AppProvider>
    );
    
    await waitFor(() => {
      expect(getByTestId('user').props.children).toBe('null');
      expect(getByTestId('alert').props.children).toBe('null');
      expect(getByTestId('authToken').props.children).toBe('null');
      expect(getByTestId('initialLoadComplete').props.children).toBe('false');
    });
  });
  
  test('gets location and updates weatherCoords', async () => {
    const { getByTestId } = render(
      <AppProvider>
        <TestComponent />
      </AppProvider>
    );
    
    // Run initial promises 
    await act(async () => {
      jest.runAllTimers();
    });
    
    // Force a re-render and run the effect
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    
    // Verify the location was requested and set correctly
    expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalled();
    expect(Location.getCurrentPositionAsync).toHaveBeenCalled();
    
    // weatherCoords should be updated with mock values
    const weatherCoordsText = getByTestId('weatherCoords').props.children;
    expect(weatherCoordsText).toContain('40.7128');
    expect(weatherCoordsText).toContain('-74.006');
  });
  
  test('registers for push notifications', async () => {
    const { getByTestId } = render(
      <AppProvider>
        <TestComponent />
      </AppProvider>
    );
    
    // Run initial promises
    await act(async () => {
      jest.runAllTimers();
    });
    
    // Force a re-render
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    
    // Verify push notifications were registered
    expect(Notifications.getPermissionsAsync).toHaveBeenCalled();
    expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalled();
    
    // expoPushToken should be updated with mock value
    expect(getByTestId('expoPushToken').props.children).toBe('"mock-expo-token"');
  });
  
  test('updates user state correctly', async () => {
    let contextValue;
    
    const TestComponentWithUpdate = () => {
      contextValue = useAppContext();
      return <Text>Test</Text>;
    };
    
    render(
      <AppProvider>
        <TestComponentWithUpdate />
      </AppProvider>
    );
    
    // Wait for the context to initialize
    await act(async () => {
      jest.runAllTimers();
    });
    
    expect(contextValue).toBeDefined();
    
    // Update the user value
    const mockUser = { id: 1, name: 'Test User' };
    await act(async () => {
      contextValue.setUser(mockUser);
      jest.runAllTimers();
    });
    
    // Verify it was updated
    expect(contextValue.user).toEqual(mockUser);
  });
  
  test('updates alert state correctly', async () => {
    let contextValue;
    
    const TestComponentWithUpdate = () => {
      contextValue = useAppContext();
      return <Text>Test</Text>;
    };
    
    render(
      <AppProvider>
        <TestComponentWithUpdate />
      </AppProvider>
    );
    
    // Wait for the context to initialize
    await act(async () => {
      jest.runAllTimers();
    });
    
    expect(contextValue).toBeDefined();
    
    // Update the alert value
    const mockAlert = { message: 'Test Alert', type: 'warning' };
    await act(async () => {
      contextValue.setAlert(mockAlert);
      jest.runAllTimers();
    });
    
    // Verify it was updated
    expect(contextValue.alert).toEqual(mockAlert);
  });
  
  test('handles location permission denial', async () => {
    // Mock location permission denial
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });
    
    const { getByTestId } = render(
      <AppProvider>
        <TestComponent />
      </AppProvider>
    );
    
    // Run promises and update component
    await act(async () => {
      jest.runAllTimers();
    });
    
    // Force a re-render
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    
    expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalled();
    expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
    expect(getByTestId('weatherCoords').props.children).toBe('null');
  });
  
  test('handles notification permission denial', async () => {
    // Mock notification permission denial
    Notifications.getPermissionsAsync.mockResolvedValue({ status: 'denied' });
    Notifications.requestPermissionsAsync.mockResolvedValue({ status: 'denied' });
    
    render(
      <AppProvider>
        <TestComponent />
      </AppProvider>
    );
    
    // Run promises and update component
    await act(async () => {
      jest.runAllTimers();
    });
    
    // Force a re-render
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    
    expect(Notifications.getPermissionsAsync).toHaveBeenCalled();
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalled();
  });
  
  test('handles Android platform specific code', async () => {
    // Mock Platform to return android
    const Platform = require('react-native/Libraries/Utilities/Platform');
    const originalOS = Platform.OS;
    Platform.OS = 'android';
    Platform.select.mockImplementation(obj => obj.android);
    
    // Setup the Android notification channel mock
    const notificationChannelMock = Notifications.setNotificationChannelAsync;
    
    render(
      <AppProvider>
        <TestComponent />
      </AppProvider>
    );
    
    // Run promises and update component
    await act(async () => {
      jest.runAllTimers();
    });
    
    // Force a re-render
    await act(async () => {
      jest.advanceTimersByTime(1000); 
    });
    
    expect(notificationChannelMock).toHaveBeenCalledWith('default', expect.objectContaining({
      name: 'default',
      importance: 4,
    }));
    
    // Reset the platform
    Platform.OS = originalOS;
    Platform.select.mockImplementation(obj => obj.ios);
  });
  
  test('handles errors in push notification registration', async () => {
    // Force an error in the push notification registration
    Notifications.getExpoPushTokenAsync.mockRejectedValue(new Error('Test error'));
    
    // Spy on console.error
    const consoleErrorSpy = jest.spyOn(console, 'error');
    
    render(
      <AppProvider>
        <TestComponent />
      </AppProvider>
    );
    
    // Run promises and update component
    await act(async () => {
      jest.runAllTimers();
    });
    
    // Force a re-render
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error while registering for push notifications:',
      expect.any(Error)
    );
    
    // Reset the mock
    Notifications.getExpoPushTokenAsync.mockResolvedValue({ data: 'mock-expo-token' });
  });
}); 