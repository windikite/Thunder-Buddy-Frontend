/* eslint-env jest */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from 'react-query';
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from '@shopify/restyle';
import { theme } from '../../app/stylesheets/theme';

import Notifications from '../../app/components/Notifications';
import {
  useFriendRequests,
  useGroupInvites,
  useUpdateFriendRequest,
  useRespondGroupInvite
} from '../../app/queries';
import { useAppContext } from '../../app/context/AppContext';

// Mock the config module instead of environment variables
jest.mock('../../app/config', () => ({
  WEATHERBIT_API_KEY: 'test_api_key',
  API_URL: 'localhost',
  API_PORT: '5000',
  AUTH_DOMAIN: 'dev-test.us.auth0.com',
  CLIENT_ID: 'test_client_id',
  getBaseUrl: () => 'http://localhost:5000'
}));

jest.mock('../../app/context/AppContext');
jest.mock('../../app/queries');

const Providers = ({ children }) => (
  <QueryClientProvider client={new QueryClient()}>
    <ThemeProvider theme={theme}>
      <NavigationContainer>{children}</NavigationContainer>
    </ThemeProvider>
  </QueryClientProvider>
);

describe('Notifications Component', () => {
  const mockAccept = jest.fn();
  const mockReject = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    useAppContext.mockReturnValue({ user: { nickname: 'testUser' }, BASE_URL: '', authToken: '' });
    useUpdateFriendRequest.mockReturnValue({ acceptMutation: { mutate: mockAccept }, rejectMutation: { mutate: mockReject } });
    useRespondGroupInvite.mockReturnValue({ accept: { mutate: mockAccept }, reject: { mutate: mockReject } });
    useGroupInvites.mockReturnValue({ isLoading: false, error: null, data: [] });
  });

  it('shows loading state', () => {
    useFriendRequests.mockReturnValue({ isLoading: true, error: null, data: [] });
    render(<Notifications />, { wrapper: Providers });
    expect(screen.getByText('Loading...')).toBeTruthy();
  });

  it('shows empty message on error or no data', () => {
    useFriendRequests.mockReturnValue({ isLoading: false, error: new Error('fail'), data: [] });
    render(<Notifications />, { wrapper: Providers });
    expect(screen.getByText('All caught up!')).toBeTruthy();
  });

  it('renders and handles friend request', () => {
    useFriendRequests.mockReturnValue({ isLoading: false, error: null, data: [{ senderUsername: 'user1', friendUsername: 'testUser' }] });
    render(<Notifications />, { wrapper: Providers });
    expect(screen.getByText('user1 sent you a friend request')).toBeTruthy();
    fireEvent.press(screen.getByText('Accept'));
    expect(mockAccept).toHaveBeenCalledWith({ senderUsername: 'user1', friendUsername: 'testUser' });
    fireEvent.press(screen.getByText('Reject'));
    expect(mockReject).toHaveBeenCalledWith({ senderUsername: 'user1', friendUsername: 'testUser' });
  });

  it('renders and handles group invite', () => {
    useFriendRequests.mockReturnValue({ isLoading: false, error: null, data: [] });
    useGroupInvites.mockReturnValue({ isLoading: false, error: null, data: [{ id: 1, group_name: 'Group1' }] });
    render(<Notifications />, { wrapper: Providers });
    expect(screen.getByText('Group1 invited you to join')).toBeTruthy();
    fireEvent.press(screen.getByText('Accept'));
    expect(mockAccept).toHaveBeenCalledWith(1);
    fireEvent.press(screen.getByText('Reject'));
    expect(mockReject).toHaveBeenCalledWith(1);
  });
});
