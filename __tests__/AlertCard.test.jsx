/* global describe, it, expect, jest, beforeEach, afterEach */
import React from 'react';
import { render, fireEvent, act, waitFor } from './jest-utility';
import { Linking, View, Text as RNText } from 'react-native';
import AlertCard from '../app/components/AlertCard';
import { useAppContext } from '../app/context/AppContext';

// --- Mocks for App Context ---
jest.mock('../app/context/AppContext', () => ({
  useAppContext: jest.fn(),
}));

// --- Mock Linking API ---
jest.mock('react-native/Libraries/Linking/Linking', () => ({
  openURL: jest.fn(),
}));

// --- Mock pushUser from queries ---
jest.mock('../app/queries.js', () => ({
  pushUser: jest.fn().mockResolvedValue({ success: true }),
}));

// --- Minimal mocks for react-native-paper components ---
// Card
const Card = ({ children, style, testID }) => <View style={style} testID={testID || 'card'}>{children}</View>;
Card.displayName = 'Card';

Card.Title = ({ title, subtitle, left, testID }) => (
  <View testID={testID || 'card-title'}>
    {left && left()}
    <RNText testID="card-title-text">{title}</RNText>
    <RNText testID="card-subtitle-text">{subtitle}</RNText>
  </View>
);
Card.Title.displayName = 'Card.Title';

Card.Content = ({ children }) => <View testID="card-content">{children}</View>;
Card.Content.displayName = 'Card.Content';

// Portal
const Portal = ({ children }) => <View testID="portal">{children}</View>;
Portal.displayName = 'Portal';

// Modal
const Modal = ({ visible, children }) => (visible ? <View testID="modal">{children}</View> : null);
Modal.displayName = 'Modal';

// Button (using onTouchEnd as a substitute for onPress)
const Button = ({ onPress, children, style }) => (
  <View testID="button" style={style} onTouchEnd={onPress}>
    {children}
  </View>
);
Button.displayName = 'Button';

// Avatar
const Avatar = {
  Icon: ({ icon }) => <View testID="avatar-icon">{icon}</View>,
};
Avatar.Icon.displayName = 'Avatar.Icon';

// Divider
const Divider = ({ style }) => <View testID="divider" style={style} />;
Divider.displayName = 'Divider';

// Text
const Text = ({ children, style }) => <RNText testID="text" style={style}>{children}</RNText>;
Text.displayName = 'Text';

// Mock react-native-paper module
jest.mock('react-native-paper', () => ({
  Card,
  Portal,
  Modal,
  Button,
  Avatar,
  Divider,
  Text,
}));

// --- Test Data ---
const mockSetAlert = jest.fn();
const mockWeather = { lat: 40.7128, lon: -74.006 };
const mockUser = {
  sub: 'user123',
  nickname: 'testuser',
  name: 'Test User',
  email: 'test@example.com',
};
const mockAlert = {
  title: 'Test Alert',
  severity: 'Warning',
  description: 'Test Description',
  effective_local: '2024-02-27T12:00:00',
  expires_local: '2024-02-28T12:00:00',
  regions: ['Test Region'],
  uri: 'https://test.com',
};

