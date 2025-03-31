import React from "react";
import { Image, ScrollView } from "react-native";
import { Box, Text } from "../stylesheets/RestyleComponents";
import { useFriends } from "../queries";
import { useAppContext } from "../context/AppContext";
import { theme } from "../stylesheets/theme";

export default function ContactList() {
  const { user, BASE_URL } = useAppContext();
  const currentUsername = user ? user.nickname || user.name : null;
  const { data: friends, isLoading, error } = useFriends(currentUsername, BASE_URL);

  if (isLoading) return <Text>Loading contacts...</Text>;
  if (error) return <Text>Error loading contacts: {error.message}</Text>;

  const ContactCard = ({ contact }) => {
    const { name, picture } = contact;
    return (
      <Box
        backgroundColor="bgSecondary"
        borderColor="bgSecondary"
        borderWidth={1}
        borderRadius="l" // More rounded borders
        marginVertical="s"
        alignSelf="center"
        padding="s"
        flexDirection="row"
        alignItems="center"
        style={{ width: "80%" }} // Card takes 80% of container width
      >
        {picture ? (
          <Image
            source={{ uri: picture }}
            resizeMode="cover"
            style={{
              borderRadius: 24,
              height: 48,
              width: 48,
            }}
          />
        ) : (
          <Image
            source={{ uri: "https://cdn-icons-png.freepik.com/512/5997/5997002.png" }} // Generic profile icon URL
            resizeMode="cover"
            style={{
              borderRadius: 24,
              height: 48,
              width: 48,
            }}
            accessibilityRole="image"
            accessibilityLabel="Generic profile icon"
          />
        )}
        <Box flex={1} marginLeft="s">
          <Text fontSize={16} color="txtSecondary" style={{ flexShrink: 1, textAlign: "center" }}>
            {name}
          </Text>
        </Box>
      </Box>
    );
  };

  return (
    <Box flex={1} padding="m" width="100%">
      <Text fontSize={20} fontWeight="bold" textAlign="center">
        Contacts
      </Text>
      <ScrollView
        contentContainerStyle={{ alignItems: "center" }} // Center the contact cards
        style={{ marginTop: theme.spacing.m, width: "100%" }}
      >
        {friends.map((contact) => (
          <ContactCard key={contact.user_id} contact={contact} />
        ))}
      </ScrollView>
    </Box>
  );
}
