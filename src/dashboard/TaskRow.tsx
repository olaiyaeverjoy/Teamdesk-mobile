import { Pressable, StyleSheet, Text, View } from "react-native";
import { statusLabel, type Task } from "./dashboardData";

type Props = { task: Task; expanded: boolean; onPress: () => void };

export function TaskRow({ task, expanded, onPress }: Props) {
  const inProgress = task.status === "in_progress";
  const todo = task.status === "todo";

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${task.title}, ${task.projectName}, ${statusLabel(task.status)}`}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <View style={styles.content}>
          <Text style={styles.title}>{task.title}</Text>
          <View style={styles.meta}>
            <Text style={styles.project}>{task.projectName}</Text>
            <View style={styles.status}>
              <View
                style={[
                  styles.dot,
                  inProgress && styles.green,
                  todo && styles.amber,
                ]}
              />
              <Text style={styles.statusText}>{statusLabel(task.status)}</Text>
            </View>
          </View>
        </View>
        <View style={[styles.chevron, expanded && styles.up]} />
      </Pressable>
      {expanded && (
        <Text style={styles.description}>
          {task.description || "No description added."}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { borderBottomWidth: 1, borderColor: "#DEE5DF" },
  button: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 15,
    paddingRight: 5,
  },
  pressed: { opacity: 0.65 },
  content: { flex: 1, gap: 6 },
  title: { fontSize: 17, lineHeight: 24, fontWeight: "600", color: "#142E34" },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    columnGap: 12,
    rowGap: 4,
  },
  project: { color: "#4C605B", fontSize: 13, flexShrink: 1 },
  status: { flexDirection: "row", alignItems: "center", gap: 5 },
  statusText: { color: "#465853", fontSize: 13 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#78857F" },
  green: { backgroundColor: "#24795B" },
  amber: { backgroundColor: "#A97525" },
  chevron: {
    width: 8,
    height: 8,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: "#60736D",
    transform: [{ rotate: "45deg" }],
  },
  up: { transform: [{ rotate: "225deg" }] },
  description: {
    color: "#344B43",
    fontSize: 15,
    lineHeight: 23,
    paddingBottom: 16,
  },
});
