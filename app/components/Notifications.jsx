import React from 'react';
import { SafeAreaView, View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useFriendRequests, useUpdateFriendRequest, useGroupInvites, useUpdateGroupInvite } from '../queries';
import { useAppContext } from '../context/AppContext';

export default function Notifications() {
  const { user, BASE_URL, authToken } = useAppContext();
  const username = user?.nickname || user?.name;
  
  const { data: friendRequests = [], isLoading: loadingFriends } = useFriendRequests(username, BASE_URL, authToken);
  const { data: groupInvites = [], isLoading: loadingGroups } = useGroupInvites(username, BASE_URL, authToken);
  
  const { acceptMutation, rejectMutation } = useUpdateFriendRequest(BASE_URL, authToken);
  const { accept: acceptGroup, reject: rejectGroup } = useUpdateGroupInvite(BASE_URL, authToken);

  const allNotifications = [
    ...friendRequests.map(req => ({ type: 'friend', ...req })),
    ...groupInvites.map(inv => ({ type: 'group', ...inv })),
  ];

  const handleAction = (item, action) => {
    if (item.type === 'friend') {
      action === 'accept' &&
        acceptMutation.mutate({ senderUsername: item.senderUsername, friendUsername: item.friendUsername });
      action === 'reject' &&
        rejectMutation.mutate({ senderUsername: item.senderUsername, friendUsername: item.friendUsername });
    } else {
      action === 'accept' && acceptGroup.mutate({ inviteId: item.group_id });
      action === 'reject' && rejectGroup.mutate({ inviteId: item.group_id });
    }
  };

  if (loadingFriends || loadingGroups) return <Text style={styles.loading}>Loading...</Text>;
  if (!allNotifications.length) return <Text style={styles.empty}>All caught up!</Text>;

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={allNotifications}
        keyExtractor={item => `${item.type}_${item.group_id ?? item.senderUsername}`}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.message}>
              {item.type === 'friend'
                ? `${item.senderUsername} sent you a friend request`
                : `${item.group_name} invited you to join`}
            </Text>
            <View style={styles.buttonsContainer}>
              <TouchableOpacity onPress={() => handleAction(item, 'accept')} style={[styles.button, styles.acceptButton]}>
                <Text style={styles.buttonText}>Accept</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleAction(item, 'reject')} style={[styles.button, styles.rejectButton]}>
                <Text style={styles.buttonText}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F9F9F9',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  card: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  message: {
    fontSize: 16,
    marginBottom: 8,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  acceptButton: {
    backgroundColor: 'green',
  },
  rejectButton: {
    backgroundColor: 'red',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  loading: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  error: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  empty: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#555',
  },
  listContainer: {
    paddingBottom: 16,
  },
});
