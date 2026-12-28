import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Choice, errorText } from "../components/workspace/Controls";
import { Dialog } from "../components/workspace/Dialog";
import { projectStyles } from "../components/workspace/styles";
import type { Id, Team } from "../dashboard/dashboardData";
import {
  draftFor,
  lanes,
  personName,
  shortDate,
  type BoardTask,
  type Draft,
  type Status,
} from "./taskData";
import { TaskForm } from "./TaskForm";
import {
  createTask,
  deleteTask,
  postComment,
  setAssigned,
  taskDetail,
  updateTask,
} from "./tasksApi";

type Props = {
  task?: BoardTask;
  projectId?: Id;
  status: Status;
  team: Pick<Team, "id" | "members">;
  onClose: () => void;
  onChange: () => void;
  onSaved: (change: { saved: BoardTask } | { removed: Id }) => void;
};

export function TaskSheet({
  task,
  projectId,
  status,
  team,
  onClose,
  onChange,
  onSaved,
}: Props) {
  const [editing, setEditing] = useState(!task);
  const [detail, setDetail] = useState(task);
  const [editBase, setEditBase] = useState(task);
  const [detailReady, setDetailReady] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [managePeople, setManagePeople] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const ticket = useRef(0);
  const taskId = task?.id;
  const loadDetail = useCallback(async () => {
    if (taskId == null) return;
    const request = ++ticket.current;
    setDetailReady(false);
    setDetailError("");
    try {
      const result = await taskDetail(taskId);
      if (request === ticket.current) {
        setDetail(result);
        setDetailReady(true);
      }
    } catch (cause) {
      if (request === ticket.current) setDetailError(errorText(cause));
    }
  }, [taskId]);
  useEffect(() => {
    void loadDetail();
    return () => {
      ticket.current++;
    };
  }, [loadDetail]);

  async function write(operation: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await operation();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function save(draft: Draft, ids: Id[]) {
    void write(async () => {
      if (!editBase && projectId == null)
        throw new Error("Choose a project first.");
      const result = editBase
        ? await updateTask(editBase.id, draft, draftFor(status, editBase))
        : await createTask(projectId!, team.id, draft, ids);
      onSaved({ saved: result.data });
    });
  }

  const assignments = detail?.task_assignees ?? [];
  const people = assignments.map(
    (a) =>
      personName(a.users) ||
      team.members.find((m) => m.id === a.user_id)?.name ||
      "Team member",
  );
  const comments = detail?.comments ?? [];
  const heading = editing ? (task ? "Edit task" : "New task") : "Task details";
  function close() {
    if (!lock.current) onClose();
  }

  return (
    <Dialog title={heading} close={close} busy={busy}>
      {!!error && (
        <Text accessibilityRole="alert" style={styles.errorNotice}>
          {error}
        </Text>
      )}
      {editing ? (
        <TaskForm
          status={status}
          task={editBase}
          members={team.members}
          busy={busy}
          onSave={save}
        />
      ) : (
        detail && (
          <>
            <Text style={styles.taskName}>{detail.title}</Text>
            <Text style={styles.priority}>
              {lanes.find((lane) => lane.value === detail.status)?.label ??
                detail.status}
              {detail.priority ? " · " + detail.priority + " priority" : ""}
            </Text>
            <Text style={[styles.body, styles.description]}>
              {detail.description || "No description added."}
            </Text>
            <Text style={projectStyles.fieldLabel}>Schedule</Text>
            <Text style={styles.body}>
              {detail.start_date
                ? "Starts " + shortDate(detail.start_date) + " · "
                : ""}
              {detail.due_date
                ? "Due " + shortDate(detail.due_date)
                : "No due date"}
            </Text>
            <View style={styles.actions}>
              <Choice
                label="Edit task"
                selected
                onPress={() => {
                  setEditBase(detail);
                  setEditing(true);
                  setError("");
                }}
                disabled={busy}
              />
              <Pressable
                disabled={busy}
                onPress={() => setConfirmDelete(!confirmDelete)}
                accessibilityRole="button"
                style={[styles.textButton, styles.deleteButton]}
              >
                <Text style={styles.deleteLabel}>Delete task</Text>
              </Pressable>
            </View>
            {confirmDelete && (
              <View style={styles.confirmation}>
                <Text style={styles.confirmationTitle}>
                  Remove this task from the project?
                </Text>
                <View
                  style={[projectStyles.choices, styles.confirmationActions]}
                >
                  <Choice
                    label="Keep task"
                    selected={false}
                    disabled={busy}
                    onPress={() => setConfirmDelete(false)}
                  />
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    style={[styles.textButton, styles.confirmButton]}
                    onPress={() =>
                      void write(async () => {
                        await deleteTask(detail.id);
                        onSaved({ removed: detail.id });
                      })
                    }
                  >
                    <Text style={styles.confirmLabel}>
                      {busy ? "Removing…" : "Yes, remove"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
            <Text style={projectStyles.fieldLabel}>Assignees</Text>
            <Text style={styles.body}>{people.join(", ") || "Unassigned"}</Text>
            {detailReady && team.members.some((m) => m.id != null) && (
              <>
                <Pressable
                  disabled={busy}
                  onPress={() => setManagePeople(!managePeople)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: managePeople }}
                  style={styles.textButton}
                >
                  <Text style={styles.actionLabel}>
                    {managePeople ? "Close member list" : "Manage assignees"}
                  </Text>
                </Pressable>
                {managePeople && (
                  <View style={projectStyles.choices}>
                    {team.members.map((member) => {
                      const id = member.id;
                      if (id == null) return null;
                      const assigned = assignments.some(
                        (a) => a.user_id === id,
                      );
                      return (
                        <Choice
                          key={member.key}
                          label={member.name}
                          selected={assigned}
                          disabled={busy}
                          onPress={() =>
                            void write(async () => {
                              await setAssigned(detail.id, id, !assigned);
                              setDetail({
                                ...detail,
                                task_assignees: assigned
                                  ? assignments.filter((a) => a.user_id !== id)
                                  : [...assignments, { user_id: id }],
                              });
                              onChange();
                            })
                          }
                        />
                      );
                    })}
                  </View>
                )}
              </>
            )}
            <Text style={projectStyles.fieldLabel}>Comments</Text>
            {detailError ? (
              <View>
                <Text accessibilityRole="alert" style={styles.errorText}>
                  {detailError}
                </Text>
                <Pressable
                  onPress={loadDetail}
                  accessibilityRole="button"
                  style={styles.textButton}
                >
                  <Text style={styles.actionLabel}>Retry details</Text>
                </Pressable>
              </View>
            ) : !detailReady ? (
              <ActivityIndicator
                color="#246F54"
                accessibilityLabel="Loading task details"
              />
            ) : (
              <>
                {comments.length === 0 && (
                  <Text style={styles.emptyComments}>No comments yet.</Text>
                )}
                {comments.map((c) => (
                  <View key={c.id} style={styles.comment}>
                    <Text style={styles.author}>
                      {personName(c.users) || "Team member"}
                    </Text>
                    <Text style={styles.body}>{c.content}</Text>
                  </View>
                ))}
                <TextInput
                  accessibilityLabel="Write a comment"
                  placeholder="Write a comment…"
                  placeholderTextColor="#63756D"
                  value={note}
                  multiline
                  editable={!busy}
                  onChangeText={setNote}
                  style={[projectStyles.field, styles.commentInput]}
                />
                <Pressable
                  disabled={busy || !note.trim()}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: busy || !note.trim() }}
                  style={[styles.textButton, styles.postButton]}
                  onPress={() =>
                    void write(async () => {
                      const posted = await postComment(
                        detail.id,
                        team.id,
                        note,
                      );
                      setDetail({ ...detail, comments: [...comments, posted] });
                      setNote("");
                      onChange();
                    })
                  }
                >
                  <Text
                    style={note.trim() ? styles.postLabel : styles.mutedLabel}
                  >
                    Post comment
                  </Text>
                </Pressable>
              </>
            )}
          </>
        )
      )}
    </Dialog>
  );
}

const styles = StyleSheet.create({
  errorNotice: {
    marginTop: 12,
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#F9E8E4",
    color: "#893B34",
  },
  taskName: {
    marginTop: 20,
    fontSize: 24,
    fontWeight: "700",
    color: "#16372F",
  },
  priority: { textTransform: "capitalize", color: "#53665B" },
  body: { fontSize: 16, color: "#344D41" },
  description: { marginTop: 16, lineHeight: 24 },
  actions: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  textButton: { minHeight: 44, justifyContent: "center" },
  deleteButton: { paddingHorizontal: 8 },
  deleteLabel: { fontWeight: "600", color: "#913D38" },
  confirmation: {
    marginTop: 8,
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#F9E8E4",
  },
  confirmationTitle: { fontWeight: "600", color: "#742F2C" },
  confirmationActions: { marginTop: 8 },
  confirmButton: { paddingHorizontal: 12 },
  confirmLabel: { fontWeight: "700", color: "#913D38" },
  actionLabel: { fontWeight: "600", color: "#25664A" },
  errorText: { color: "#913D38" },
  emptyComments: { fontSize: 14, color: "#54685E" },
  comment: {
    marginBottom: 8,
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#EFF4EE",
  },
  author: {
    marginBottom: 4,
    fontSize: 14,
    fontWeight: "600",
    color: "#335442",
  },
  commentInput: { marginTop: 12 },
  postButton: { alignItems: "flex-end" },
  postLabel: { fontWeight: "700", color: "#25664A" },
  mutedLabel: { color: "#69786D" },
});
