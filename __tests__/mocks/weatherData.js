// Mock weather data for tests
export const mockWeatherData = {
  city: 'Dummy City',
  temperature: 30,
  description: 'Sunny',
  windSpeed: 3,
  humidity: 60,
  icon: 'c01d'
};

// Mock API response for weather
export const mockWeatherApiResponse = {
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

// Mock alert data for tests
export const mockAlertData = {
  id: '1',
  title: 'Test Alert',
  description: 'Test Description',
  severity: 'Warning',
  source: 'National Weather Service',
  time: '2024-02-27T12:00:00Z',
  expires: '2024-02-28T12:00:00Z',
  regions: 'Test Region',
  uri: 'https://example.com/alert'
};

// Mock user data for tests
export const mockUserData = {
  id: 'user123',
  username: 'testUser',
  email: 'test@example.com',
  displayName: 'Test User',
  location: {
    latitude: 35.123,
    longitude: -80.456,
    formatted: '35.123 -80.456'
  },
  pushToken: 'ExponentPushToken[abcdefghijklmn]',
  settings: {
    units: 'celsius',
    notifications: true,
    theme: 'dark'
  }
}; 