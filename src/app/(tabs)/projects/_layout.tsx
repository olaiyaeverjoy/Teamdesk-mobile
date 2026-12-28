import { Stack } from "expo-router";

export const unstable_settings = { initialRouteName: "index" };

export default function ProjectsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#F8FAF7" },
        headerTintColor: "#174F40",
        headerShadowVisible: false,
        contentStyle: { backgroundColor: "#F8FAF7" },
      }}
    >
      <Stack.Screen
        name="index"
        options={{ headerShown: false, title: "Projects" }}
      />
      <Stack.Screen
        name="[projectId]"
        options={{ title: "Project board", headerBackTitle: "Projects" }}
      />
    </Stack>
  );
}
