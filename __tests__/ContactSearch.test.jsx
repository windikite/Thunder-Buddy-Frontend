import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { render } from './jest-utility';
import ContactSearch from '../app/components/ContactSearch';
import { useAppContext } from '../app/context/AppContext';

jest.mock('../app/context/AppContext', () => ({
  useAppContext: jest.fn(),
}));

global.fetch = jest.fn();

const mockContextValue = {
  user: {
    id: 'test-user-id',
    name: 'Test User',
    email: 'test@example.com',
    sub: 'auth0|12345',
    nickname: 'testuser',
  },
  BASE_URL: 'https://api.example.com',
};

describe('ContactSearch Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAppContext.mockReturnValue(mockContextValue);
    global.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ message: 'Friend request sent!' }),
    });
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders the input field', () => {
    const { getByPlaceholderText } = render(<ContactSearch />);
    expect(getByPlaceholderText('Username')).toBeTruthy();
  });

  it('updates input value correctly', () => {
    const { getByPlaceholderText } = render(<ContactSearch />);
    const input = getByPlaceholderText('Username');
    fireEvent.changeText(input, 'test');
    expect(input.props.value).toBe('test');
  });

  it('submits friend request when input is submitted', async () => {
    const { getByPlaceholderText } = render(<ContactSearch />);
    const input = getByPlaceholderText('Username');
    fireEvent.changeText(input, 'friendname');

    await act(async () => {
      fireEvent(input, 'submitEditing');
      jest.runAllTimers();
    });

    // Verify that the fetch call was made with the expected URL.
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.example.com/api/friendship/request/testuser+friendname',
      { method: 'POST' }
    );
  });

  it('shows a success message when the request succeeds', async () => {
    const { getByPlaceholderText, getByText } = render(<ContactSearch />);
    const input = getByPlaceholderText('Username');
    fireEvent.changeText(input, 'friendname');

    await act(async () => {
      fireEvent(input, 'submitEditing');
      jest.runAllTimers();
    });
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    // Simply check that some success text is displayed.
    expect(getByText('Friend request sent!')).toBeTruthy();
  });
});
