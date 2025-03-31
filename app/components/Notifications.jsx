import React from "react";
import { SafeAreaView, FlatList, TouchableOpacity } from "react-native";
import { Box, Text } from "../stylesheets/RestyleComponents";
import {
  useFriendRequests,
  useUpdateFriendRequest,
  useGroupInvites,
  useRespondGroupInvite,
} from "../queries";
import { useAppContext } from "../context/AppContext";

export default function Notifications() {
  const { user, BASE_URL, authToken } = useAppContext();
  const username = user?.nickname || user?.name;

  const { data: friendRequests = [], isLoading: loadingFriends } =
    useFriendRequests(username, BASE_URL, authToken);

  const { data: groupInvites = [], isLoading: loadingGroups } = useGroupInvites(
    username,
    BASE_URL,
    authToken
  );

  const { acceptMutation, rejectMutation } = useUpdateFriendRequest(
    BASE_URL,
    authToken
  );

  const { accept, reject } = useRespondGroupInvite(
    BASE_URL,
    authToken,
    username
  );

  const notifications = [
    ...friendRequests.map((r) => ({ type: "friend", ...r })),
    ...groupInvites.map((i) => ({ type: "group", ...i })),
  ];

  const handleAction = (item, action) => {
    if (item.type === "friend") {
      if (action === "accept")
        acceptMutation.mutate({
          senderUsername: item.senderUsername,
          friendUsername: item.friendUsername,
        });
      else
        rejectMutation.mutate({
          senderUsername: item.senderUsername,
          friendUsername: item.friendUsername,
        });
    } else {
      if (action === "accept") accept.mutate(item.id);
      else reject.mutate(item.id);
    }
  };

  if (loadingFriends || loadingGroups) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <Box
          flex={1}
          justifyContent="center"
          alignItems="center"
          backgroundColor="bgPrimary"
        >
          <Text variant="body" color="txtSecondary">
            Loading...
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  if (!notifications.length) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <Box
          flex={1}
          justifyContent="center"
          alignItems="center"
          backgroundColor="bgPrimary"
        >
          <Text variant="body" color="txtSecondary">
            All caught up!
          </Text>
        </Box>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Box flex={1} backgroundColor="bgPrimary">
        <FlatList
          data={notifications}
          keyExtractor={(item) =>
            `${item.type}_${item.id ?? item.senderUsername}`
          }
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <Box
              backgroundColor="bgSecondary"
              padding="m"
              borderRadius="m"
              marginBottom="s"
            >
              <Text variant="body" color="txtPrimary" marginBottom="s">
                {item.type === "friend"
                  ? `${item.senderUsername} sent you a friend request`
                  : `${item.group_name} invited you to join`}
              </Text>
              <Box flexDirection="row" justifyContent="space-between">
                <TouchableOpacity onPress={() => handleAction(item, "accept")}>
                  <Box backgroundColor="bgSuccess" padding="s" borderRadius="s">
                    <Text variant="body" color="btnSecondary">
                      Accept
                    </Text>
                  </Box>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleAction(item, "reject")}>
                  <Box backgroundColor="bgDanger" padding="s" borderRadius="s">
                    <Text variant="body" color="btnSecondary">
                      Reject
                    </Text>
                  </Box>
                </TouchableOpacity>
              </Box>
            </Box>
          )}
        />
      </Box>
    </SafeAreaView>
  );
}
