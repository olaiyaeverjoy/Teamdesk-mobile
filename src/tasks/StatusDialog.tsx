import Ionicons from "@expo/vector-icons/Ionicons";
import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Notice, errorText } from "../components/workspace/Controls";
import { Dialog } from "../components/workspace/Dialog";
import { lanes, type BoardTask, type Status } from "./taskData";
import { moveTask } from "./tasksApi";

export function StatusDialog({
  task,
  close,
  saved,
}: {
  task: BoardTask;
  close: () => void;
  saved: (record: BoardTask) => void;
}) {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function move(status: Status) {
    if (lock.current || status === task.status) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const { data } = await moveTask(task.id, status);
      saved(data);
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <Dialog title="Change status" close={close} busy={busy}>
      <Text style={styles.task}>{task.title}</Text>
      <Notice message={error} />
      {lanes.map((lane) => (
        <Pressable
          key={lane.value}
          disabled={busy || task.status === lane.value}
          accessibilityRole="button"
          accessibilityState={{
            selected: task.status === lane.value,
            disabled: busy || task.status === lane.value,
          }}
          accessibilityLabel={"Move to " + lane.label}
          style={styles.row}
          onPress={() => move(lane.value)}
        >
          <View style={[styles.dot, { backgroundColor: lane.tone }]} />
          <Text style={styles.label}>{lane.label}</Text>
          {task.status === lane.value && (
            <Ionicons name="checkmark" size={20} color="#24654F" />
          )}
        </Pressable>
      ))}
    </Dialog>
  );
}
const styles = StyleSheet.create({
  task: { marginVertical: 10, fontSize: 16, color: "#455C50" },
  row: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#D9E3DB",
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  label: { flex: 1, color: "#223F30", fontWeight: "600" },
});
