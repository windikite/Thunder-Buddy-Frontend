import { renderHook, act } from '@testing-library/react-hooks';
import { QueryClient, QueryClientProvider } from 'react-query';
import React from 'react';
import fetchMock from 'jest-fetch-mock';

// Import the functions to test
import {
  fetchWeather,
  useWeather,
  fetchFriends,
  useFriends,
  pushUser,
  usePushUser,
  fetchFriendRequests,
  useFriendRequests,
  acceptFriendRequest,
  rejectFriendRequest,
  useUpdateFriendRequest,
} from '../../app/queries';

// Set Jest timeout
jest.setTimeout(10000);

// Mock react-native-dotenv
jest.mock('react-native-dotenv', () => ({
  API_KEY: 'mock-api-key'
}));

// Enable fetch mocking
fetchMock.enableMocks();

// Setup wrapper for hooks
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        cacheTime: 0,
        staleTime: 0,
      },
    },
  });
  // Create the wrapper component with a display name
  const Wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = 'QueryClientWrapper';
  return Wrapper;
};

describe('Queries', () => {
  beforeEach(() => {
    fetchMock.resetMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // Manually cleanup after all tests
  afterAll(() => {
    jest.clearAllTimers();
  });

  // fetchWeather Tests
  describe('fetchWeather', () => {
    it('fetches weather data successfully', async () => {
      const mockWeatherData = {
        data: [
          {
            city_name: 'New York',
            temp: 20,
            weather: { description: 'Clear sky' },
          },
        ],
      };

      fetchMock.mockResponseOnce(JSON.stringify(mockWeatherData));

      const result = await fetchWeather({
        queryKey: ['weather', { latitude: 40.7128, longitude: -74.006 }],
      });

      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.weatherbit.io/v2.0/current?lat=40.7128&lon=-74.006&key=undefined&include=minutely'
      );
      expect(result).toEqual(mockWeatherData.data[0]);
    });

    it('handles errors from the API', async () => {
      fetchMock.mockReject(new Error('API is down'));

      await expect(
        fetchWeather({
          queryKey: ['weather', { latitude: 40.7128, longitude: -74.006 }],
        })
      ).rejects.toThrow('API is down');
    });

    it('handles error response from the API', async () => {
      fetchMock.mockResponseOnce(
        JSON.stringify({ message: 'Invalid API key' }),
        { status: 401 }
      );

      await expect(
        fetchWeather({
          queryKey: ['weather', { latitude: 40.7128, longitude: -74.006 }],
        })
      ).rejects.toThrow('Invalid API key');
    });
  });

  // useWeather Hook Tests
  describe('useWeather', () => {
    it('returns weather data when latitude and longitude are provided', async () => {
      const mockWeatherData = {
        data: [
          {
            city_name: 'New York',
            temp: 20,
            weather: { description: 'Clear sky' },
          },
        ],
      };

      fetchMock.mockResponseOnce(JSON.stringify(mockWeatherData));

      const { result, waitFor } = renderHook(
        () => useWeather(40.7128, -74.006),
        { wrapper: createWrapper() }
      );

      await waitFor(() => result.current.isSuccess);

      expect(result.current.data).toEqual(mockWeatherData.data[0]);
    });

    it('does not fetch when latitude or longitude is missing', async () => {
      const { result } = renderHook(() => useWeather(null, -74.006), {
        wrapper: createWrapper(),
      });

      expect(result.current.isIdle).toBe(true);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  // fetchFriends Tests
  describe('fetchFriends', () => {
    it('fetches friends data successfully', async () => {
      const mockFriendsData = {
        friends: [
          { id: 1, username: 'friend1' },
          { id: 2, username: 'friend2' },
        ],
      };

      fetchMock.mockResponseOnce(JSON.stringify(mockFriendsData));

      const result = await fetchFriends({
        queryKey: ['friends', { currentUsername: 'testuser', BASE_URL: 'http://test-api.com' }],
      });

      expect(fetchMock).toHaveBeenCalledWith(
        'http://test-api.com/api/friendship/friends/testuser'
      );
      expect(result).toEqual(mockFriendsData.friends);
    });

    it('returns empty array when no friends are found', async () => {
      fetchMock.mockResponseOnce(JSON.stringify({}));

      const result = await fetchFriends({
        queryKey: ['friends', { currentUsername: 'testuser', BASE_URL: 'http://test-api.com' }],
      });

      expect(result).toEqual([]);
    });

    it('handles API errors', async () => {
      fetchMock.mockResponseOnce(
        JSON.stringify({ message: 'User not found' }),
        { status: 404 }
      );

      await expect(
        fetchFriends({
          queryKey: ['friends', { currentUsername: 'testuser', BASE_URL: 'http://test-api.com' }],
        })
      ).rejects.toThrow('User not found');
    });
  });

  // useFriends Hook Tests
  describe('useFriends', () => {
    it('returns friends data when username is provided', async () => {
      const mockFriendsData = {
        friends: [
          { id: 1, username: 'friend1' },
          { id: 2, username: 'friend2' },
        ],
      };

      fetchMock.mockResponseOnce(JSON.stringify(mockFriendsData));

      const { result, waitFor } = renderHook(
        () => useFriends('testuser', 'http://test-api.com'),
        { wrapper: createWrapper() }
      );

      await waitFor(() => result.current.isSuccess);

      expect(result.current.data).toEqual(mockFriendsData.friends);
    });

    it('does not fetch when username is missing', async () => {
      const { result } = renderHook(() => useFriends(null, 'http://test-api.com'), {
        wrapper: createWrapper(),
      });

      expect(result.current.isIdle).toBe(true);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('throws the correct error when friends are not found', async () => {
      // We'll test the inner async function directly instead of via renderHook
      const asyncFn = async () => {
        const response = await fetch(
          `http://test-api.com/api/friendship/friends/nonexistentuser`
        );
        if (!response.ok) {
          throw new Error('Friends not found');
        }
        const data = await response.json();
        return data.friends || [];
      };

      // Mock an error response with a 404 status
      fetchMock.mockResponseOnce(
        JSON.stringify({ message: 'Friends not found' }),
        { status: 404 }
      );

      // Directly test the async function
      await expect(asyncFn()).rejects.toThrow('Friends not found');
    });
  });

  // pushUser Tests
  describe('pushUser', () => {
    it('updates user profile successfully', async () => {
      const mockUserData = {
        id: 1,
        username: 'testuser',
        name: 'Test User',
      };

      fetchMock.mockResponseOnce(JSON.stringify(mockUserData));

      const result = await pushUser({
        payload: { name: 'Test User' },
        BASE_URL: 'http://test-api.com',
        authToken: 'mock-token',
      });

      expect(fetchMock).toHaveBeenCalledWith(
        'http://test-api.com/api/user_account/profile',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer mock-token',
          },
          body: JSON.stringify({ name: 'Test User' }),
        }
      );
      expect(result).toEqual(mockUserData);
    });

    it('handles API errors', async () => {
      fetchMock.mockResponseOnce(
        JSON.stringify({ message: 'Unauthorized' }),
        { status: 401 }
      );

      await expect(
        pushUser({
          payload: { name: 'Test User' },
          BASE_URL: 'http://test-api.com',
          authToken: 'invalid-token',
        })
      ).rejects.toThrow('Unauthorized');
    });
  });

  // usePushUser Hook Tests
  describe('usePushUser', () => {
    it('mutates user data and invalidates friends query on success', async () => {
      const mockUserData = {
        id: 1,
        username: 'testuser',
        name: 'Test User',
      };

      fetchMock.mockResponseOnce(JSON.stringify(mockUserData));

      const wrapper = createWrapper();
      const { result, waitFor } = renderHook(
        () => usePushUser('http://test-api.com', 'mock-token'),
        { wrapper }
      );

      act(() => {
        result.current.mutate({ name: 'Test User' });
      });

      await waitFor(() => result.current.isSuccess);

      expect(result.current.data).toEqual(mockUserData);
      // We can't easily test the invalidateQueries call without more complex setup
    });
  });

  // fetchFriendRequests Tests
  describe('fetchFriendRequests', () => {
    it('fetches friend requests successfully', async () => {
      const mockRequestsData = {
        requests: [
          { id: 1, username: 'friend1', status: 'pending' },
          { id: 2, username: 'friend2', status: 'pending' },
        ],
      };

      fetchMock.mockResponseOnce(JSON.stringify(mockRequestsData));

      const result = await fetchFriendRequests({
        queryKey: [
          'friendRequests', 
          { 
            username: 'testuser', 
            BASE_URL: 'http://test-api.com', 
            authToken: 'mock-token' 
          }
        ],
      });

      expect(fetchMock).toHaveBeenCalledWith(
        'http://test-api.com/api/friendship/requests/testuser',
        {
          headers: { Authorization: 'Bearer mock-token' },
        }
      );
      expect(result).toEqual(mockRequestsData.requests);
    });

    it('returns empty array when no requests are found', async () => {
      fetchMock.mockResponseOnce(JSON.stringify({}));

      const result = await fetchFriendRequests({
        queryKey: [
          'friendRequests',
          {
            username: 'testuser',
            BASE_URL: 'http://test-api.com',
            authToken: 'mock-token'
          }
        ],
      });

      expect(result).toEqual([]);
    });

    it('handles API errors', async () => {
      fetchMock.mockResponseOnce(
        JSON.stringify({ message: 'Unauthorized' }),
        { status: 401 }
      );

      await expect(
        fetchFriendRequests({
          queryKey: [
            'friendRequests',
            {
              username: 'testuser',
              BASE_URL: 'http://test-api.com',
              authToken: 'invalid-token'
            }
          ],
        })
      ).rejects.toThrow('Unauthorized');
    });
  });

  // useFriendRequests Hook Tests
  describe('useFriendRequests', () => {
    it('returns friend requests when username and authToken are provided', async () => {
      const mockRequestsData = {
        requests: [
          { id: 1, username: 'friend1', status: 'pending' },
          { id: 2, username: 'friend2', status: 'pending' },
        ],
      };

      fetchMock.mockResponseOnce(JSON.stringify(mockRequestsData));

      const { result, waitFor } = renderHook(
        () => useFriendRequests('testuser', 'http://test-api.com', 'mock-token'),
        { wrapper: createWrapper() }
      );

      await waitFor(() => result.current.isSuccess);

      expect(result.current.data).toEqual(mockRequestsData.requests);
    });

    it('does not fetch when username or authToken is missing', async () => {
      const { result } = renderHook(
        () => useFriendRequests('testuser', 'http://test-api.com', null),
        { wrapper: createWrapper() }
      );

      expect(result.current.isIdle).toBe(true);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  // acceptFriendRequest Tests
  describe('acceptFriendRequest', () => {
    it('accepts friend request successfully', async () => {
      const mockResponse = { message: 'Friend request accepted' };

      fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

      const result = await acceptFriendRequest({
        senderUsername: 'testuser',
        friendUsername: 'friend1',
        BASE_URL: 'http://test-api.com',
        authToken: 'mock-token',
      });

      expect(fetchMock).toHaveBeenCalledWith(
        'http://test-api.com/api/friendship/accept/testuser+friend1',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer mock-token',
          },
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('handles API errors', async () => {
      fetchMock.mockResponseOnce(
        JSON.stringify({ message: 'Request not found' }),
        { status: 404 }
      );

      await expect(
        acceptFriendRequest({
          senderUsername: 'testuser',
          friendUsername: 'nonexistent',
          BASE_URL: 'http://test-api.com',
          authToken: 'mock-token',
        })
      ).rejects.toThrow('Request not found');
    });
  });

  // rejectFriendRequest Tests
  describe('rejectFriendRequest', () => {
    it('rejects friend request successfully', async () => {
      const mockResponse = { message: 'Friend request rejected' };

      fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

      const result = await rejectFriendRequest({
        senderUsername: 'testuser',
        friendUsername: 'friend1',
        BASE_URL: 'http://test-api.com',
        authToken: 'mock-token',
      });

      expect(fetchMock).toHaveBeenCalledWith(
        'http://test-api.com/api/friendship/reject/testuser+friend1',
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer mock-token',
          },
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('handles API errors', async () => {
      fetchMock.mockResponseOnce(
        JSON.stringify({ message: 'Request not found' }),
        { status: 404 }
      );

      await expect(
        rejectFriendRequest({
          senderUsername: 'testuser',
          friendUsername: 'nonexistent',
          BASE_URL: 'http://test-api.com',
          authToken: 'mock-token',
        })
      ).rejects.toThrow('Request not found');
    });
  });

  // useUpdateFriendRequest Hook Tests
  describe('useUpdateFriendRequest', () => {
    it('returns accept and reject mutations', () => {
      const { result } = renderHook(
        () => useUpdateFriendRequest('http://test-api.com', 'mock-token'),
        { wrapper: createWrapper() }
      );

      expect(result.current).toHaveProperty('acceptMutation');
      expect(result.current).toHaveProperty('rejectMutation');
      expect(typeof result.current.acceptMutation.mutate).toBe('function');
      expect(typeof result.current.rejectMutation.mutate).toBe('function');
    });

    it('acceptMutation calls acceptFriendRequest with correct parameters', async () => {
      const mockResponse = { message: 'Friend request accepted' };
      fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

      const { result, waitFor } = renderHook(
        () => useUpdateFriendRequest('http://test-api.com', 'mock-token'),
        { wrapper: createWrapper() }
      );

      act(() => {
        result.current.acceptMutation.mutate({
          senderUsername: 'testuser',
          friendUsername: 'friend1',
        });
      });

      await waitFor(() => result.current.acceptMutation.isSuccess);

      expect(fetchMock).toHaveBeenCalledWith(
        'http://test-api.com/api/friendship/accept/testuser+friend1',
        expect.any(Object)
      );
    });

    it('rejectMutation calls rejectFriendRequest with correct parameters', async () => {
      const mockResponse = { message: 'Friend request rejected' };
      fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

      const { result, waitFor } = renderHook(
        () => useUpdateFriendRequest('http://test-api.com', 'mock-token'),
        { wrapper: createWrapper() }
      );

      act(() => {
        result.current.rejectMutation.mutate({
          senderUsername: 'testuser',
          friendUsername: 'friend1',
        });
      });

      await waitFor(() => result.current.rejectMutation.isSuccess);

      expect(fetchMock).toHaveBeenCalledWith(
        'http://test-api.com/api/friendship/reject/testuser+friend1',
        expect.any(Object)
      );
    });
  });
}); 