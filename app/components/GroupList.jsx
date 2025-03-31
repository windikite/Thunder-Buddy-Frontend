import React from "react";
import { FlatList, TouchableOpacity } from "react-native";
import { Box, Text } from "../stylesheets/RestyleComponents";
import { useAppContext } from "../context/AppContext";
import { useUserGroups } from "../queries";
import { theme } from "../stylesheets/theme";

export default function GroupList() {
  const { user, BASE_URL, authToken } = useAppContext();
  const username = user.nickname || user.name;
  const {
    data: groups = [],
    isLoading,
    error,
  } = useUserGroups(username, BASE_URL, authToken);

  if (isLoading)
    return (
      <Text
        variant="body"
        color="txtSecondary"
        style={{ marginTop: theme.spacing.l }}
      >
        Loading groups…
      </Text>
    );
  if (error)
    return (
      <Text
        variant="body"
        color="bgDanger"
        style={{ marginTop: theme.spacing.l }}
      >
        Error loading groups
      </Text>
    );
  if (!groups.length)
    return (
      <Text
        variant="body"
        color="txtSecondary"
        style={{ marginTop: theme.spacing.l }}
      >
        No groups yet
      </Text>
    );

  return (
    <FlatList
      data={groups}
      keyExtractor={(g) => g.group_id.toString()}
      contentContainerStyle={{
        width: "100%",
        paddingVertical: theme.spacing.m,
      }}
      renderItem={({ item }) => (
        <TouchableOpacity>
          <Box
            backgroundColor="bgSecondary"
            padding="m"
            borderRadius="m"
            marginBottom="s"
          >
            <Text variant="body" color="txtPrimary">
              {item.group_name}
            </Text>
          </Box>
        </TouchableOpacity>
      )}
    />
  );
}
