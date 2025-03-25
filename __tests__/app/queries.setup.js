// Setup fetch mock
const fetchMock = require('jest-fetch-mock');
fetchMock.enableMocks();

// Mock react-native
jest.mock('react-native', () => ({}));

// Mock react-query modules
jest.mock('react-query', () => ({
  useQuery: jest.fn(() => ({
    data: null,
    isLoading: false,
    isSuccess: true,
    refetch: jest.fn(),
  })),
  useMutation: jest.fn(() => ({
    mutate: jest.fn(),
    isLoading: false,
    isSuccess: true,
    data: null,
  })),
  QueryClient: jest.fn(() => ({
    setDefaultOptions: jest.fn(),
  })),
  QueryClientProvider: ({ children }) => children,
})); 