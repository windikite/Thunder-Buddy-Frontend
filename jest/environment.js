// Set up environment variables and globals for testing
process.env.NODE_ENV = 'test';

// Set up global variables needed for React Native
global.__DEV__ = true;

// Suppress React Native warnings in tests
jest.spyOn(console, 'error').mockImplementation((...args) => {
  const message = args[0];
  
  // Filter out specific harmless warnings that appear in tests
  if (typeof message === 'string') {
    if (
      message.includes('Warning:') && 
      (message.includes('React.createClass') || 
       message.includes('componentWillMount') ||
       message.includes('componentWillReceiveProps') ||
       message.includes('componentWillUpdate') ||
       message.includes('useNativeDriver') ||
       message.includes('Animated:'))
    ) {
      return;
    }
  }
  
  // Pass through other errors
  // eslint-disable-next-line no-console
  console.warn(...args);
});

// Mock fetch for all tests
global.fetch = jest.fn(() => 
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({}),
    text: () => Promise.resolve(''),
    status: 200,
  })
);

// Fix for react-native crypto and random values
global.crypto = {
  getRandomValues: arr => {
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
    return arr;
  }
}; 