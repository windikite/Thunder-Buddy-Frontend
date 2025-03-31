import React, { useState } from "react";
import {
  SafeAreaView,
  TextInput,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { Box, Text } from "../stylesheets/RestyleComponents";
import BackArrow from "../components/BackArrow";
import { useAppContext } from "../context/AppContext";
import { useFriends, useCreateGroup, useCreateGroupInvite } from "../queries";
import { theme } from "../stylesheets/theme";

export default function GroupManager() {
  const { BASE_URL, authToken, user } = useAppContext();
  const username = user.nickname || user.name;

  const [groupName, setGroupName] = useState("");
  const [groupId, setGroupId] = useState(null);

  const { data: friends = [], isLoading } = useFriends(username, BASE_URL);
  const createGroup = useCreateGroup(BASE_URL, authToken, username);
  const createInvite = useCreateGroupInvite(BASE_URL, authToken, username);

  if (!groupId) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: theme.colors.bgPrimary }}
      >
        <BackArrow />
        <Box flex={1} justifyContent="center" alignItems="center" padding="m">
          <Text variant="header">Create Group</Text>
          <TextInput
            placeholder="Name"
            value={groupName}
            onChangeText={setGroupName}
            style={{
              width: "80%",
              backgroundColor: theme.colors.bgSecondary,
              padding: theme.spacing.m,
              borderRadius: 8,
              color: theme.colors.txtPrimary,
              marginTop: theme.spacing.m,
            }}
          />
          <TouchableOpacity
            onPress={() =>
              createGroup.mutate(groupName, {
                onSuccess: (data) => setGroupId(data.group_id),
              })
            }
            disabled={!groupName.trim()}
            style={{
              backgroundColor: theme.colors.btnPrimary,
              padding: theme.spacing.m,
              borderRadius: 8,
              marginTop: theme.spacing.m,
            }}
          >
            <Text variant="body" color="btnSecondary">
              Create Group
            </Text>
          </TouchableOpacity>
        </Box>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bgPrimary }}>
      <BackArrow />
      <Box flex={1} padding="m">
        <Text variant="header">Invite Friends</Text>
        {isLoading ? (
          <Text variant="body" color="txtSecondary">
            Loading…
          </Text>
        ) : friends.length === 0 ? (
          <Text variant="body" color="txtSecondary">
            Add some friends first!
          </Text>
        ) : (
          <FlatList
            data={friends}
            keyExtractor={(f) => f}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() =>
                  createInvite.mutate({
                    group_id: groupId,
                    sender: username,
                    invitee: item.username ?? item,
                  })
                }
              >
                <Box
                  backgroundColor="bgSecondary"
                  padding="m"
                  borderRadius="m"
                  marginBottom="s"
                >
                  <Text variant="body" color="txtPrimary">
                    {item.username || item}
                  </Text>
                </Box>
              </TouchableOpacity>
            )}
          />
        )}
      </Box>
    </SafeAreaView>
  );
}
