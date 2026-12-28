import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Action,
  Notice,
  SearchField,
} from "../../../components/workspace/Controls";
import { projectStyles } from "../../../components/workspace/styles";
import { useWorkspace } from "../../../dashboard/Workspace";
import { WorkspacePage } from "../../../dashboard/WorkspacePage";
import { ProjectDialog } from "../../../projects/ProjectDialog";
import {
  listProjects,
  type ProjectRecord,
} from "../../../projects/projectsApi";
import { useFocusedList } from "../../../services/useFocusedList";

export default function Projects() {
  const projects = useFocusedList(listProjects);
  const workspace = useWorkspace();
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<"new" | ProjectRecord | null>(null);
  const term = query.trim().toLowerCase();
  const rows = projects.rows
    .filter((p) =>
      [p.name, p.description, p.teams?.name].some((v) =>
        v?.toLowerCase().includes(term),
      ),
    )
    .map((p) => ({ ...p, key: String(p.id) }));
  const empty = projects.loading ? (
    <ActivityIndicator accessibilityLabel="Loading projects" color="#246F54" />
  ) : projects.error ? null : term ? (
    "No projects match your search."
  ) : (
    "Create your first project to get started."
  );
  return (
    <>
      <WorkspacePage
        requiresTeam={false}
        withTeamName={false}
        title="Projects"
        rows={rows}
        empty={empty}
        refreshing={projects.loading && projects.rows.length > 0}
        onPullRefresh={projects.reload}
        action={<Action label="New project" onPress={() => setDialog("new")} />}
        renderItem={({ item }) => (
          <View style={[projectStyles.card, styles.card]}>
            <Link
              href={{
                pathname: "/tasks",
                params: { projectId: String(item.id), projectName: item.name },
              }}
              asChild
            >
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={"Open project " + item.name}
                style={({ pressed }) => [
                  styles.open,
                  pressed && projectStyles.pressed,
                ]}
              >
                <View style={styles.tile}>
                  <Ionicons
                    name="folder-open-outline"
                    size={23}
                    color="#27664D"
                  />
                </View>
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  {!!item.description && (
                    <Text numberOfLines={2} style={styles.description}>
                      {item.description}
                    </Text>
                  )}
                  <Text style={styles.team}>
                    {item.teams?.name ?? "No team"}
                  </Text>
                </View>
              </Pressable>
            </Link>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={"Delete project " + item.name}
              onPress={() => setDialog(item)}
              style={projectStyles.iconButton}
            >
              <Ionicons name="trash-outline" size={18} color="#865853" />
            </Pressable>
          </View>
        )}
      >
        <View style={styles.search}>
          <SearchField
            value={query}
            onChange={setQuery}
            label="Search projects"
          />
        </View>
        <Notice message={projects.error} retry={projects.reload} />
      </WorkspacePage>
      {dialog && (
        <ProjectDialog
          remove={dialog === "new" ? undefined : dialog}
          close={() => setDialog(null)}
          saved={(record, removed) => {
            projects.changeRows((items) =>
              removed
                ? items.filter((p) => p.id !== record.id)
                : [record, ...items.filter((p) => p.id !== record.id)],
            );
            setDialog(null);
            if (!removed) setQuery("");
            void projects.reload();
            workspace.refresh();
          }}
        />
      )}
    </>
  );
}
const styles = StyleSheet.create({
  search: { marginTop: 12 },
  card: { padding: 8, flexDirection: "row", alignItems: "center" },
  open: {
    flex: 1,
    minHeight: 68,
    flexDirection: "row",
    gap: 12,
    padding: 6,
    alignItems: "center",
  },
  tile: {
    height: 44,
    width: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E0EEE6",
  },
  info: { flex: 1 },
  name: { fontSize: 18, color: "#16372F", fontWeight: "600" },
  description: { marginTop: 3, fontSize: 14, color: "#52645B" },
  team: { marginTop: 5, color: "#476752", fontSize: 13, fontWeight: "500" },
});
