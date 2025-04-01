import { mockWeatherData, mockAlertData, mockUserData } from './weatherData';

// Mock query functions
export const fetchWeather = jest.fn().mockImplementation(async ({ queryKey }) => {
  const [_key, { latitude, longitude }] = queryKey;
  return {
    data: [{
      temp: mockWeatherData.temperature,
      weather: {
        description: mockWeatherData.description,
        icon: mockWeatherData.icon
      },
      city_name: mockWeatherData.city,
      wind_spd: mockWeatherData.windSpeed,
      rh: mockWeatherData.humidity
    }]
  };
});

export const fetchAlerts = jest.fn().mockImplementation(async ({ queryKey }) => {
  return { data: [mockAlertData] };
});

export const fetchUser = jest.fn().mockImplementation(async ({ queryKey }) => {
  return { data: mockUserData };
});

export const pushUser = jest.fn().mockImplementation(async (params) => {
  return { success: true };
});

export const fetchFriends = jest.fn().mockImplementation(async ({ queryKey }) => {
  return { 
    data: [
      { username: 'friend1', displayName: 'Friend One' },
      { username: 'friend2', displayName: 'Friend Two' }
    ] 
  };
});

export const fetchFriendRequests = jest.fn().mockImplementation(async ({ queryKey }) => {
  return {
    data: [
      { senderUsername: 'user1', friendUsername: 'testUser' }
    ]
  };
});

export const fetchGroupInvites = jest.fn().mockImplementation(async ({ queryKey }) => {
  return {
    data: [
      { id: 1, group_name: 'Group1' }
    ]
  };
});

export const acceptFriendRequest = jest.fn().mockImplementation(async (data) => {
  return { success: true };
});

export const rejectFriendRequest = jest.fn().mockImplementation(async (data) => {
  return { success: true };
});

export const acceptGroupInvite = jest.fn().mockImplementation(async (groupId) => {
  return { success: true };
});

export const rejectGroupInvite = jest.fn().mockImplementation(async (groupId) => {
  return { success: true };
});

// Mock React Query hooks
export const useWeather = jest.fn().mockImplementation(() => ({
  data: mockWeatherData,
  isLoading: false,
  error: null,
  refetch: jest.fn()
}));

export const useAlerts = jest.fn().mockImplementation(() => ({
  data: [mockAlertData],
  isLoading: false,
  error: null
}));

export const useUser = jest.fn().mockImplementation(() => ({
  data: mockUserData,
  isLoading: false,
  error: null
}));

export const useFriendRequests = jest.fn().mockImplementation(() => ({
  data: [{ senderUsername: 'user1', friendUsername: 'testUser' }],
  isLoading: false,
  error: null
}));

export const useGroupInvites = jest.fn().mockImplementation(() => ({
  data: [{ id: 1, group_name: 'Group1' }],
  isLoading: false,
  error: null
}));

export const useAcceptFriendRequest = jest.fn().mockImplementation(() => ({
  mutate: jest.fn()
}));

export const useRejectFriendRequest = jest.fn().mockImplementation(() => ({
  mutate: jest.fn()
}));

export const useAcceptGroupInvite = jest.fn().mockImplementation(() => ({
  mutate: jest.fn()
}));

export const useRejectGroupInvite = jest.fn().mockImplementation(() => ({
  mutate: jest.fn()
})); 