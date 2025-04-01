/* global describe, it, expect, jest, beforeEach, afterEach */
import React from 'react';
import { waitFor, fireEvent } from '@testing-library/react-native';
import { render } from './jest-utility';
import { beforeEach, afterEach } from '@jest/globals';
import { useAppContext } from '../app/context/AppContext';
import Home from '../app/components/Home';

// --- Mock console.log so we can verify logging ---
let consoleLogSpy;

jest.mock('../app/context/AppContext', () => ({
  useAppContext: jest.fn(),
}));

// --- Mock child components if not already mocked elsewhere ---
jest.mock('../app/components/WeatherCard', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => {
    const React = require('react');
    const { View, Text } = require('react-native');
    return (
      <View testID="weather-card">
        <Text>Weather Card</Text>
      </View>
    );
  }),
}));

jest.mock('../app/components/AlertCard', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => {
    const React = require('react');
    const { View, Text } = require('react-native');
    return (
      <View testID="alert-card">
        <Text>Alert Card</Text>
      </View>
    );
  }),
}));

jest.mock('../app/components/LogOut', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => {
    const React = require('react');
    const { View, Text } = require('react-native');
    return (
      <View testID="logout-component">
        <Text>Log Out</Text>
      </View>
    );
  }),
}));

// --- Mock navigation ---
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

describe('Home Component', () => {
  const mockUser = { name: 'Test User' };

  beforeEach(() => {
    jest.clearAllMocks();
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    // By default, we provide a context with no user (to test redirection).
    useAppContext.mockReturnValue({
      user: null,
      setUser: jest.fn(),
      weather: null,
      alert: null,
      setWeather: jest.fn(),
      setAlert: jest.fn(),
    });
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  it('navigates to LogIn when user is not logged in', async () => {
    render(<Home />);
    await waitFor(() => {
      // Check that the useEffect logs and navigates to 'LogIn'
      expect(consoleLogSpy).toHaveBeenCalledWith('user', null);
      expect(consoleLogSpy).toHaveBeenCalledWith('redirecting to login...');
      expect(mockNavigate).toHaveBeenCalledWith('LogIn');
    });
  });

  it('renders welcome message and child components when user is logged in', async () => {
    useAppContext.mockReturnValue({
      user: mockUser,
      setUser: jest.fn(),
      weather: { some: 'weather' },
      alert: { some: 'alert' },
      setWeather: jest.fn(),
      setAlert: jest.fn(),
    });
    const { getByText, getByTestId } = render(<Home />);

    // Check for the welcome message – note that Home always renders "Welcome!"
    await waitFor(() => {
      expect(getByText('Welcome!')).toBeTruthy();
    });
    // Verify that the mocked child components are rendered.
    expect(getByTestId('weather-card')).toBeTruthy();
    expect(getByTestId('alert-card')).toBeTruthy();
    expect(getByTestId('logout-component')).toBeTruthy();
  });

  it('logs user state changes in useEffect', async () => {
    useAppContext.mockReturnValue({
      user: mockUser,
      setUser: jest.fn(),
      weather: null,
      alert: null,
      setWeather: jest.fn(),
      setAlert: jest.fn(),
    });
    render(<Home />);
    await waitFor(() => {
      expect(consoleLogSpy).toHaveBeenCalledWith('user', mockUser);
    });
  });
});
