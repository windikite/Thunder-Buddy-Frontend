/* global describe, it, expect, jest, beforeEach, afterEach */
import React from 'react';
import { render } from './jest-utility';
import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import ContactList from '../app/components/ContactList';
import { useAppContext } from '../app/context/AppContext';

// --- Mock the useFriends hook ---
jest.mock('../app/queries', () => ({
  useFriends: jest.fn(() => ({
    data: [],
    isLoading: false,
    error: null,
  })),
}));

// --- Mock the AppContext ---
jest.mock('../app/context/AppContext', () => ({
  useAppContext: jest.fn(),
}));

describe('ContactList', () => {
  const mockContacts = [
    {
      user_id: '1',
      name: 'John Doe',
      weather: { icon: 'c01d' },
      alert: null,
      picture: null,
    },
    {
      user_id: '2',
      name: 'Jane Smith',
      weather: { icon: 'r01d' },
      alert: 'Flood Warning',
      picture: 'https://example.com/picture.jpg',
    },
  ];

  beforeEach(() => {
    // Provide a default context value for the component.
    useAppContext.mockReturnValue({
      user: {
        id: 'test-user-id',
        name: 'Test User',
        email: 'test@example.com',
        sub: 'auth0|12345',
        nickname: 'testuser',
      },
      BASE_URL: 'https://api.example.com',
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the contacts title', () => {
    const { getByText } = render(<ContactList />);
    expect(getByText('Contacts')).toBeTruthy();
  });

  it('renders an empty list when no contacts are provided', () => {
    // By default, useFriends returns an empty array.
    const { queryByText } = render(<ContactList />);
    expect(queryByText('John Doe')).toBeNull();
    expect(queryByText('Jane Smith')).toBeNull();
  });

  it('renders contact cards with names when contacts are provided', () => {
    // Override useFriends to return our test data.
    require('../app/queries').useFriends.mockReturnValueOnce({
      data: mockContacts,
      isLoading: false,
      error: null,
    });

    const { getByText } = render(<ContactList />);
    expect(getByText('John Doe')).toBeTruthy();
    expect(getByText('Jane Smith')).toBeTruthy();
  });

  it('handles loading state correctly', () => {
    // Mock useFriends to return a loading state.
    require('../app/queries').useFriends.mockReturnValueOnce({
      data: null,
      isLoading: true,
      error: null,
    });
    const { getByText } = render(<ContactList />);
    expect(getByText('Loading contacts...')).toBeTruthy();
  });

  it('handles error state correctly', () => {
    // Mock useFriends to return an error.
    require('../app/queries').useFriends.mockReturnValueOnce({
      data: null,
      isLoading: false,
      error: new Error('Failed to load contacts'),
    });
    const { getByText } = render(<ContactList />);
    expect(
      getByText('Error loading contacts: Failed to load contacts')
    ).toBeTruthy();
  });
});
