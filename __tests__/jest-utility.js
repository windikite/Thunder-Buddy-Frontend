// jest-utility.js
import React from 'react';
import { render } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from '@shopify/restyle';
import { theme } from '../app/stylesheets/theme';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Linking } from 'react-native';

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

// Create a single QueryClient instance for tests.
const queryClient = new QueryClient();

// Wrap children with your actual providers.
const AllTheProviders = ({ children }) => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider theme={theme}>
      <NavigationContainer>{children}</NavigationContainer>
    </ThemeProvider>
  </QueryClientProvider>
);
AllTheProviders.displayName = 'AllTheProviders';

const customRender = (ui, options) =>
  render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react-native';
export { customRender as render };
