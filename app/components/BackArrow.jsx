import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../stylesheets/theme';

export default function BackArrow({ style, size = 32, color = theme.colors.txtSecondary }) {
  const navigation = useNavigation();

  return (
    <TouchableOpacity
      testID="back-arrow-touchable"
      onPress={() => navigation.goBack()}
      style={[
        {
          position: 'absolute',
          top: 16,
          left: 16,
          zIndex: 10,
        },
        style,
      ]}
    >
      <Ionicons name="arrow-back" size={size} color={color} />
    </TouchableOpacity>
  );
}
