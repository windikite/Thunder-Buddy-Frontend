import '@testing-library/jest-native/extend-expect';
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeAccessible(): R;
      toHaveAccessibleName(_name: string): R;
      toHaveAccessibleRole(_role: string): R;
    }
  }
}

// Add custom matchers for accessibility testing
expect.extend({
  toBeAccessible(received) {
    const hasAccessibleProps = received.props.accessibilityLabel !== undefined &&
      received.props.accessibilityRole !== undefined;
    
    return {
      message: () => `expected ${received} to be accessible`,
      pass: hasAccessibleProps,
    };
  },
  toHaveAccessibleName(received, name) {
    const hasCorrectName = received.props.accessibilityLabel === name;
    
    return {
      message: () => `expected ${received} to have accessible name "${name}"`,
      pass: hasCorrectName,
    };
  },
  toHaveAccessibleRole(received, role) {
    const hasCorrectRole = received.props.accessibilityRole === role;
    
    return {
      message: () => `expected ${received} to have accessible role "${role}"`,
      pass: hasCorrectRole,
    };
  },
});

// Mock fetch
global.fetch = jest.fn();

// Setup custom matchers
expect.extend({
  toHaveAccessibilityProp(element, prop) {
    const pass = Object.prototype.hasOwnProperty.call(element.props, prop);
    if (pass) {
      return {
        message: () => `expected ${element.type} not to have accessibility prop ${prop}`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${element.type} to have accessibility prop ${prop}`,
        pass: false,
      };
    }
  },
  toHaveAccessibleName(element: any, name: string) {
    const hasCorrectName = element.props.accessibilityLabel === name;
    
    return {
      message: () => `expected ${element.type} to have accessible name "${name}"`,
      pass: hasCorrectName,
    };
  },
  toHaveAccessibleRole(element: any, role: string) {
    const hasCorrectRole = element.props.accessibilityRole === role;
    
    return {
      message: () => `expected ${element.type} to have accessible role "${role}"`,
      pass: hasCorrectRole,
    };
  },
});

// Utility function to safely get props from an object
// eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
function safelyCheckProp(obj: any, key: string): boolean {
  return obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key);
}

// Mock the expo-linking module
jest.mock('expo-linking', () => ({
  createURL: jest.fn(),
  parseInitialURLAsync: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  openURL: jest.fn(),
  canOpenURL: jest.fn(),
  getInitialURL: jest.fn(),
}));

// Mock the react-native-gesture-handler
jest.mock('react-native-gesture-handler', () => ({}));

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => ({}));

// Mock async storage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock expo modules
jest.mock('expo-modules-core', () => ({}));
jest.mock('expo-constants', () => ({
  default: { expoConfig: { extra: { enableTestMode: true } } },
}));
jest.mock('expo-font', () => ({
  isLoaded: jest.fn(() => true),
  loadAsync: jest.fn(),
}));

// Mock expo-location
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(() =>
    Promise.resolve({ status: 'granted' })
  ),
  getCurrentPositionAsync: jest.fn(() =>
    Promise.resolve({
      coords: {
        latitude: 37.7749,
        longitude: -122.4194,
      },
    })
  ),
}));

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ status: 'granted' })),
  getExpoPushTokenAsync: jest.fn(() =>
    Promise.resolve({ data: 'EXPO_PUSH_TOKEN' })
  ),
  setNotificationChannelAsync: jest.fn(),
  AndroidImportance: {
    MAX: 'max',
  },
}));

// Make sure React Native's Alert is mocked
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  
  return {
    ...RN,
    Alert: {
      ...RN.Alert,
      alert: jest.fn(),
    },
    Platform: {
      ...RN.Platform,
      OS: 'ios',
      select: (obj: {ios?: any; default?: any}) => obj.ios || obj.default,
    },
  };
});

// Fix timer warnings in React Native
jest.useFakeTimers();

// Add comprehensive React Native mocking
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  
  // Mock the problematic native modules
  RN.NativeModules.SettingsManager = {
    settings: {
      AppleLocale: 'en_US',
      AppleLanguages: ['en'],
    }
  };
  
  // Mock TurboModuleRegistry to avoid errors
  RN.TurboModuleRegistry = {
    getEnforcing: jest.fn(() => {
      return {};
    })
  };
  
  return RN;
});

// Mock Platform to avoid platform-specific code issues
jest.mock('react-native/Libraries/Utilities/Platform', () => {
  return {
    OS: 'ios',
    // @ts-ignore: This is a mock function so we're ignoring the type check
    select: function(obj) {
      return obj.ios || obj.default;
    }
  };
});

// Mock app/config.js for tests that import from there directly
jest.mock('../app/config', () => ({
  default: {
    ENV: "test",
    API_URL: "localhost",
    API_PORT: "3000",
    AUTH_DOMAIN: "auth.example.com",
    CLIENT_ID: "test-client-id-12345",
    WEATHERBIT_API_KEY: "test-weather-api-key",
    getBaseUrl: () => "http://localhost:3000",
    getFetchOptions: (method = "GET", body = null, token = null) => {
      const options: any = {
        method,
        headers: {
          "Content-Type": "application/json",
          Origin: "http://localhost:8081",
        },
      };
      if (body) options.body = JSON.stringify(body);
      if (token) options.headers["Authorization"] = `Bearer ${token}`;
      return options;
    },
  }
}));

// Mock Platform to avoid platform-specific code issues
jest.mock('react-native/Libraries/Utilities/Platform', () => {
  return {
    OS: 'ios',
    // @ts-ignore: This is a mock function so we're ignoring the type check
    select: function(obj) {
      return obj.ios || obj.default;
    }
  };
}); 
