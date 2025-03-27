import React from 'react';
import { render } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from 'react-query';
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from '@shopify/restyle';
import { theme } from '../app/stylesheets/theme';
import { useAppContext } from '../app/context/AppContext';
import Social from '../app/components/Social';

jest.mock('../app/context/AppContext', () => ({
  useAppContext: jest.fn(),
}));

jest.mock('../app/components/ContactList', () => 'MockContactList');
jest.mock('../app/components/ContactSearch', () => 'MockContactSearch');

const renderWithProviders = (ui) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ThemeProvider theme={theme}>
        <NavigationContainer>{ui}</NavigationContainer>
      </ThemeProvider>
    </QueryClientProvider>
  );

describe('Social Component', () => {
  beforeEach(() => {
    useAppContext.mockReturnValue({
      user: { name: 'Test User' },
      BASE_URL: '',
      authToken: '',
    });
  });

  afterEach(() => jest.clearAllMocks());

  it('renders Create Group button', () => {
    const { getByText } = renderWithProviders(<Social />);
    expect(getByText('Create Group')).toBeTruthy();
  });
});