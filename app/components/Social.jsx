import React from 'react';
import { SafeAreaView, ScrollView } from 'react-native';
import { Button } from 'react-native-paper';
import ContactSearch from './ContactSearch';
import ContactList from './ContactList';
import GroupList from './GroupList';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../stylesheets/theme';

export default function Social() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bgPrimary }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', padding: theme.spacing.m }}>
        <ContactSearch />
        <ContactList />
        <Button
          mode="contained"
          onPress={() => navigation.navigate('GroupManager')}
          style={{ marginTop: theme.spacing.m, backgroundColor: theme.colors.btnPrimary }}
          labelStyle={{ color: theme.colors.btnSecondary }}
        // eslint-disable-next-line react-native/no-raw-text
        >
          Create Group
        </Button>
        <GroupList />
      </ScrollView>
    </SafeAreaView>
  );
}
