import React, { useEffect } from 'react';
import { SafeAreaView } from 'react-native';
import { Box, Text } from '../stylesheets/RestyleComponents'; 
import { useAppContext } from '../context/AppContext.jsx';
import { useNavigation } from '@react-navigation/native';
import WeatherCard from './WeatherCard.jsx';
import AlertCard from './AlertCard.jsx';
import LogOut from './LogOut.jsx';
import { theme } from '../stylesheets/theme';

export default function Home() {
  const { user } = useAppContext();
  const navigation = useNavigation();

  useEffect(() => {
    console.log('user', user);
    if (!user) {
      navigation.navigate('LogIn');
      console.log('redirecting to login...');
    }
  }, [user, navigation]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bgPrimary }}>
      <Box flex={1} backgroundColor="bgPrimary">
        <Text style={theme.textVariants.header}>Welcome!</Text>
        <AlertCard />
        <WeatherCard />
        <LogOut />
      </Box>
    </SafeAreaView>
  );
}
