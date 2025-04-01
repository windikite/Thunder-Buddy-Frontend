// jest-utility.js
import React from 'react';
import { render } from '@testing-library/react-native';
import { mockTheme } from './mocks/theme';
import { ThemeContext } from '@shopify/restyle';
import { Linking } from 'react-native';
import { mockWeatherData, mockAlertData, mockUserData } from './mocks/weatherData';

// Global mocks for Linking and fetch
global.fetch = jest.fn();

// Create Context for passing mock props in tests
const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  addListener: jest.fn(() => jest.fn()),
  setOptions: jest.fn(),
};

const mockRoute = {
  params: {},
};

// Mock providers for tests - fixed to be proper function components
export const MockNavigationContainer = ({ children }) => {
  return React.Children.map(children, child => 
    React.isValidElement(child) 
      ? React.cloneElement(child, { navigation: mockNavigation, route: mockRoute })
      : child
  );
};

export const MockThemeProvider = ({ children }) => {
  // Create a local context value
  React.useEffect(() => {
    // Make mockTheme available through React context instead of window
    // Hooks are already mocked in jest-setup.js
  }, []);
  
  // Simply return children - the @shopify/restyle hooks are already mocked in jest-setup.js
  return <>{children}</>;
};

const mockQueryClient = {
  getQueryData: jest.fn(),
  setQueryData: jest.fn(),
  invalidateQueries: jest.fn(),
  prefetchQuery: jest.fn(),
};

export const MockQueryClientProvider = ({ children }) => {
  return <>{children}</>;
};

// Component that wraps the children with all necessary providers
const AllTheProviders = function({ children }) {
  return (
    <MockQueryClientProvider>
      <MockThemeProvider>
        <MockNavigationContainer>
          {children}
        </MockNavigationContainer>
      </MockThemeProvider>
    </MockQueryClientProvider>
  );
};

// Custom render function that includes the providers
const customRender = (ui, options) => render(ui, { wrapper: AllTheProviders, ...options });

// Export everything
export * from '@testing-library/react-native';
export { 
  customRender as render,
  mockNavigation,
  mockRoute,
  mockQueryClient
};

// Mock AppContext
export const mockAppContext = {
  user: mockUserData,
  setUser: jest.fn(),
  authToken: 'mock-token',
  setAuthToken: jest.fn(),
  alerts: [mockAlertData],
  setAlerts: jest.fn(),
  weather: mockWeatherData,
  setWeather: jest.fn(),
  isAuthenticated: true,
  theme: 'dark',
  toggleTheme: jest.fn(),
};

// Import this context somewhere else
export const AppContext = React.createContext(mockAppContext);

// For AppContext tests
export const MockAppContextProvider = ({ children, value = mockAppContext }) => (
  <AppContext.Provider value={value}>
    {children}
  </AppContext.Provider>
);

// --- Global Mocks for Linking and fetch ---
if (!Linking.addEventListener) {
  Linking.addEventListener = jest.fn();
}
if (!Linking.removeEventListener) {
  Linking.removeEventListener = jest.fn();
}
if (!global.fetch) {
  global.fetch = jest.fn();
}
