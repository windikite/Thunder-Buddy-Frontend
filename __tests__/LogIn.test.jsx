import {
  jest,
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  beforeAll,
  afterAll,
} from '@jest/globals';
import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { render } from './jest-utility';
import LogIn from '../app/components/LogIn';

// --- Set environment variables before any component renders ---
beforeAll(() => {
  process.env = {
    ...process.env,
    AUTH_DOMAIN: 'test-domain.example.com',
    CLIENT_ID: 'test-client-id',
  };
  jest.spyOn(console, 'log').mockImplementation(() => {});
});
afterAll(() => {
  console.log.mockRestore();
});

// --- Mock react-native-paper so that the Button always has testID "login-button" ---
jest.mock('react-native-paper', () => {
  return {
    Button: props => {
      const React = require('react');
      return React.createElement(
        'button',
        {
          ...props,
          testID: 'login-button',
          'data-testid': 'login-button',
          disabled: props.disabled,
        },
        props.children
      );
    },
    Provider: ({ children }) => {
      const React = require('react');
      return React.createElement('div', null, children);
    },
  };
});

// --- Minimal mock for Shopify Restyle (Box and Text) ---
jest.mock('@shopify/restyle', () => {
  const React = require('react');
  const Box = props => React.createElement('div', { ...props }, props.children);
  Box.displayName = 'Box';
  const Text = props => React.createElement('span', { ...props }, props.children);
  Text.displayName = 'Text';
  return {
    ThemeProvider: ({ children }) => children,
    createBox: () => Box,
    createText: () => Text,
    createTheme: jest.fn(() => ({})),
  };
});

// --- Mock navigation ---
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

// --- Mock expo-web-browser ---
jest.mock('expo-web-browser', () => ({
  maybeCompleteAuthSession: jest.fn(),
}));

// --- Mock expo-auth-session ---
const mockPromptAsync = jest.fn();
const mockRequest = {
  type: 'success',
  codeVerifier: 'test-verifier',
};
jest.mock('expo-auth-session', () => ({
  makeRedirectUri: jest.fn(() => 'https://test.redirect.uri'),
  useAuthRequest: jest.fn(() => [mockRequest, null, mockPromptAsync]),
  ResponseType: { Code: 'code' },
}));

// --- Control Platform via react-native ---
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    Platform: {
      OS: 'ios', // default to native; we'll override for web tests
      select: obj => obj.ios,
    },
    StyleSheet: {
      create: styles => styles,
      flatten: style => style,
    },
  };
});

// --- Mock AppContext ---
jest.mock('../app/context/AppContext', () => ({
  useAppContext: jest.fn(),
}));

describe('LogIn Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default context: no logged-in user; auth request is ready (i.e. mockRequest is non-null)
    require('../app/context/AppContext').useAppContext.mockReturnValue({
      user: null,
      BASE_URL: 'https://api.example.com',
    });
  });

  describe('General Rendering & States', () => {
    it('renders correctly with login button', () => {
      const { getByTestId, toJSON } = render(<LogIn />);
      const button = getByTestId('login-button');
      expect(button).toBeTruthy();
      const tree = toJSON();
      expect(JSON.stringify(tree)).toMatch(/Login/);
    });

    it('disables login button when auth request is not ready', () => {
      // Simulate not ready state by returning null for the request.
      require('expo-auth-session').useAuthRequest.mockReturnValueOnce([
        null,
        null,
        mockPromptAsync,
      ]);
      const { getByTestId } = render(<LogIn />);
      const button = getByTestId('login-button');
      expect(button.props.disabled).toBeTruthy();
    });

    it('enables login button when auth request is ready', () => {
      // Default mock returns mockRequest, so button should be enabled.
      const { getByTestId } = render(<LogIn />);
      const button = getByTestId('login-button');
      expect(button.props.disabled).toBeFalsy();
    });
  });

  describe('Web Platform', () => {
    beforeEach(() => {
      // Override platform for web tests.
      require('react-native').Platform.OS = 'web';
      global.window = { location: { href: '' } };
    });
    afterEach(() => {
      delete global.window;
    });

    it('redirects to Auth0 with correct parameters on web', async () => {
      const { getByTestId } = render(<LogIn />);
      const button = getByTestId('login-button');

      await act(async () => {
        fireEvent.press(button);
      });

      // Build expected URL.
      const params = new URLSearchParams({
        client_id: process.env.CLIENT_ID,
        scope: 'openid profile email',
        response_type: 'code',
        redirect_uri: 'https://test.redirect.uri',
        audience: `https://${process.env.AUTH_DOMAIN}/api/v2/`,
      });
      const expectedUrl = `https://${process.env.AUTH_DOMAIN}/authorize?${params.toString()}`;
      expect(window.location.href).toBe(expectedUrl);
    });
  });

  describe('Native Platform', () => {
    beforeEach(() => {
      require('react-native').Platform.OS = 'ios';
    });

    it('calls promptAsync on native platforms when login button is pressed', async () => {
      const { getByTestId } = render(<LogIn />);
      const button = getByTestId('login-button');

      await act(async () => {
        fireEvent.press(button);
      });

      expect(mockPromptAsync).toHaveBeenCalled();
    });

    it('navigates to AuthRedirect on successful auth response', async () => {
      // Simulate a successful auth response.
      const mockResponse = {
        type: 'success',
        params: { code: 'test-auth-code' },
      };
      require('expo-auth-session').useAuthRequest.mockReturnValueOnce([
        mockRequest,
        mockResponse,
        mockPromptAsync,
      ]);

      render(<LogIn />);
      await act(async () => {
        await Promise.resolve();
      });

      expect(mockNavigate).toHaveBeenCalledWith('AuthRedirect', {
        code: 'test-auth-code',
        codeVerifier: mockRequest.codeVerifier,
      });
    });

    it('handles auth error response on native platforms', async () => {
      const mockResponse = {
        type: 'error',
        error: 'test-error',
      };
      const mockConsoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
      require('expo-auth-session').useAuthRequest.mockReturnValueOnce([
        mockRequest,
        mockResponse,
        mockPromptAsync,
      ]);

      render(<LogIn />);
      await act(async () => {
        await Promise.resolve();
      });

      expect(mockConsoleError).toHaveBeenCalledWith('Mobile auth error:', 'test-error');
      mockConsoleError.mockRestore();
    });
  });
});
