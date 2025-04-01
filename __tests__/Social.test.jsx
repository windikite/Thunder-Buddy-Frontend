import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { render } from './jest-utility';
import Social from '../app/components/Social';
import { useAppContext } from '../app/context/AppContext';

// --- Mock AppContext ---
jest.mock('../app/context/AppContext', () => ({
  useAppContext: jest.fn(),
}));

// --- Mock child components ---
jest.mock('../app/components/ContactList', () => 'MockContactList');
jest.mock('../app/components/ContactSearch', () => 'MockContactSearch');
jest.mock('../app/components/GroupList', () => 'MockGroupList');

// --- Mock navigation ---
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

describe('Social Component', () => {
  beforeEach(() => {
    useAppContext.mockReturnValue({
      user: { name: 'Test User' },
      BASE_URL: '',
      authToken: '',
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders Create Group button', () => {
    const { getByText } = render(<Social />);
    expect(getByText('Create Group')).toBeTruthy();
  });

  it('navigates to GroupManager when Create Group button is pressed', () => {
    const { getByText } = render(<Social />);
    const button = getByText('Create Group');
    fireEvent.press(button);
    expect(mockNavigate).toHaveBeenCalledWith('GroupManager');
  });
});
