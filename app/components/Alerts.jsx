import React, { useState, useEffect } from "react";
import {
  Image,
  Linking,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Modal,
} from "react-native";
import { Box, Text } from "../stylesheets/RestyleComponents";
import { useAppContext } from "../context/AppContext.jsx";
import { theme } from "../stylesheets/theme";

const WEATHERBIT_API_KEY = process.env.WEATHERBIT_API_KEY;

export default function Alerts() {
  const [visible, setVisible] = useState(false);
  const { weather, alert, setAlert } = useAppContext();

  const dummyAlert = {
    alerts: [
      {
        description:
          "* WHAT...Flooding caused by excessive rainfall is expected.\n\n* WHERE...A portion of east central Florida, including the following counties: Lake, Orange and Seminole.\n\n* WHEN...Until 615 PM EDT.\n\n* IMPACTS...Minor flooding in low-lying and poor drainage areas.\n\n* ADDITIONAL DETAILS...\n- At 419 PM EDT, Doppler radar indicated heavy rain due to thunderstorms. Minor flooding is ongoing or expected to begin shortly in the advisory area. Between 1.5 and 3 inches of rain have fallen.\n- Additional rainfall amounts of 1 to 2 inches are expected over the area. This additional rain will result in minor flooding.\n- Some locations that will experience flooding include Orlando, Sanford, Apopka, Altamonte Springs, Winter Springs, Casselberry, Maitland, Lake Mary, Longwood, Lockhart, Mount Plymouth, Cassia, Zellwood, Pine Hills, Wekiwa Springs State Park, Wekiva Springs, Forest City, Fern Park, Sorrento and Fairview Shores.\n- http://www.weather.gov/safety/flood",
        effective_local: "2024-08-22T16:19:00",
        effective_utc: "2024-08-22T20:19:00",
        ends_local: "2024-08-22T18:15:00",
        ends_utc: "2024-08-22T22:15:00",
        expires_local: "2024-08-22T18:15:00",
        expires_utc: "2024-08-22T22:15:00",
        onset_local: "2024-08-22T16:19:00",
        onset_utc: "2024-08-22T20:19:00",
        regions: ["Lake, FL", " Orange, FL", " Seminole, FL"],
        severity: "Advisory",
        title:
          "Flood Advisory issued August 22 at 4:19PM EDT until August 22 at 6:15PM EDT by NWS Melbourne FL",
        uri: "https://api.weather.gov/alerts/urn:oid:2.49.0.1.840.0.9079ecdac4135d19817f4fd0647a7493256e5c34.001.1",
        affectedContacts: [
          {
            name: "Aasim",
            picture: "https://cdn-icons-png.freepik.com/512/5997/5997002.png",
          },
          { name: "Bobby", picture: null },
          {
            name: "Reid",
            picture: "https://cdn-icons-png.freepik.com/512/5997/5997002.png",
          },
        ],
      },
    ],
    city_name: "Orlando",
    country_code: "US",
    lat: 28.5384,
    lon: -81.3789,
    state_code: "FL",
    timezone: "America/New_York",
  };

  useEffect(() => {
    const fetchAlerts = async () => {
      console.log("fetching alerts");
      if (!weather || !weather.lat || !weather.lon) {
        console.log("Weather context not available or missing lat/lon");
        return;
      }
      const url = `https://api.weatherbit.io/v2.0/alerts?lat=${weather.lat}&lon=${weather.lon}&key=${WEATHERBIT_API_KEY}`;
      try {
        const response = await fetch(url);
        const data = await response.json();
        if (response.ok) {
          setAlert(
            data.alerts && data.alerts.length > 0 ? data.alerts[0] : null
          );
        } else {
          console.log("Failed to fetch alerts:", data);
        }
      } catch (err) {
        console.log("Error fetching alerts:", err);
      }
    };
    fetchAlerts();
  }, [weather]);

  const openLink = (uri) => {
    if (uri) {
      Linking.openURL(uri);
    }
  };

  const loadDummyAlert = () => {
    setAlert(dummyAlert.alerts[0]);
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.colors.bgPrimary,
        padding: theme.spacing.m,
      }}
    >
      {/* Dummy Alert Button */}
      <TouchableOpacity
        onPress={loadDummyAlert}
        style={{
          backgroundColor: theme.colors.btnPrimary,
          borderRadius: theme.spacing.s,
          marginBottom: theme.spacing.m,
          padding: theme.spacing.m,
          alignItems: "center",
        }}
        accessibilityRole="button"
        accessibilityLabel="Use dummy weather alert for testing"
      >
        <Text
          style={{
            color: theme.colors.btnSecondary,
            fontSize: 16,
            textAlign: "center",
          }}
        >
          Use Dummy Alert
        </Text>
      </TouchableOpacity>

      {/* Alert Card */}
      <Box flex={1}>
        {alert ? (
          <TouchableOpacity
            onPress={() => setVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={`View alert details for ${alert.title}`}
          >
            <Box
              style={{
                backgroundColor: theme.colors.bgSecondary,
                borderColor: theme.colors.btnPrimary,
                borderWidth: 1,
                borderRadius: theme.spacing.s,
                margin: theme.spacing.m,
                padding: theme.spacing.m,
                position: "relative",
              }}
            >
              {/* Card Header */}
              <Box flexDirection="row" alignItems="center">
                <Box
                  style={{
                    backgroundColor: theme.colors.btnPrimary,
                    borderRadius: theme.spacing.s,
                    width: 40,
                    height: 40,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: theme.spacing.m,
                  }}
                >
                  <Text
                    style={{
                      color: theme.colors.btnSecondary,
                      fontSize: 24,
                      fontWeight: "bold",
                    }}
                  >
                    !
                  </Text>
                </Box>
                <Box flex={1}>
                  <Text
                    style={{
                      color: theme.colors.txtPrimary,
                      fontSize: 16,
                      fontWeight: "bold",
                    }}
                  >
                    {alert.title}
                  </Text>
                  <Text
                    style={{
                      color: theme.colors.txtSecondary,
                      fontSize: 14,
                    }}
                  >
                    Severity: {alert.severity}
                  </Text>
                </Box>
              </Box>
              {/* Affected Contacts */}
              {alert.affectedContacts && (
                <Box
                  style={{
                    flexDirection: "row",
                    position: "absolute",
                    right: theme.spacing.m,
                    bottom: theme.spacing.m,
                  }}
                >
                  {alert.affectedContacts.map((contact, index) =>
                    contact.picture ? (
                      <Image
                        key={index}
                        source={{ uri: contact.picture }}
                        style={{
                          borderRadius: theme.spacing.s,
                          height: 48,
                          width: 48,
                          marginLeft: theme.spacing.s,
                        }}
                        accessibilityRole="image"
                        accessibilityLabel={`Profile picture of affected contact ${contact.name}`}
                      />
                    ) : (
                      <Image
                        key={index}
                        source={{ uri: "https://cdn-icons-png.freepik.com/512/5997/5997002.png" }} // Generic profile icon URL
                        style={{
                          borderRadius: theme.spacing.s,
                          height: 48,
                          width: 48,
                          marginLeft: theme.spacing.s,
                        }}
                        accessibilityRole="image"
                        accessibilityLabel={`Generic profile picture for ${contact.name}`}
                      />
                    )
                  )}
                </Box>
              )}
            </Box>
          </TouchableOpacity>
        ) : (
          <Box
            style={{
              backgroundColor: theme.colors.bgSecondary,
              borderColor: theme.colors.btnPrimary,
              borderWidth: 1,
              borderRadius: theme.spacing.s,
              margin: theme.spacing.m,
              padding: theme.spacing.m,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: theme.colors.bgSuccess,
                fontSize: 18,
                textAlign: "center",
              }}
            >
              No active alerts.
            </Text>
          </Box>
        )}
      </Box>

      {/* Modal */}
      <Modal
        visible={visible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <Box
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Box
            style={{
              backgroundColor: theme.colors.bgPrimary,
              borderRadius: theme.spacing.s,
              margin: theme.spacing.m,
              padding: theme.spacing.m,
              width: "90%",
              maxHeight: "80%",
            }}
          >
            <Text
              style={{
                color: theme.colors.txtPrimary,
                fontSize: 20,
                fontWeight: "bold",
                marginBottom: theme.spacing.s,
              }}
            >
              {alert?.title}
            </Text>
            <Box
              style={{
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.txtSecondary,
                marginBottom: theme.spacing.s,
              }}
            />
            <Text
              style={{
                fontSize: 16,
                marginBottom: theme.spacing.s,
                color: theme.colors.txtPrimary,
              }}
            >
              <Text
                style={{
                  fontWeight: "bold",
                  color: theme.colors.txtSecondary,
                }}
              >
                Severity:
              </Text>{" "}
              {alert?.severity}
            </Text>
            <Text
              style={{
                fontSize: 16,
                marginBottom: theme.spacing.s,
                color: theme.colors.txtPrimary,
              }}
            >
              <Text
                style={{
                  fontWeight: "bold",
                  color: theme.colors.txtSecondary,
                }}
              >
                Effective:
              </Text>{" "}
              {alert ? new Date(alert.effective_local).toLocaleString() : ""}
            </Text>
            <Text
              style={{
                fontSize: 16,
                marginBottom: theme.spacing.s,
                color: theme.colors.txtPrimary,
              }}
            >
              <Text
                style={{
                  fontWeight: "bold",
                  color: theme.colors.txtSecondary,
                }}
              >
                Expires:
              </Text>{" "}
              {alert ? new Date(alert.expires_local).toLocaleString() : ""}
            </Text>
            <Text
              style={{
                fontSize: 16,
                marginBottom: theme.spacing.s,
                color: theme.colors.txtPrimary,
              }}
            >
              <Text
                style={{
                  fontWeight: "bold",
                  color: theme.colors.txtSecondary,
                }}
              >
                Affected Regions:
              </Text>{" "}
              {alert ? alert.regions.join(", ") : ""}
            </Text>
            <ScrollView style={{ marginVertical: theme.spacing.s }}>
              <Text
                style={{
                  color: theme.colors.txtPrimary,
                  fontSize: 16,
                  marginBottom: theme.spacing.s,
                }}
              >
                {alert?.description}
              </Text>
            </ScrollView>
            <Box
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: theme.spacing.m,
              }}
            >
              <TouchableOpacity
                onPress={() => setVisible(false)}
                style={{
                  backgroundColor: theme.colors.btnPrimary,
                  borderRadius: theme.spacing.s,
                  paddingVertical: theme.spacing.s,
                  paddingHorizontal: theme.spacing.m,
                }}
                accessibilityRole="button"
                accessibilityLabel="Close alert details"
              >
                <Text
                  style={{
                    color: theme.colors.btnSecondary,
                    fontSize: 16,
                  }}
                >
                  Close
                </Text>
              </TouchableOpacity>
              {alert?.uri && (
                <TouchableOpacity
                  onPress={() => openLink(alert.uri)}
                  style={{
                    backgroundColor: theme.colors.btnPrimary,
                    borderRadius: theme.spacing.s,
                    paddingVertical: theme.spacing.s,
                    paddingHorizontal: theme.spacing.m,
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="View official alert details on external website"
                >
                  <Text
                    style={{
                      color: theme.colors.btnSecondary,
                      fontSize: 16,
                    }}
                  >
                    View Official Alert
                  </Text>
                </TouchableOpacity>
              )}
            </Box>
          </Box>
        </Box>
      </Modal>
    </SafeAreaView>
  );
}
