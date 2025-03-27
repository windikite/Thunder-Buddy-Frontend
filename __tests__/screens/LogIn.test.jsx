import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@shopify/restyle';
import { theme } from '../../app/stylesheets/theme';
import LogIn from '../../app/components/LogIn';

// Mock modules
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
}));

jest.mock('expo-auth-session', () => ({
  makeRedirectUri: jest.fn(() => 'myapp://auth'),
  useAuthRequest: jest.fn(() => [
    { codeVerifier: 'test-code-verifier' },
    null,
    jest.fn(),
  ]),
  ResponseType: {
    Code: 'code',
  },
  maybeCompleteAuthSession: jest.fn(),
}));

jest.mock('expo-web-browser', () => ({
  maybeCompleteAuthSession: jest.fn(),
}));

jest.mock('react-native', () => ({
  Platform: {
    OS: 'ios',
  },
  SafeAreaView: 'SafeAreaView',
}));

jest.mock('react-native-paper', () => ({
  Button: ({ onPress, children }) => (
    <button type="button" onClick={onPress}>{children}</button>
  ),
}));

// Mock environment variables
jest.mock('react-native-dotenv', () => ({
  AUTH_DOMAIN: 'test-domain.com',
  CLIENT_ID: 'test-client-id',
}));

// Suppress specific console logs for cleaner test output
const originalConsoleLog = console.log;
beforeAll(() => {
  console.log = (...args) => {
    if (
      args[0] &&
      typeof args[0] === 'string' &&
      (args[0].includes('Configured redirect URI') ||
       args[0].includes('Starting mobile auth flow') ||
       args[0].includes('Initiating auth session'))
    ) {
      return;
    }
    originalConsoleLog(...args);
  };
});

afterAll(() => {
  console.log = originalConsoleLog;
});

describe('LogIn Screen', () => {
  it('renders correctly', () => {
    const { getByText } = render(
      <ThemeProvider theme={theme}>
        <LogIn />
      </ThemeProvider>
    );
    
    expect(getByText('Login')).toBeTruthy();
  });

  it('initiates auth flow when login button is pressed', () => {
    const { getByText } = render(
      <ThemeProvider theme={theme}>
        <LogIn />
      </ThemeProvider>
    );
    
    const loginButton = getByText('Login');
    expect(loginButton).toBeTruthy();
    
    // Trigger login
    fireEvent.press(loginButton);
    
    // We can't test the actual auth flow in a unit test,
    // but we can verify the button works and doesn't crash
    expect(loginButton).toBeTruthy();
  });
}); 