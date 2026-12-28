import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSession } from "../../auth/SessionProvider";
import {
  Action,
  Choice,
  Notice,
  SearchField,
} from "../../components/workspace/Controls";
import { Dialog } from "../../components/workspace/Dialog";
import { projectStyles } from "../../components/workspace/styles";
import { useWorkspace } from "../../dashboard/Workspace";
import { WorkspacePage, ui } from "../../dashboard/WorkspacePage";
import type { Id } from "../../dashboard/dashboardData";
import { listProjects, type ProjectRecord } from "../../projects/projectsApi";
import { useFocusedList } from "../../services/useFocusedList";
import { StatusDialog } from "../../tasks/StatusDialog";
import { TaskBoard } from "../../tasks/TaskBoard";
import { TaskSheet } from "../../tasks/TaskSheet";
import {
  matches,
  priorities,
  type BoardTask,
  type Priority,
  type Status,
} from "../../tasks/taskData";
import { listTasks } from "../../tasks/tasksApi";

type Panel =
  | { kind: "pickProject"; status: Status }
  | { kind: "create"; project: ProjectRecord; status: Status }
  | { kind: "detail" | "move"; task: BoardTask }
  | { kind: "filter" };

export default function TasksRoute() {
  const params = useLocalSearchParams<{
    projectId?: string;
    projectName?: string;
    teamKey?: string;
    projectKey?: string;
  }>();
  const { team } = useWorkspace();
  // Previous app versions linked to /tasks using dashboard keys.
  const legacy =
    params.projectKey && params.teamKey === team?.key
      ? team?.projects.find((p) => p.key === params.projectKey)
      : undefined;
  const scope =
    params.projectId || (legacy?.id != null ? String(legacy.id) : undefined);
  const router = useRouter();
  const clear = () =>
    router.setParams({
      projectId: "",
      projectName: "",
      projectKey: "",
      teamKey: "",
    });
  if (params.projectKey && !scope) {
    return (
      <WorkspacePage
        title="Tasks"
        requiresTeam={false}
        withTeamName={false}
        rows={[]}
        renderItem={() => null}
        empty="This project link has no database ID. Choose the project again from Projects."
        action={<Action label="All tasks" onPress={clear} />}
      />
    );
  }
  return (
    <Tasks
      key={scope ?? "all"}
      projectId={scope}
      projectName={params.projectName}
      clear={clear}
    />
  );
}

