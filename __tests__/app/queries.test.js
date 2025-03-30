import * as queries from '../../app/queries';

// Mock fetch for all tests
global.fetch = jest.fn();

describe('API Query Functions', () => {
  // Setup mock API responses
  const mockWeather = { temp: 25, weather: { description: 'Clear Sky' } };
  const mockFriends = [{ username: 'user1' }, { username: 'user2' }];
  const mockRequests = [{ sender: 'user1' }, { sender: 'user2' }];
  
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch.mockClear();
  });

  test('fetchWeather returns weather data', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: [mockWeather] }),
    });

    const result = await queries.fetchWeather({
      queryKey: ['weather', { latitude: 40.7128, longitude: -74.006 }],
    });

    expect(result).toEqual(mockWeather);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('lat=40.7128&lon=-74.006')
    );
  });

  test('fetchFriends returns friend list', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ friends: mockFriends }),
    });

    const result = await queries.fetchFriends({
      queryKey: ['friends', { currentUsername: 'testuser', BASE_URL: 'http://test.api' }],
    });

    expect(result).toEqual(mockFriends);
    expect(global.fetch).toHaveBeenCalledWith(
      'http://test.api/api/friendship/friends/testuser'
    );
  });

  test('pushUser sends user data', async () => {
    const successResponse = { success: true };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => successResponse,
    });

    const userData = { name: 'Test User' };
    const result = await queries.pushUser({
      payload: userData,
      BASE_URL: 'http://test.api',
      authToken: 'test-token',
    });

    expect(result).toEqual(successResponse);
    expect(global.fetch).toHaveBeenCalledWith(
      'http://test.api/api/user_account/profile',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(userData),
      })
    );
  });

  test('fetchFriendRequests returns requests', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ requests: mockRequests }),
    });

    const result = await queries.fetchFriendRequests({
      queryKey: ['friendRequests', { 
        username: 'testuser', 
        BASE_URL: 'http://test.api', 
        authToken: 'test-token' 
      }],
    });

    expect(result).toEqual(mockRequests);
    expect(global.fetch).toHaveBeenCalledWith(
      'http://test.api/api/friendship/requests/testuser',
      expect.objectContaining({
        headers: { Authorization: 'Bearer test-token' },
      })
    );
  });
});