// --- AlertCard Tests ---
describe('AlertCard Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAppContext.mockReturnValue({
      weather: mockWeather,
      weatherCoords: { latitude: 40.7128, longitude: -74.006 },
      BASE_URL: 'https://api.example.com',
      alert: null,
      setAlert: mockSetAlert,
      user: mockUser,
      authToken: 'mock-token',
      expoPushToken: 'mock-expo-token',
    });
  });

  it('renders without alerts when no alert is present', () => {
    const { queryByText, getByTestId } = render(<AlertCard />);
    // Assuming that if no alert is present, a "No alerts available" message is not shown
    expect(queryByText('No alerts available')).toBeNull();
    expect(getByTestId('button')).toBeTruthy();
  });

  it('renders alert card when alert is present', async () => {
    useAppContext.mockReturnValue({
      weather: mockWeather,
      alert: mockAlert,
      setAlert: mockSetAlert,
      user: mockUser,
      BASE_URL: 'https://api.example.com',
      authToken: 'mock-token',
      expoPushToken: 'mock-expo-token',
    });
    const { getByTestId } = render(<AlertCard />);
    await waitFor(() => {
      expect(getByTestId('card-title-text').props.children).toBe(mockAlert.title);
    });
  });

  it('opens modal when alert card is pressed', async () => {
    useAppContext.mockReturnValue({
      weather: mockWeather,
      alert: mockAlert,
      setAlert: mockSetAlert,
      user: mockUser,
      BASE_URL: 'https://api.example.com',
      authToken: 'mock-token',
      expoPushToken: 'mock-expo-token',
    });
    const { getByTestId, queryByTestId } = render(<AlertCard />);
    await waitFor(() => {
      expect(getByTestId('card-title-text').props.children).toBe(mockAlert.title);
    });
    await act(async () => {
      fireEvent.press(getByTestId('card-title-text'));
    });
    expect(queryByTestId('modal')).toBeTruthy();
  });

  it('opens external link when "View Official Alert" is pressed', async () => {
    useAppContext.mockReturnValue({
      weather: mockWeather,
      alert: mockAlert,
      setAlert: mockSetAlert,
      user: mockUser,
      BASE_URL: 'https://api.example.com',
      authToken: 'mock-token',
      expoPushToken: 'mock-expo-token',
    });
    const { getByTestId, getByText } = render(<AlertCard />);
    await waitFor(() => {
      expect(getByTestId('card-title-text').props.children).toBe(mockAlert.title);
    });
    await act(async () => {
      fireEvent.press(getByTestId('card-title-text'));
    });
    // Simulate pressing the "View Official Alert" button inside the modal.
    await act(async () => {
      fireEvent.press(getByText('View Official Alert'));
    });
    expect(Linking.openURL).toHaveBeenCalledWith(mockAlert.uri);
  });

  it('fetches alerts when weather data is available', async () => {
    const mockResponse = {
      ok: true,
      json: jest.fn().mockResolvedValue({ alerts: [mockAlert] }),
    };
    global.fetch.mockResolvedValueOnce(mockResponse);
    render(<AlertCard />);
    await waitFor(() => {
      expect(mockSetAlert).toHaveBeenCalledWith(mockAlert);
    });
  });

  it('sets dummy alert when "Use Dummy Alert" button is pressed', async () => {
    const { getByText } = render(<AlertCard />);
    await act(async () => {
      fireEvent.press(getByText('Use Dummy Alert'));
    });
    expect(mockSetAlert).toHaveBeenCalled();
    const dummyAlert = mockSetAlert.mock.calls[0][0];
    expect(dummyAlert).toHaveProperty('description');
    expect(dummyAlert).toHaveProperty('severity');
    expect(dummyAlert).toHaveProperty('title');
  });

  it('handles API error correctly', async () => {
    const error = new Error('API Error');
    global.fetch.mockRejectedValueOnce(error);
    const originalConsoleLog = console.log;
    const mockLog = jest.fn();
    console.log = mockLog;
    render(<AlertCard />);
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
      expect(mockLog).toHaveBeenCalledWith('Failed to fetch alerts:', error);
    });
    console.log = originalConsoleLog;
  });

  it('handles missing weather data gracefully', async () => {
    useAppContext.mockReturnValue({
      weather: null,
      alert: null,
      setAlert: mockSetAlert,
    });
    const originalConsoleLog = console.log;
    const mockLog = jest.fn();
    console.log = mockLog;
    render(<AlertCard />);
    await waitFor(() => {
      expect(mockLog).toHaveBeenCalledWith('Weather context not available or missing lat/lon');
      expect(global.fetch).not.toHaveBeenCalled();
    });
    console.log = originalConsoleLog;
  });

  it('closes modal when "Close" button is pressed', async () => {
    useAppContext.mockReturnValue({
      weather: mockWeather,
      alert: mockAlert,
      setAlert: mockSetAlert,
      user: mockUser,
      BASE_URL: 'https://api.example.com',
      authToken: 'mock-token',
      expoPushToken: 'mock-expo-token',
    });
    const { getByTestId, queryByTestId, getByText } = render(<AlertCard />);
    await waitFor(() => {
      expect(getByTestId('card-title-text').props.children).toBe(mockAlert.title);
    });
    await act(async () => {
      fireEvent.press(getByTestId('card-title-text'));
    });
    expect(queryByTestId('modal')).toBeTruthy();
    await act(async () => {
      fireEvent.press(getByText('Close'));
    });
    expect(queryByTestId('modal')).toBeNull();
  });

  it('displays alert information correctly in the modal', async () => {
    useAppContext.mockReturnValue({
      weather: mockWeather,
      alert: mockAlert,
      setAlert: mockSetAlert,
      user: mockUser,
      BASE_URL: 'https://api.example.com',
      authToken: 'mock-token',
      expoPushToken: 'mock-expo-token',
    });
    const { getByTestId, getByText, getAllByText } = render(<AlertCard />);
    await waitFor(() => {
      expect(getByTestId('card-title-text').props.children).toBe(mockAlert.title);
    });
    await act(async () => {
      fireEvent.press(getByTestId('card-title-text'));
    });
    const modal = getByTestId('modal');
    expect(modal).toBeTruthy();
    const titleElements = getAllByText(mockAlert.title);
    expect(titleElements.length).toBeGreaterThan(0);
    expect(getByText('Close')).toBeTruthy();
    expect(getByText('View Official Alert')).toBeTruthy();
  });
});
