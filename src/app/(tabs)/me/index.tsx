import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSession } from "../../../auth/SessionProvider";
import { logout } from "../../../auth/authService";
import { ui } from "../../../dashboard/WorkspacePage";
import { useDockMetrics } from "../../../navigation/GlassDock";

const pages = [
  { href: "/me/account", title: "Account details", icon: "person-outline" },
  { href: "/me/members", title: "Team members", icon: "people-outline" },
] as const;

export default function Me() {
  const session = useSession();
  const { clearance } = useDockMetrics();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const meta = session?.user.user_metadata;
  const name =
    [meta?.first_name ?? meta?.firstName, meta?.last_name ?? meta?.lastName]
      .filter(Boolean)
      .join(" ") ||
    meta?.full_name ||
    session?.user.email ||
    "TeamDesk member";

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      await logout();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not log out. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={ui.page}>
      <ScrollView
        contentContainerStyle={[ui.content, { paddingBottom: clearance }]}
      >
        <Text accessibilityRole="header" style={ui.heading}>
          Me
        </Text>
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={25} color="#BFEBD3" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{name}</Text>
            {session?.user.email && name !== session.user.email && (
              <Text style={styles.email}>{session.user.email}</Text>
            )}
          </View>
        </View>
        {pages.map((page) => (
          <Link key={page.href} href={page.href} asChild>
            <Pressable accessibilityRole="link" style={ui.row}>
              <Ionicons name={page.icon} color="#24795B" size={21} />
              <Text style={[ui.text, { flex: 1 }]}>{page.title}</Text>
              <Ionicons name="chevron-forward" size={17} color="#52635E" />
            </Pressable>
          </Link>
        ))}
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={signOut}
          style={ui.row}
        >
          <Ionicons name="log-out-outline" size={21} color="#943D42" />
          <Text style={[ui.text, { color: "#943D42" }]}>
            {busy ? "Logging out…" : "Log out"}
          </Text>
        </Pressable>
        {!!error && (
          <Text
            accessibilityRole="alert"
            style={{ color: "#852E30", marginTop: 12 }}
          >
            {error}
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 20,
    marginVertical: 18,
    borderRadius: 22,
    backgroundColor: "#102D37",
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#245447",
    alignItems: "center",
    justifyContent: "center",
  },
  name: { color: "white", fontSize: 19, fontWeight: "700" },
  email: { color: "#D7ECE3", fontSize: 14, marginTop: 4 },
});
