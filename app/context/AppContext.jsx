import React, { createContext, useState, useContext, useEffect } from 'react';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Platform, Alert } from 'react-native';
import config from '../../config';

const AppContext = createContext();

// Remove environment variable loading as it's now handled by the config module
// let API_URL = 'localhost';
// let API_PORT = '5000';
// try {
//   // If @env exists, use its variables, otherwise use the fallbacks
//   const envVariables = require('@env');
//   if (envVariables) {
//     API_URL = envVariables.API_URL || API_URL;
//     API_PORT = envVariables.API_PORT || API_PORT;
//   }
// } catch (error) {
//   console.log('Error loading environment variables, using fallback values for tests');
// }

// Log current config values
console.log('AppContext.jsx - Current config:', {
  ENV: config.ENV,
  API_URL: config.API_URL,
  getBaseUrl: config.getBaseUrl()
});

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [weatherCoords, setWeatherCoords] = useState(null);
  const [alert, setAlert] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [expoPushToken, setExpoPushToken] = useState(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [loading, setLoading] = useState(true);

  // Get the BASE_URL fresh from config
  const BASE_URL = config.getBaseUrl();
  
  // Get the API_KEY from config - no hardcoded fallback needed anymore
  const API_KEY = config.WEATHERBIT_API_KEY;
  
  // Log it to verify it's using the right value
  console.log('AppProvider - Using BASE_URL:', BASE_URL);
  console.log('AppProvider - Using API_KEY:', API_KEY);

  const getLocationAndWeather = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setLoading(false);
      return;
    }
    const currentLocation = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = currentLocation.coords;
    setWeatherCoords({ latitude, longitude });
    setLoading(false);
  };

  const registerForPushNotificationsAsync = async () => {
    try {
      let token;
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Failed to get push token for push notifications!'
        );
        return;
      }
      const tokenData = await Notifications.getExpoPushTokenAsync();
      token = tokenData.data;
      setExpoPushToken(token);
      console.log('Expo Push Token:', token);
    } catch (error) {
      console.error('Error while registering for push notifications:', error);
    }
  };

  useEffect(() => {
    getLocationAndWeather();
    if (Platform.OS !== 'web') {
      registerForPushNotificationsAsync();
    }
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        weatherCoords,
        alert,
        setAlert,
        authToken,
        setAuthToken,
        expoPushToken,
        initialLoadComplete,
        setInitialLoadComplete,
        BASE_URL,
        loading,
        API_KEY,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
