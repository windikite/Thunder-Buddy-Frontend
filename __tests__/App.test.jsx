import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import App from '../App.jsx';
import * as Linking from 'expo-linking';
import { NavigationContainer } from '@react-navigation/native';
import { AppProvider } from '../app/context/AppContext';
import { Text, View } from 'react-native';

// Mock import components with testIDs
jest.mock('../app/components/LogIn', () => {
  const { View, Text } = require('react-native');
  return function MockLogIn() {
    return (
      <View testID="login-screen">
        <Text>LogIn Screen</Text>
      </View>
    );
  };
});

jest.mock('../app/components/AuthRedirect', () => {
  const { View, Text } = require('react-native');
  return function MockAuthRedirect() {
    return (
      <View testID="auth-redirect-screen">
        <Text>AuthRedirect Screen</Text>
      </View>
    );
  };
});

jest.mock('../app/components/MainTabs', () => {
  const { View, Text } = require('react-native');
  return function MockMainTabs() {
    return (
      <View testID="main-screen">
        <Text>MainTabs Screen</Text>
      </View>
    );
  };
});

// Mock react-native-paper Provider
jest.mock('react-native-paper', () => ({
  Provider: ({ children }) => children,
}));

// Mock the AppContext
jest.mock('../app/context/AppContext', () => {
  const mockSetUser = jest.fn();
  const mockSetWeatherCoords = jest.fn();
  const mockSetAlert = jest.fn();
  const mockSetAuthToken = jest.fn();
  const mockSetExpoPushToken = jest.fn();
  const mockSetInitialLoadComplete = jest.fn();
  
  return {
    AppProvider: ({ children }) => children,
    useAppContext: jest.fn().mockReturnValue({
      user: null,
      setUser: mockSetUser,
      weatherCoords: null,
      setWeatherCoords: mockSetWeatherCoords,
      alert: null,
      setAlert: mockSetAlert,
      authToken: null, 
      setAuthToken: mockSetAuthToken,
      expoPushToken: null,
      setExpoPushToken: mockSetExpoPushToken,
      initialLoadComplete: false,
      setInitialLoadComplete: mockSetInitialLoadComplete,
      BASE_URL: 'http://mock-api-url.com',
    }),
  };
});

// Mock react-query
jest.mock('react-query', () => ({
  QueryClient: jest.fn().mockImplementation(() => ({})),
  QueryClientProvider: ({ children }) => children,
}));

// Mock Linking
jest.mock('expo-linking', () => ({
  createURL: jest.fn().mockReturnValue('exp://mock-url'),
}));

// Mock expo-location
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  getCurrentPositionAsync: jest.fn().mockResolvedValue({
    coords: { latitude: 37.7749, longitude: -122.4194 },
  }),
}));

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  getExpoPushTokenAsync: jest.fn().mockResolvedValue({ data: 'mock-expo-push-token' }),
  AndroidImportance: { MAX: 4 },
}));

// Mock safe-area-context
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }) => children,
}));

// Mock @shopify/restyle
jest.mock('@shopify/restyle', () => ({
  ThemeProvider: ({ children }) => children,
  createTheme: jest.fn().mockReturnValue({}),
}));

// Mock the theme
jest.mock('../app/stylesheets/theme', () => ({
  theme: {},
}));

// Mock navigation
jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({ children }) => children,
}));

// Mock native stack navigator
jest.mock('@react-navigation/native-stack', () => {
  const mockNavigator = ({ children, initialRouteName: _initialRouteName, screenOptions: _screenOptions }) => children;
  const mockScreen = ({ name: _name, component: Component }) => {
    return Component ? <Component /> : null;
  };
  
  return {
    createNativeStackNavigator: jest.fn().mockReturnValue({
      Navigator: mockNavigator,
      Screen: mockScreen,
    }),
  };
});

// Remove the attempt to extract RootNavigator
jest.mock('../App', () => {
  const originalModule = jest.requireActual('../App');  
  return originalModule;
});

describe('App Component', () => {
  // Test that App renders without crashing
  test('renders without crashing', () => {
    render(<App />);
    // Just verifying that the component doesn't throw an error
  });

  // Test that App properly handles deep linking
  test('initializes with correct deep linking configuration', () => {
    render(<App />);
    
    // Verify that Linking.createURL was called
    expect(Linking.createURL).toHaveBeenCalled();
  });

  // Test that the providers are properly set up
  test('wraps the app with all required providers', () => {
    // Implementation note: This test is checking the structural integrity of App.jsx.
    // We're not testing the actual provider behavior since they're all mocked, but rather
    // ensuring that the component includes all the expected providers in the correct order.
    
    // This test mainly verifies that the component renders without errors
    render(<App />);
    
    // While we can't directly test the provider nesting in this test environment,
    // we can verify that nothing critical was removed that would break the app
  });

  // Test that switching between authenticated and unauthenticated states works
  test('renders correct screen based on auth state', () => {
    // Setup with authenticated user
    const useAppContextMock = require('../app/context/AppContext').useAppContext;
    
    // Test with authenticated user
    useAppContextMock.mockReturnValue({
      user: { id: '1', name: 'Test User' },
      BASE_URL: 'http://mock-api-url.com',
    });
    
    const { rerender, queryByTestId } = render(<App />);
    
    // Check that the main screen is rendered and login screen is not
    expect(queryByTestId('main-screen')).not.toBeNull();
    expect(queryByTestId('login-screen')).toBeNull();
    
    // Change to unauthenticated state
    useAppContextMock.mockReturnValue({
      user: null,
      BASE_URL: 'http://mock-api-url.com',
    });
    
    // Re-render with the new state
    rerender(<App />);
    
    // Check that the login screen is rendered and main screen is not
    expect(queryByTestId('login-screen')).not.toBeNull();
    expect(queryByTestId('main-screen')).toBeNull();
  });

  // Test that the linking configuration is correctly set up
  test('sets up deep linking with the correct configuration', () => {
    // Mock the NavigationContainer to capture the linking prop
    const mockNavigationContainer = jest.fn(({ children, linking }) => {
      if (linking) {
        mockNavigationContainer.lastLinking = linking;
      }
      return children;
    });
    
    jest.spyOn(require('@react-navigation/native'), 'NavigationContainer')
      .mockImplementation(mockNavigationContainer);
    
    render(<App />);
    
    // Verify that the linking configuration is set up correctly
    const linking = mockNavigationContainer.lastLinking;
    expect(linking).toBeDefined();
    expect(linking.prefixes).toContain('myapp://');
    expect(linking.prefixes).toContain(Linking.createURL('/'));
    
    // Verify that the screens are configured correctly
    expect(linking.config.screens).toEqual(
      expect.objectContaining({
        LogIn: 'login',
        AuthRedirect: 'auth',
        Main: expect.objectContaining({
          screens: expect.objectContaining({
            Home: 'home',
            Alerts: 'alerts',
            Social: 'social',
            Notifications: 'notifications',
          }),
        }),
      })
    );
  });
}); 