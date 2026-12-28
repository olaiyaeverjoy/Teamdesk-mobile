import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { logout } from "../auth/authService";
import { useSession } from "../auth/SessionProvider";
import { useDashboard } from "../dashboard/useDashboard";
import { WorkspaceList } from "../dashboard/WorkspaceList";

export default function Dashboard() {
  const session = useSession();
  if (!session) return null;
  return (
    <DashboardScreen
      key={session.user.id}
      userId={session.user.id}
      email={session.user.email}
    />
  );
}

function DashboardScreen({
  userId,
  email,
}: {
  userId: string;
  email?: string;
}) {
  const { teams, loading, error, refresh } = useDashboard(userId);
  const [teamKey, setTeamKey] = useState<string | null>(null);
  const team = teams?.find((item) => item.key === teamKey) ?? teams?.[0];
  const [signingOut, setSigningOut] = useState(false);
  const [authError, setAuthError] = useState("");

  async function signOut() {
    setSigningOut(true);
    setAuthError("");
    try {
      await logout();
    } catch (cause) {
      setAuthError(
        cause instanceof Error
          ? cause.message
          : "Could not log out. Try again.",
      );
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.bar}>
        <View style={styles.account}>
          <Text style={styles.brand}>TeamDesk</Text>
          {email && (
            <Text numberOfLines={1} style={styles.email}>
              {email}
            </Text>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={signingOut}
          onPress={signOut}
          style={styles.action}
        >
          <Text style={styles.actionText}>
            {signingOut ? "Logging out…" : "Log out"}
          </Text>
        </Pressable>
      </View>
      {!!authError && (
        <Text accessibilityRole="alert" style={styles.error}>
          {authError}
        </Text>
      )}
      {!!error && (
        <View style={styles.notice}>
          <Text accessibilityRole="alert" style={styles.noticeText}>
            {error}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={refresh}
            style={styles.action}
          >
            <Text style={styles.actionText}>Retry</Text>
          </Pressable>
        </View>
      )}
      {teams && team ? (
        <WorkspaceList
          key={team.key}
          teams={teams}
          team={team}
          onSelectTeam={setTeamKey}
          refreshing={loading}
          onRefresh={refresh}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.center}>
          {loading ? (
            <ActivityIndicator
              accessibilityLabel="Loading workspace"
              color="#24795B"
            />
          ) : (
            !error && (
              <View style={styles.empty}>
                <Text style={styles.heading}>No teams yet</Text>
                <Text style={styles.email}>
                  Your teams will appear here once you belong to one.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={refresh}
                  style={styles.action}
                >
                  <Text style={styles.actionText}>Refresh</Text>
                </Pressable>
              </View>
            )
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F8FAF7" },
  bar: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  account: { flex: 1 },
  brand: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: "#102D37",
  },
  email: { color: "#52635E", fontSize: 13 },
  action: { minHeight: 44, justifyContent: "center", paddingHorizontal: 8 },
  actionText: { color: "#1F6555", fontSize: 14, fontWeight: "600" },
  center: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  empty: { alignItems: "center", gap: 8 },
  heading: { fontSize: 19, color: "#142E34", fontWeight: "700" },
  error: { color: "#8D3236", marginHorizontal: 20, marginBottom: 8 },
  notice: {
    marginHorizontal: 20,
    marginBottom: 8,
    paddingLeft: 12,
    paddingRight: 4,
    backgroundColor: "#F8EAE6",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  noticeText: { flex: 1, color: "#762F32", fontSize: 14 },
});
