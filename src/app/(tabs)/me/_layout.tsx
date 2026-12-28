import { Stack } from "expo-router";

export const unstable_settings = { initialRouteName: "index" };

export default function MeLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: "#16372F",
        headerStyle: { backgroundColor: "#F8FAF7" },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: "#F8FAF7" },
      }}
    >
      <Stack.Screen
        name="index"
        options={{ headerShown: false, title: "Me" }}
      />
      <Stack.Screen name="members" options={{ title: "Team members" }} />
      <Stack.Screen name="account" options={{ title: "Account details" }} />
    </Stack>
  );
}
