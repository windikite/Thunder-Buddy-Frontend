import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Social from '../components/Social';
import GroupManager from '../components/GroupManager';

const Stack = createNativeStackNavigator();

export default function SocialStack() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="SocialMain" component={Social} options={{ headerShown: false }} />
      <Stack.Screen name="GroupManager" component={GroupManager} />
    </Stack.Navigator>
  );
}
