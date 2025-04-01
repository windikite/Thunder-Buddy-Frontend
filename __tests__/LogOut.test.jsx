/* global it, expect */
import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { render } from './jest-utility';
import { Platform } from 'react-native';
import LogOut from '../app/components/LogOut';
import { jest, describe, beforeEach } from '@jest/globals';

// Set environment variables early.
process.env = {
  ...process.env,
  AUTH_DOMAIN: 'test-domain.example.com',
  CLIENT_ID: 'test-client-id',
};

// Create mock functions.
const mockNavigate = jest.fn();
const mockSetUser = jest.fn();
const mockOpenAuthSessionAsync = jest.fn();
const mockAlert = jest.fn();

// --- Mocks ---

// Navigation
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

// AppContext
jest.mock('../app/context/AppContext', () => ({
  useAppContext: () => ({
    setUser: mockSetUser,
  }),
}));

// expo-web-browser
jest.mock('expo-web-browser', () => ({
  openAuthSessionAsync: (...args) => mockOpenAuthSessionAsync(...args),
}));

// Override react-native components as needed.
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    Platform: {
      OS: 'web', // default; tests will override this.
      select: obj => obj.ios || obj.web || obj.default,
    },
    Alert: {
      alert: mockAlert,
    },
    StyleSheet: {
      create: styles => styles,
      flatten: style => (Array.isArray(style) ? Object.assign({}, ...style) : style || {}),
    },
    TouchableOpacity: ({ onPress, children, testID, ...props }) => {
      const React = require('react');
      return React.createElement(
        'button',
        {
          onClick: onPress,
          'data-testid': testID,
          testID,
          ...props,
        },
        children
      );
    },
    Text: ({ children, ...props }) => {
      const React = require('react');
      return React.createElement('span', props, children);
    },
    View: ({ children, ...props }) => {
      const React = require('react');
      return React.createElement('div', props, children);
    },
  };
});

// react-native-paper mock for Button.
jest.mock('react-native-paper', () => ({
  Button: ({ onPress, children, testID, ...props }) => {
    const React = require('react');
    return React.createElement(
      'button',
      {
        onClick: onPress,
        'data-testid': testID,
        testID,
        ...props,
      },
      children
    );
  },
}));

// For web tests, mock window.location.
const mockLocation = {
  href: '',
  origin: 'http://localhost:3000',
};
Object.defineProperty(window, 'location', {
  value: mockLocation,
  writable: true,
});

// --- Test Suite ---
describe('LogOut Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocation.href = '';
    // Reset Platform.OS before each test.
    Platform.OS = 'web';
  });

  it('renders logout button on iOS', () => {
    Platform.OS = 'ios';
    const { getByTestId } = render(<LogOut />);
    const logoutButton = getByTestId('logout-button');
    expect(logoutButton).toBeTruthy();
  });

  it('renders logout button on web', () => {
    Platform.OS = 'web';
    const { getByTestId } = render(<LogOut />);
    const logoutButton = getByTestId('logout-button');
    expect(logoutButton).toBeTruthy();
  });

  it('handles logout on web platform', async () => {
    Platform.OS = 'web';
    const { getByTestId } = render(<LogOut />);
    const logoutButton = getByTestId('logout-button');

    await act(async () => {
      fireEvent.press(logoutButton);
    });

    expect(mockSetUser).toHaveBeenCalledWith(null);
    // Check that window.location.href contains expected parts.
    expect(mockLocation.href).toContain(`https://${process.env.AUTH_DOMAIN}/v2/logout`);
    expect(mockLocation.href).toContain(
      'returnTo=http%3A%2F%2Flocalhost%3A3000'
    );
  });

  it('handles logout on native platform', async () => {
    Platform.OS = 'ios';
    mockOpenAuthSessionAsync.mockResolvedValueOnce({ type: 'success' });
    const { getByTestId } = render(<LogOut />);
    const logoutButton = getByTestId('logout-button');

    await act(async () => {
      fireEvent.press(logoutButton);
    });

    expect(mockSetUser).toHaveBeenCalledWith(null);
    expect(mockOpenAuthSessionAsync).toHaveBeenCalledWith(
      expect.stringContaining(`https://${process.env.AUTH_DOMAIN}/v2/logout?client_id=`),
      'myapp%3A%2F%2Fauth'
    );
  });

  it('handles logout cancellation on native platform', async () => {
    Platform.OS = 'ios';
    mockOpenAuthSessionAsync.mockResolvedValueOnce({ type: 'cancel' });
    const { getByTestId } = render(<LogOut />);
    const logoutButton = getByTestId('logout-button');

    await act(async () => {
      fireEvent.press(logoutButton);
    });

    expect(mockSetUser).toHaveBeenCalledWith(null);
    expect(mockOpenAuthSessionAsync).toHaveBeenCalled();
  });

  it('handles logout error on native platform', async () => {
    const originalConsoleError = console.error;
    console.error = jest.fn();

    Platform.OS = 'ios';
    const mockError = new Error('Test error');
    mockOpenAuthSessionAsync.mockRejectedValueOnce(mockError);
    const { getByTestId } = render(<LogOut />);
    const logoutButton = getByTestId('logout-button');

    await act(async () => {
      fireEvent.press(logoutButton);
    });

    expect(console.error).toHaveBeenCalledWith('Logout error:', mockError);
    expect(mockSetUser).toHaveBeenCalledWith(null);
    expect(mockOpenAuthSessionAsync).toHaveBeenCalled();

    console.error = originalConsoleError;
  });
});
