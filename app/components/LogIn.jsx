import React from 'react';
import { SafeAreaView, Platform } from 'react-native';
import { Button } from 'react-native-paper';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useNavigation } from '@react-navigation/native';
import { Box, Text } from '../stylesheets/RestyleComponents'; 
import { theme } from '../stylesheets/theme';
import { AUTH_DOMAIN, CLIENT_ID } from '../../auth0-config';

WebBrowser.maybeCompleteAuthSession();

// Fallback values in case environment variables are not set
const authDomain = AUTH_DOMAIN || 'dev-qzpcmpfoi3fsel2m.us.auth0.com';
const clientId = CLIENT_ID || 'XlAEXGKnk0B4mlVl8EPHCl16HlXhfASQ';

export default function LogIn() {
  const navigation = useNavigation();

  const getRedirectUri = () => {
    return AuthSession.makeRedirectUri({
      scheme: 'myapp',
      path: 'auth',
      useProxy: Platform.OS !== 'web',
    });
  };

  const redirectUri = getRedirectUri();
  console.log("Configured redirect URI:", redirectUri);

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: clientId,
      scopes: ['openid', 'profile', 'email'],
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
      extraParams: {
        audience: `https://${authDomain}/api/v2/`
      },
    },
    {
      authorizationEndpoint: `https://${authDomain}/authorize`,
      tokenEndpoint: `https://${authDomain}/oauth/token`,
    }
  );

  React.useEffect(() => {
    const handleAuthResponse = async () => {
      if (response?.type === 'success' && response.params.code) {
        console.log("Mobile login success, code:", response.params.code);
        navigation.navigate('AuthRedirect', {
          code: response.params.code,
          codeVerifier: request.codeVerifier,
        });
      } else if (response?.type === 'error') {
        console.error("Mobile auth error:", response.error);
      } else if (response?.type) {
        console.log("Auth response:", response);
      }
    };

    handleAuthResponse();
  }, [response, navigation, request]);

  const handleLogin = async () => {
    console.log("Initiating auth session...");
    if (Platform.OS === 'web') {
      const params = new URLSearchParams({
        client_id: clientId,
        scope: 'openid profile email',
        response_type: 'code',
        redirect_uri: redirectUri,
        audience: `https://${authDomain}/api/v2/`
      });
      const authUrl = `https://${authDomain}/authorize?${params.toString()}`;
      console.log("Web auth URL:", authUrl);
      window.location.href = authUrl;
    } else {
      console.log("Starting mobile auth flow with useAuthRequest");
      await promptAsync();
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bgPrimary }}>
      <Box flex={1} alignItems="center" justifyContent="center" p="m">
        <Button
          mode="contained"
          onPress={handleLogin}
          disabled={!request}
          style={{
            backgroundColor: theme.colors.btnPrimary,
            minHeight: 50,
            paddingHorizontal: 20,
            paddingVertical: 10,
            marginTop: 20,
          }}
          labelStyle={{
            color: theme.colors.txtPrimary,
            fontSize: 16,
          }}
        >
          <Text variant="body">Login</Text>
        </Button>
      </Box>
    </SafeAreaView>
  );
}