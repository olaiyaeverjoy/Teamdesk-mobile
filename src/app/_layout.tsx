import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { SessionProvider, useSession } from "../auth/SessionProvider";

function Routes() {
  const session = useSession();
  if (session === undefined) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          backgroundColor: "#F8FAF7",
        }}
      >
        <ActivityIndicator
          color="#0B1F3A"
          accessibilityLabel="Restoring session"
        />
      </View>
    );
  }
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!session}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SessionProvider>
      <Routes />
    </SessionProvider>
  );
}
