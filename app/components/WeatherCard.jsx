import React, { useState, useEffect } from 'react';
import { Image, Button } from 'react-native';
import { Box, Text } from '../stylesheets/RestyleComponents';
import { useAppContext } from '../context/AppContext';
import { pushUser } from '../queries';
import config from '../config';
import { theme } from '../stylesheets/theme';

export default function WeatherCard() {
  const {
    weatherCoords,
    API_KEY,
    authToken,
    user,
    BASE_URL,
    expoPushToken,
  } = useAppContext();
    
  // Use config as fallback if context value is undefined
  const weatherbitApiKey = API_KEY || config.WEATHERBIT_API_KEY;
  
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLiveWeather = async () => {
    if (!weatherCoords) return;
    setLoading(true);
    setError(null);
    
    // Log the API key being used for debugging
    console.log('WeatherCard - Using API key for fetch:', weatherbitApiKey);
    
    try {
      const response = await fetch(
        `https://api.weatherbit.io/v2.0/current?lat=${weatherCoords.latitude}&lon=${weatherCoords.longitude}&key=${weatherbitApiKey}&include=minutely`
      );
      const data = await response.json();
      if (response.ok && data.data && data.data.length > 0) {
        setWeatherData(data.data[0]);
      } else {
        setError('Failed to fetch live weather.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('useeffect');
    if (user && authToken && weatherData) {
      const payload = {
        user_id: user.sub,
        user_username: user.nickname || user.name,
        user_name: user.name,
        user_email: user.email,
        user_phone: user.phone || '',
        user_address: user.address || '',
        user_location: weatherCoords
          ? `${weatherCoords.latitude} ${weatherCoords.longitude}`
          : '',
        expo_push_token: expoPushToken,
      };
      pushUser({ payload, BASE_URL, authToken })
        .then((data) => {
          console.log('User pushed successfully:', data);
        })
        .catch((err) => {
          console.error('Error pushing user:', err);
        });
    } else {
      console.log('fetching live weather');
      fetchLiveWeather();
    }
  }, [weatherData, weatherCoords]);

  const condition = weatherData?.weather?.description || 'No Data';
  const iconCode = weatherData?.weather?.icon || 'c02d';
  const temp = weatherData?.temp ?? 'N/A';
  const windSpeed = weatherData?.wind_spd ?? 'N/A';
  const humidity = weatherData?.rh ?? 'N/A';
  const city = weatherData?.city_name || 'Unknown';

  const weatherbitIconUrl = `https://www.weatherbit.io/static/img/icons/${iconCode}.png`;

  return (
    <Box
      padding="m"
      margin="m"
      backgroundColor="bgSecondary"
      borderRadius="s"
      borderWidth={1}
      borderColor="btnPrimary"
      alignItems="center"
      justifyContent="center"
      style={{
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 2,
        maxWidth: '90%',
        minWidth: '90%',
      }}
    >
      <Box position="relative" style={{ height: 100, width: 100 }}>
        <Image
          source={{ uri: weatherbitIconUrl }}
          style={{ height: '100%', width: '100%' }}
          resizeMode="contain"
          accessibilityLabel={condition}
        />
        <Box
          style={{
            position: 'absolute',
            bottom: -5,
            right: -5,
            borderRadius: theme.spacing.s,
            paddingHorizontal: theme.spacing.s,
            paddingVertical: theme.spacing.s,
          }}
          backgroundColor="bgPrimary"
        >
          <Text variant="body" color="txtPrimary" fontSize={12}>
            {temp}°C
          </Text>
        </Box>
      </Box>
      <Text variant="header" marginTop="s">
        {condition}
      </Text>
      <Text variant="body" marginTop="s">
        City: {city}
      </Text>
      <Text variant="body" marginTop="s">
        Wind: {windSpeed} m/s
      </Text>
      <Text variant="body" marginTop="s">
        Humidity: {humidity}%
      </Text>
      {error && (
        <Text variant="body" color="bgWarning" marginTop="s">
          {error}
        </Text>
      )}
      <Box marginTop="m">
        <Button
          title={loading ? 'Fetching...' : 'Get Live Weather'}
          onPress={fetchLiveWeather}
          disabled={loading}
          color={theme.colors.btnPrimary}
        />
      </Box>
    </Box>
  );
}
