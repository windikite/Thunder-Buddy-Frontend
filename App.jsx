import React, { useEffect, useState } from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import LogIn from './app/components/LogIn';
import AuthRedirect from './app/components/AuthRedirect';
import { AppProvider, useAppContext } from './app/context/AppContext.jsx';
import { QueryClient, QueryClientProvider } from 'react-query';
import MainTabs from './app/components/MainTabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@shopify/restyle';
import { theme } from './app/stylesheets/theme';
import * as Font from 'expo-font';
import { Text, View, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const Stack = createNativeStackNavigator();

// Preload the font to avoid the connection refused error
const loadFonts = async () => {
  await Font.loadAsync({
    ...MaterialCommunityIcons.font
  });
  console.log('Fonts loaded successfully');
};

const linking = {
  prefixes: [
    'http://localhost:8081',
    'exp://192.168.1.59:8081',
    'myapp://',
    Linking.createURL('/'),
  ],
  config: {
    screens: {
      LogIn: 'login',
      AuthRedirect: 'auth',
      Main: {
        screens: {
          Home: 'home',
          Alerts: 'alerts',
          Social: 'social',
          Notifications: 'notifications',
        },
      },
    },
  },
};

function RootNavigator() {
  const { user } = useAppContext();
  return (
    <Stack.Navigator
      initialRouteName="LogIn"
      screenOptions={{ headerShown: false }}
    >
      {!user ? (
        <>
          <Stack.Screen name="LogIn" component={LogIn} testID="login-screen" />
          <Stack.Screen name="AuthRedirect" component={AuthRedirect} />
        </>
      ) : (
        <Stack.Screen name="Main" component={MainTabs} testID="main-screen" />
      )}
    </Stack.Navigator>
  );
}

const queryClient = new QueryClient();

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [fontError, setFontError] = useState(null);

  useEffect(() => {
    async function prepare() {
      try {
        await loadFonts();
        setFontsLoaded(true);
      } catch (err) {
        console.error('Error loading fonts:', err);
        setFontError(err.message);
      }
    }
    prepare();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading fonts...</Text>
        {fontError && <Text style={{ color: 'red' }}>Error: {fontError}</Text>}
      </View>
    );
  }

  return (
    <PaperProvider>
      <ThemeProvider theme={theme}>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <AppProvider>
              <NavigationContainer linking={linking} testID="app-root">
                <RootNavigator />
              </NavigationContainer>
            </AppProvider>
          </QueryClientProvider>
        </SafeAreaProvider>
      </ThemeProvider>
    </PaperProvider>
  );
}
