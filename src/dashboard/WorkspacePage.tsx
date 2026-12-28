import type { ReactElement, ReactNode } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDockMetrics } from "../navigation/GlassDock";
import { useWorkspace } from "./Workspace";

type Props<T> = {
  title: string;
  onPullRefresh?: () => void;
  refreshing?: boolean;
  children?: ReactNode;
  action?: ReactNode;
  nested?: boolean;
  requiresTeam?: boolean;
  withTeamName?: boolean;
} & (
  | { body: ReactElement; rows?: never; renderItem?: never; empty?: never }
  | {
      body?: undefined;
      rows: T[];
      renderItem: ListRenderItem<T>;
      empty: string | ReactElement | null;
    }
);

export function WorkspacePage<T extends { key: string }>({
  title,
  body,
  rows,
  renderItem,
  empty,
  children,
  action,
  nested = false,
  withTeamName = true,
  requiresTeam = true,
  onPullRefresh,
  refreshing,
}: Props<T>) {
  const { team, loading, error, refresh } = useWorkspace();
  const { clearance } = useDockMetrics();
  const showContent = !!team || !requiresTeam;
  const emptyContent =
    typeof empty === "string" ? <Text style={ui.empty}>{empty}</Text> : empty;
  const header = (
    <View>
      <View style={ui.headingLine}>
        <Text accessibilityRole="header" style={ui.heading}>
          {title}
        </Text>
        {showContent && action}
      </View>
      {withTeamName && team && <Text style={ui.subtitle}>{team.name}</Text>}
      {requiresTeam && !!error && (
        <View style={ui.notice}>
          <Text accessibilityRole="alert" style={ui.error}>
            {error}
          </Text>
          <Pressable
            onPress={refresh}
            accessibilityRole="button"
            style={ui.linkButton}
          >
            <Text style={ui.link}>Retry</Text>
          </Pressable>
        </View>
      )}
      {showContent && children}
    </View>
  );
  return (
    <SafeAreaView
      edges={nested ? ["left", "right"] : ["top", "left", "right"]}
      style={ui.page}
    >
      {body ? (
        <View style={ui.boardBody}>
          <View style={ui.boardHeader}>{header}</View>
          <View style={[ui.boardBody, { paddingBottom: clearance }]}>
            {body}
          </View>
        </View>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(row) => row.key}
          renderItem={renderItem}
          refreshing={refreshing ?? (!!team && loading)}
          onRefresh={onPullRefresh ?? refresh}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[ui.content, { paddingBottom: clearance }]}
          ListHeaderComponent={header}
          ListEmptyComponent={
            showContent ? (
              emptyContent
            ) : loading ? (
              <ActivityIndicator
                style={ui.empty}
                accessibilityLabel="Loading workspace"
              />
            ) : error ? null : (
              <Text style={ui.empty}>No teams yet.</Text>
            )
          }
        />
      )}
    </SafeAreaView>
  );
}

export const ui = StyleSheet.create({
  boardBody: { flex: 1 },
  boardHeader: { paddingHorizontal: 20, paddingTop: 12 },
  page: { flex: 1, backgroundColor: "#F8FAF7" },
  content: { paddingHorizontal: 20, paddingTop: 16, flexGrow: 1 },
  headingLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    minHeight: 46,
  },
  heading: {
    flexShrink: 1,
    fontSize: 29,
    fontWeight: "700",
    color: "#102D37",
    letterSpacing: -0.8,
  },
  subheading: { fontSize: 20, fontWeight: "700", color: "#142E34" },
  subtitle: { fontSize: 14, color: "#546962", marginBottom: 10 },
  text: { flexShrink: 1, color: "#16372F", fontSize: 16, fontWeight: "600" },
  link: { color: "#19654D", fontWeight: "600", fontSize: 14 },
  linkButton: { minHeight: 44, justifyContent: "center", paddingHorizontal: 6 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 58,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#DCE7DF",
  },
  empty: { paddingVertical: 22, color: "#52635E", fontSize: 15 },
  notice: {
    backgroundColor: "#FAEEEA",
    borderRadius: 12,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  error: { flex: 1, color: "#852E30", fontSize: 14 },
});
