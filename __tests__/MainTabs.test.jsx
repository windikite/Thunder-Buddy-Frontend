import React from 'react';
import { render } from './jest-utility';
import MainTabs from '../app/components/MainTabs';
import { describe, test, expect } from '@jest/globals';

// Mocks for bottom tab navigator and Ionicons remain as needed
jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: () => ({
    Navigator: ({ children, screenOptions }) => (
      <mock-navigator screenOptions={screenOptions}>{children}</mock-navigator>
    ),
    Screen: ({ name, component, options }) => (
      <mock-screen name={name} component={component} options={options} />
    ),
  }),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: ({ name, size, color }) => <mock-icon name={name} size={size} color={color} />,
}));

jest.mock('../app/components/Home', () => () => 'Home');
jest.mock('../app/components/Alerts', () => () => 'Alerts');
jest.mock('../app/components/Notifications', () => () => 'Notifications');
jest.mock('../app/stacks/SocialStack', () => () => 'Social');

describe('MainTabs Component', () => {
  test('renders all tab screens', () => {
    const { UNSAFE_root } = render(<MainTabs />);
    const screens = UNSAFE_root.findAllByType('mock-screen');
    expect(screens).toHaveLength(4);
  });

  test('applies correct screen options', () => {
    const { UNSAFE_root } = render(<MainTabs />);
    const screens = UNSAFE_root.findAllByType('mock-screen');
    screens.forEach(screen => {
      expect(screen.props.options).toEqual({ headerShown: false });
    });
  });

  test('renders correct tab icons based on route name', () => {
    const { UNSAFE_root } = render(<MainTabs />);
    const navigator = UNSAFE_root.findByType('mock-navigator');
    const screenOptions = navigator.props.screenOptions;

    // Test that for the "Home" route, the icon name is "home"
    const homeIcon = screenOptions({ route: { name: 'Home' } }).tabBarIcon({
      color: 'black',
      size: 24,
    });
    expect(homeIcon.props.name).toBe('home');

    // Similarly, test for "Social" route.
    const socialIcon = screenOptions({ route: { name: 'Social' } }).tabBarIcon({
      color: 'black',
      size: 24,
    });
    expect(socialIcon.props.name).toBe('people');
  });
});