function Tasks({
  projectId,
  projectName,
  clear,
}: {
  projectId?: string;
  projectName?: string;
  clear: () => void;
}) {
  const workspace = useWorkspace();
  const session = useSession();
  const [mine, setMine] = useState(false);
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState<Priority | "all">("all");
  const [panel, setPanel] = useState<Panel | null>(null);
  const [reveal, setReveal] = useState<{ status: Status } | null>(null);
  const projects = useFocusedList(listProjects);
  const userId = mine ? session?.user.id : undefined;
  const load = useCallback(
    () => listTasks(projectId, userId),
    [projectId, userId],
  );
  const tasks = useFocusedList(load);
  const selected = projects.rows.find(
    (project) => String(project.id) === projectId,
  );
  const scoped = projectId != null;
  const visible = tasks.rows.filter((task) => matches(task, query, priority));
  const missing = scoped && !selected && !projects.loading && !projects.error;
  const task =
    panel?.kind === "detail" || panel?.kind === "move" ? panel.task : undefined;
  const editingProject =
    panel?.kind === "create"
      ? panel.project
      : projects.rows.find(
          (p) => p.id === (task?.project_id ?? task?.projects?.id),
        );
  const teamId =
    task?.team_id ??
    editingProject?.team_id ??
    editingProject?.teams?.id ??
    undefined;
  const membersForTeam = (id?: Id | null) =>
    id == null
      ? []
      : (workspace.teams?.find((t) => String(t.id) === String(id))?.members ??
        []);

  function refresh() {
    void tasks.reload();
    void projects.reload();
  }
  function newTask(status: Status) {
    if (scoped && !selected) return;
    setPanel(
      selected
        ? { kind: "create", project: selected, status }
        : { kind: "pickProject", status },
    );
  }
  function saved(change: { saved: BoardTask } | { removed: Id }) {
    if ("removed" in change)
      tasks.changeRows((rows) =>
        rows.filter((item) => item.id !== change.removed),
      );
    else {
      const next = change.saved;
      tasks.changeRows((rows) =>
        rows.some((t) => t.id === next.id)
          ? rows.map((t) => (t.id === next.id ? { ...t, ...next } : t))
          : [next, ...rows],
      );
      setReveal({ status: next.status });
      setPriority("all");
      setQuery("");
    }
    setPanel(null);
    void tasks.reload();
    workspace.refresh();
  }
  let board;
  if (scoped && !selected) {
    board = (
      <View style={styles.message}>
        {projects.loading ? (
          <ActivityIndicator
            color="#246F54"
            accessibilityLabel="Loading project"
          />
        ) : missing ? (
          <Text style={ui.empty}>This project is no longer available.</Text>
        ) : null}
        <Notice message={projects.error} retry={projects.reload} />
      </View>
    );
  } else if (tasks.error && !tasks.rows.length) {
    board = (
      <View style={styles.message}>
        <Notice message={tasks.error} retry={tasks.reload} />
      </View>
    );
  } else {
    board = (
      <TaskBoard
        tasks={visible}
        loading={tasks.loading}
        projectScoped={scoped}
        filtered={!!query.trim() || priority !== "all" || mine}
        membersFor={(item) =>
          membersForTeam(
            item.team_id ??
              projects.rows.find(
                (p) => p.id === (item.project_id ?? item.projects?.id),
              )?.team_id,
          )
        }
        refresh={refresh}
        open={(item) => setPanel({ kind: "detail", task: item })}
        move={(item) => setPanel({ kind: "move", task: item })}
        add={newTask}
        reveal={reveal}
      />
    );
  }

  return (
    <>
      <WorkspacePage
        requiresTeam={false}
        withTeamName={false}
        title="Tasks"
        body={board}
        action={
          <Action
            label="Add task"
            disabled={scoped && !selected}
            onPress={() => newTask("todo")}
          />
        }
      >
        {scoped && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear project filter"
            onPress={clear}
            style={styles.scope}
          >
            <Ionicons name="folder-open-outline" size={16} color="#357057" />
            <Text numberOfLines={1} style={styles.scopeText}>
              {selected?.name || projectName || "Project"}
            </Text>
            <Ionicons name="close-circle-outline" size={17} color="#52685C" />
          </Pressable>
        )}
        <View style={styles.search}>
          <SearchField value={query} onChange={setQuery} label="Search tasks" />
        </View>
        <View style={styles.toolbar}>
          <View style={styles.tabs}>
            <Choice
              label="All tasks"
              selected={!mine}
              onPress={() => setMine(false)}
            />
            <Choice
              label="Mine"
              selected={mine}
              disabled={!session}
              onPress={() => setMine(true)}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter by priority"
            onPress={() => setPanel({ kind: "filter" })}
            style={styles.filter}
          >
            <Ionicons name="options-outline" size={18} color="#355B49" />
            <Text style={styles.filterLabel}>
              {priority === "all" ? "Priority" : priority + " priority"}
            </Text>
          </Pressable>
        </View>
        {tasks.error && tasks.rows.length > 0 ? (
          <Notice message={tasks.error} retry={tasks.reload} />
        ) : null}
      </WorkspacePage>

      {panel?.kind === "filter" && (
        <Dialog title="Filter by priority" close={() => setPanel(null)}>
          <View style={projectStyles.choices}>
            {(["all", ...priorities] as const).map((p) => (
              <Choice
                key={p}
                label={
                  p === "all" ? "Any priority" : p[0].toUpperCase() + p.slice(1)
                }
                selected={priority === p}
                onPress={() => {
                  setPriority(p);
                  setPanel(null);
                }}
              />
            ))}
          </View>
        </Dialog>
      )}

      {panel?.kind === "pickProject" && (
        <Dialog title="Choose a project" close={() => setPanel(null)}>
          <Notice message={projects.error} retry={projects.reload} />
          {projects.loading && <ActivityIndicator color="#246F54" />}
          {projects.rows.map((project) => (
            <Pressable
              key={project.id}
              accessibilityRole="button"
              accessibilityLabel={"Choose " + project.name}
              style={styles.projectOption}
              onPress={() =>
                setPanel({ kind: "create", project, status: panel.status })
              }
            >
              <Text style={ui.text}>{project.name}</Text>
              <Text style={styles.filterLabel}>{project.teams?.name}</Text>
            </Pressable>
          ))}
          {!projects.rows.length && !projects.loading && !projects.error && (
            <>
              <Text style={ui.empty}>
                Create a project to add its first task.
              </Text>
              <Link href="/projects" asChild>
                <Pressable
                  onPress={() => setPanel(null)}
                  accessibilityRole="link"
                  style={ui.linkButton}
                >
                  <Text style={ui.link}>Open Projects</Text>
                </Pressable>
              </Link>
            </>
          )}
        </Dialog>
      )}

      {(panel?.kind === "create" || panel?.kind === "detail") && (
        <TaskSheet
          key={task?.id ?? "new"}
          task={task}
          projectId={editingProject?.id ?? task?.project_id ?? undefined}
          status={panel.kind === "create" ? panel.status : panel.task.status}
          team={{ id: teamId, members: membersForTeam(teamId) }}
          onClose={() => setPanel(null)}
          onChange={() => {
            void tasks.reload();
            workspace.refresh();
          }}
          onSaved={saved}
        />
      )}
      {panel?.kind === "move" && (
        <StatusDialog
          task={panel.task}
          close={() => setPanel(null)}
          saved={(record) => saved({ saved: record })}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  message: { paddingHorizontal: 20, paddingVertical: 12 },
  search: { marginTop: 8 },
  scope: {
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
    alignSelf: "flex-start",
    minHeight: 36,
    maxWidth: "100%",
  },
  scopeText: {
    flexShrink: 1,
    color: "#355B49",
    fontSize: 15,
    fontWeight: "600",
  },
  toolbar: {
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    flexWrap: "wrap",
  },
  tabs: { flexDirection: "row" },
  filter: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 5,
  },
  filterLabel: {
    color: "#355B49",
    fontSize: 14,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  projectOption: {
    minHeight: 48,
    justifyContent: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#DDE6DF",
  },
});
