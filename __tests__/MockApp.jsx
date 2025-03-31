import React from 'react';
import { View, Text } from 'react-native';
import { useAppContext } from '../app/context/AppContext';

// Mock App to avoid font loading issues
const MockApp = () => {
  // Simplified user state for testing
  const userState = useAppContext();
  const hasUser = !!userState?.user;
  
  // Simple rendering based on auth state
  return (
    <View testID="app-root">
      {hasUser ? (
        <View testID="main-screen">
          <Text>MainTabs Screen</Text>
        </View>
      ) : (
        <View testID="login-screen">
          <Text>LogIn Screen</Text>
        </View>
      )}
    </View>
  );
};

// Add static properties for compatibility with the original test
MockApp.linking = null;
MockApp.onRender = null;

export default MockApp; 