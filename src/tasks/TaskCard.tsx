import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { projectStyles } from "../components/workspace/styles";
import type { Member } from "../dashboard/dashboardData";
import { lanes, personName, shortDate, type BoardTask } from "./taskData";

const priorityColors = {
  high: { backgroundColor: "#F8E2DF", color: "#923D3B" },
  medium: { backgroundColor: "#F9EACF", color: "#7F541D" },
  low: { backgroundColor: "#DFF0E6", color: "#276948" },
};

export function TaskCard({
  task,
  members,
  showProject,
  open,
  changeStatus,
}: {
  task: BoardTask;
  members: Member[];
  showProject: boolean;
  open: () => void;
  changeStatus: () => void;
}) {
  const lane = lanes.find((item) => item.value === task.status);
  const assignments = task.task_assignees ?? [];
  const first = assignments[0];
  const assignee =
    first &&
    (personName(first.users) ||
      members.find((m) => m.id === first.user_id)?.name ||
      "Assigned");
  const priority = task.priority && priorityColors[task.priority];
  return (
    <View style={[projectStyles.card, styles.card]}>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Open task, ${task.title}`}
        style={({ pressed }) => [
          styles.details,
          pressed && projectStyles.pressed,
        ]}
      >
        <View style={styles.header}>
          {priority ? (
            <View
              style={[
                styles.badge,
                { backgroundColor: priority.backgroundColor },
              ]}
            >
              <Text style={[styles.priority, { color: priority.color }]}>
                {task.priority} priority
              </Text>
            </View>
          ) : (
            <Text style={styles.noPriority}>No priority</Text>
          )}
        </View>
        <Text style={styles.title}>{task.title}</Text>
        {showProject && !!task.projects?.name && (
          <Text numberOfLines={1} style={styles.projectName}>
            {task.projects.name}
          </Text>
        )}
        {!!task.description && (
          <Text numberOfLines={2} style={styles.description}>
            {task.description}
          </Text>
        )}
        <View style={styles.footer}>
          <View style={[styles.metaItem, styles.dateItem]}>
            <Ionicons name="calendar-outline" size={15} color="#61746A" />
            <Text style={styles.metaText}>
              {task.due_date ? shortDate(task.due_date) : "No due date"}
            </Text>
          </View>
          {!!assignee && (
            <View style={[styles.metaItem, styles.assigneeItem]}>
              <Ionicons name="person-outline" size={14} color="#61746A" />
              <Text
                numberOfLines={1}
                style={[styles.metaText, styles.assigneeName]}
              >
                {assignee}
                {assignments.length > 1 ? ` +${assignments.length - 1}` : ""}
              </Text>
            </View>
          )}
          <View
            style={styles.metaItem}
            accessibilityLabel={`${task.comment_count ?? 0} comments`}
          >
            <Ionicons name="chatbubble-outline" size={14} color="#61746A" />
            <Text style={styles.metaText}>{task.comment_count ?? 0}</Text>
          </View>
          <View
            style={styles.metaItem}
            accessibilityLabel={`${task.attachment_count ?? 0} attachments`}
          >
            <Ionicons name="attach-outline" size={15} color="#61746A" />
            <Text style={styles.metaText}>{task.attachment_count ?? 0}</Text>
          </View>
        </View>
      </Pressable>
      <Pressable
        onPress={changeStatus}
        accessibilityRole="button"
        accessibilityLabel={"Change status of " + task.title}
        style={({ pressed }) => [
          styles.statusButton,
          pressed && projectStyles.pressed,
        ]}
      >
        <View
          style={[styles.dot, { backgroundColor: lane?.tone ?? "#68746C" }]}
        />
        <Text style={styles.statusText}>{lane?.label ?? "Set status"}</Text>
        <Ionicons name="chevron-down" size={14} color="#466252" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0, marginBottom: 9 },
  details: { paddingHorizontal: 13, paddingTop: 13, paddingBottom: 10 },
  projectName: {
    marginBottom: 5,
    fontSize: 12,
    fontWeight: "600",
    color: "#527460",
  },
  statusButton: {
    minHeight: 44,
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
    paddingHorizontal: 13,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: "#DDE6DF",
  },
  statusText: { flex: 1, fontSize: 13, fontWeight: "600", color: "#3E5549" },
  dot: { width: 8, height: 8, borderRadius: 4 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badge: { borderRadius: 16, paddingHorizontal: 10, paddingVertical: 4 },
  priority: { fontSize: 12, fontWeight: "600", textTransform: "capitalize" },
  noPriority: { fontSize: 14, color: "#63756D" },
  title: {
    marginTop: 12,
    marginBottom: 4,
    fontSize: 18,
    fontWeight: "600",
    color: "#16372F",
  },
  description: { fontSize: 14, lineHeight: 20, color: "#56665F" },
  footer: {
    marginTop: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 16,
    rowGap: 8,
  },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  dateItem: { gap: 6 },
  assigneeItem: { maxWidth: "100%" },
  metaText: { fontSize: 12, color: "#4B6054" },
  assigneeName: { flexShrink: 1 },
});
