/* global describe, it, expect, jest, beforeEach, afterEach */
import React from 'react';
import { act, waitFor } from '@testing-library/react-native';
import { render } from './jest-utility';
import AuthRedirect from '../app/components/AuthRedirect';
import { useAppContext } from '../app/context/AppContext';
import jwt_decode from 'jwt-decode';

// --- Set environment variables for auth configuration ---
process.env = {
  ...process.env,
  AUTH_DOMAIN: 'test-domain.example.com',
  CLIENT_ID: 'test-client-id',
};

// --- Mock Platform for mobile scenario ---
jest.mock('react-native', () => ({
  Platform: {
    OS: 'ios',
  },
}));

// --- Mock navigation hooks ---
const mockNavigate = jest.fn();
let mockRouteParams = {
  code: 'test_code',
  codeVerifier: 'test_verifier',
};
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
  useRoute: () => ({ params: mockRouteParams }),
}));

// --- Mock jwt_decode ---
jest.mock('jwt-decode');

// --- Mock expo-auth-session functions ---
jest.mock('expo-auth-session', () => ({
  makeRedirectUri: jest.fn(() => 'test_redirect_uri'),
  getRedirectUrl: jest.fn(() => ({ codeVerifier: 'test_verifier' })),
}));

// --- Mock AppContext ---
jest.mock('../app/context/AppContext', () => ({
  useAppContext: jest.fn(),
}));

// --- Setup global fetch ---
global.fetch = jest.fn();

// --- Test suite for AuthRedirect ---
describe('AuthRedirect Component', () => {
  const mockUserData = { email: 'test@example.com', sub: 'test_sub' };
  let mockSetUser, mockSetAuthToken;
  let originalWindow, originalConsoleError;

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock console.error so we can test error logging without polluting output.
    originalConsoleError = console.error;
    console.error = jest.fn();

    // Reset mocks for AppContext setters.
    mockSetUser = jest.fn();
    mockSetAuthToken = jest.fn();

    // For mobile scenario, ensure route.params has code.
    mockRouteParams = { code: 'test_code', codeVerifier: 'test_verifier' };

    // Save and mock the global window object for web scenario.
    originalWindow = global.window;
    global.window = {
      location: {
        search: '?code=test_code&code_verifier=test_verifier',
        history: { replaceState: jest.fn() },
      },
    };

    jwt_decode.mockReturnValue(mockUserData);
    global.fetch.mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ id_token: 'test_token' }),
      })
    );

    // Default AppContext mock: user not set.
    useAppContext.mockImplementation(() => ({
      user: null,
      setUser: mockSetUser,
      setAuthToken: mockSetAuthToken,
    }));

    // Use fake timers for async flows.
    jest.useFakeTimers();
  });

  afterEach(() => {
    global.window = originalWindow;
    console.error = originalConsoleError;
    jest.useRealTimers();
  });

  it('handles mobile auth code from route params', async () => {
    // Mobile: route.params exists.
    mockRouteParams = { code: 'test_code', codeVerifier: 'test_verifier' };
    useAppContext.mockImplementation(() => ({
      user: mockUserData,
      setUser: mockSetUser,
      setAuthToken: mockSetAuthToken,
    }));
    render(<AuthRedirect />);
    await act(async () => { jest.runAllTimers(); });
    // Force a second update if needed.
    await act(async () => { jest.runAllTimers(); });

    expect(mockSetUser).toHaveBeenCalledWith(mockUserData);
    expect(mockSetAuthToken).toHaveBeenCalledWith('test_token');
    expect(mockNavigate).toHaveBeenCalledWith('Home');
  });

  it('handles web auth code from URL', async () => {
    // Web: no route.params, but URL contains auth code.
    mockRouteParams = {};
    global.window.location.search = '?code=test_code&code_verifier=test_verifier';
    useAppContext.mockImplementation(() => ({
      user: mockUserData,
      setUser: mockSetUser,
      setAuthToken: mockSetAuthToken,
    }));
    render(<AuthRedirect />);
    await act(async () => { jest.runAllTimers(); });
    await act(async () => { jest.runAllTimers(); });

    expect(mockSetUser).toHaveBeenCalledWith(mockUserData);
    expect(mockSetAuthToken).toHaveBeenCalledWith('test_token');
    expect(mockNavigate).toHaveBeenCalledWith('Home');
  });

  it('handles token exchange failure', async () => {
    global.fetch.mockImplementationOnce(() =>
      Promise.resolve({
        ok: false,
        text: () => Promise.resolve('Token exchange failed'),
      })
    );
    render(<AuthRedirect />);
    await act(async () => { jest.runAllTimers(); });
    await act(async () => { jest.runAllTimers(); });

    expect(console.error).toHaveBeenCalledWith(
      'Error during auth redirect:',
      expect.any(Error)
    );
    expect(mockSetUser).toHaveBeenCalledWith(null);
    expect(mockNavigate).toHaveBeenCalledWith('LogIn');
  });

  it('handles missing auth code', async () => {
    mockRouteParams = {};
    global.window.location.search = '';
    render(<AuthRedirect />);
    await act(async () => { jest.runAllTimers(); });
    await act(async () => { jest.runAllTimers(); });
    expect(mockSetUser).toHaveBeenCalledWith(null);
    expect(mockNavigate).toHaveBeenCalledWith('LogIn');
  });

  it('handles network error during token exchange', async () => {
    global.fetch.mockImplementationOnce(() => Promise.reject(new Error('Network error')));
    render(<AuthRedirect />);
    await act(async () => { jest.runAllTimers(); });
    await act(async () => { jest.runAllTimers(); });

    expect(console.error).toHaveBeenCalledWith(
      'Error during auth redirect:',
      expect.any(Error)
    );
    expect(mockSetUser).toHaveBeenCalledWith(null);
    expect(mockNavigate).toHaveBeenCalledWith('LogIn');
  });

  it('navigates to Home when user is already set', async () => {
    // Pre-set the user in context.
    useAppContext.mockImplementation(() => ({
      user: mockUserData,
      setUser: mockSetUser,
      setAuthToken: mockSetAuthToken,
    }));
    render(<AuthRedirect />);
    await act(async () => { jest.runAllTimers(); });
    await act(async () => { jest.runAllTimers(); });
    expect(mockNavigate).toHaveBeenCalledWith('Home');
  });
});
