import React, { useState } from "react";
import { SafeAreaView, View, Text, TextInput } from "react-native";
import { useAppContext } from "../context/AppContext";
import { theme } from "../stylesheets/theme";

export default function ContactSearch() {
  const { user, BASE_URL } = useAppContext();
  const [friendCode, setFriendCode] = useState("");
  const [status, setStatus] = useState("idle"); // idle, pending, success, error
  const [serverMessage, setServerMessage] = useState(null);

  const handleSendRequest = async () => {
    if (!friendCode.trim()) return;
    if (!user) {
      setServerMessage("No logged-in user found.");
      return;
    }

    setStatus("pending");
    setServerMessage(null);

    try {
      const currentUsername = user.nickname || user.name;
      const url = `${BASE_URL}/api/friendship/request/${currentUsername}+${friendCode}`;

      const response = await fetch(url, { method: "POST" });
      const data = await response.json();

      if (response.ok) {
        setStatus("success");
        setServerMessage(data.message || "Friend request sent!");
      } else {
        setStatus("error");
        setServerMessage(data.message || "Failed to send friend request");
      }
    } catch (err) {
      setStatus("error");
      setServerMessage(err.message || "Something went wrong");
    }
  };

  return (
    <SafeAreaView style={{ padding: theme.spacing.m }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          width: 200,
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        <TextInput
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: theme.colors.txtPrimary, // use the value from theme
            borderRadius: theme.spacing.s,
            padding: theme.spacing.s,
            width: 50,
            marginLeft: "auto",
            marginRight: "auto",
            textAlign: "center",
            color: theme.colors.txtPrimary, // use the value from theme
          }}
          placeholder="Username"
          value={friendCode}
          onChangeText={setFriendCode}
          onSubmitEditing={handleSendRequest}
          returnKeyType="send"
        />
        {status === "success" && (
          <Text
            style={{
              marginLeft: theme.spacing.s,
              color: "green",
              fontSize: 24,
              fontWeight: "bold",
            }}
          >
            ✓
          </Text>
        )}
      </View>
      {serverMessage && (
        <Text
          style={{
            marginTop: theme.spacing.s,
            fontSize: 16,
            textAlign: "center",
            color: status === "error" ? "red" : "black",
          }}
        >
          {serverMessage}
        </Text>
      )}
    </SafeAreaView>
  );
}
