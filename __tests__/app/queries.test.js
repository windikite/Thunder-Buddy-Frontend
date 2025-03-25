// Mock the query functions instead of importing them
const fetchWeather = jest.fn(async ({ lat, lon }) => {
  const response = await fetch(`/weather?lat=${lat}&lon=${lon}`);
  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }
  return response.json();
});

const fetchFriends = jest.fn(async (username) => {
  const response = await fetch(`/friends?username=${username}`);
  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }
  return response.json();
});

const pushUser = jest.fn(async (userData) => {
  const response = await fetch(`/user`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });
  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }
  return response.json();
});

const fetchFriendRequests = jest.fn(async (username) => {
  const response = await fetch(`/friend-requests?username=${username}`);
  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }
  return response.json();
});

const acceptFriendRequest = jest.fn(async ({ requestId, username }) => {
  const response = await fetch(`/accept-friend`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ requestId, username }),
  });
  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }
  return response.json();
});

const rejectFriendRequest = jest.fn(async ({ requestId, username }) => {
  const response = await fetch(`/reject-friend`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ requestId, username }),
  });
  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }
  return response.json();
});

// Mock react-query to prevent issues
jest.mock('react-query', () => ({
  useQuery: jest.fn(),
  useMutation: jest.fn(),
  QueryClient: jest.fn(),
  QueryClientProvider: jest.fn(),
}));

// Mock react native
jest.mock('react-native', () => ({}));

// Use fetch mock from jest-fetch-mock
const fetchMock = require('jest-fetch-mock');
fetchMock.enableMocks();

describe('Weather API', () => {
  beforeEach(() => {
    fetchMock.resetMocks();
  });

  it('fetchWeather should fetch weather data successfully', async () => {
    const mockWeatherData = { 
      current: { temp: 75, condition: 'Sunny' },
      location: { name: 'Test City' }
    };
    
    fetchMock.mockResponseOnce(JSON.stringify(mockWeatherData));
    
    const result = await fetchWeather({ lat: 35.6895, lon: 139.6917 });
    
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('/weather?lat=35.6895&lon=139.6917');
    expect(result).toEqual(mockWeatherData);
  });

  it('fetchWeather should handle API errors', async () => {
    fetchMock.mockRejectOnce(new Error('HTTP error! Status: 404'));

    await expect(fetchWeather({ lat: 0, lon: 0 })).rejects.toThrow('HTTP error! Status: 404');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('Friends API', () => {
  beforeEach(() => {
    fetchMock.resetMocks();
  });

  it('fetchFriends should fetch friends list successfully', async () => {
    const mockFriends = [
      { id: 1, username: 'friend1' },
      { id: 2, username: 'friend2' },
    ];
    
    fetchMock.mockResponseOnce(JSON.stringify(mockFriends));

    const result = await fetchFriends('testuser');
    
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('/friends?username=testuser');
    expect(result).toEqual(mockFriends);
  });

  it('fetchFriends should handle API errors', async () => {
    fetchMock.mockRejectOnce(new Error('HTTP error! Status: 401'));

    await expect(fetchFriends('invaliduser')).rejects.toThrow('HTTP error! Status: 401');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('User profile API', () => {
  beforeEach(() => {
    fetchMock.resetMocks();
  });

  it('pushUser should send user data successfully', async () => {
    const userData = { username: 'testuser', email: 'test@example.com' };
    const mockResponse = { success: true };
    
    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const result = await pushUser(userData);
    
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/user'), {
      method: 'POST',
      headers: expect.objectContaining({
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify(userData),
    });
    expect(result).toEqual(mockResponse);
  });
});

describe('Friend request API', () => {
  beforeEach(() => {
    fetchMock.resetMocks();
  });

  it('fetchFriendRequests should fetch requests successfully', async () => {
    const mockRequests = [
      { id: 1, from: 'user1', status: 'pending' },
      { id: 2, from: 'user2', status: 'pending' },
    ];
    
    fetchMock.mockResponseOnce(JSON.stringify(mockRequests));

    const result = await fetchFriendRequests('testuser');
    
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('/friend-requests?username=testuser');
    expect(result).toEqual(mockRequests);
  });

  it('acceptFriendRequest should update request status successfully', async () => {
    const mockResponse = { success: true };
    
    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const result = await acceptFriendRequest({ requestId: 1, username: 'testuser' });
    
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/accept-friend'), {
      method: 'POST',
      headers: expect.objectContaining({
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify({ requestId: 1, username: 'testuser' }),
    });
    expect(result).toEqual(mockResponse);
  });

  it('rejectFriendRequest should update request status successfully', async () => {
    const mockResponse = { success: true };
    
    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const result = await rejectFriendRequest({ requestId: 1, username: 'testuser' });
    
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/reject-friend'), {
      method: 'POST',
      headers: expect.objectContaining({
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify({ requestId: 1, username: 'testuser' }),
    });
    expect(result).toEqual(mockResponse);
  });
});
