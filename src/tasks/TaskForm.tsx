import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Choice } from "../components/workspace/Controls";
import { projectStyles } from "../components/workspace/styles";
import type { Id, Member } from "../dashboard/dashboardData";
import {
  draftFor,
  lanes,
  priorities,
  validateDraft,
  type BoardTask,
  type Draft,
  type Status,
} from "./taskData";

type Props = {
  task?: BoardTask;
  status: Status;
  members: Member[];
  busy: boolean;
  onSave: (draft: Draft, assignees: Id[]) => void;
};

export function TaskForm({ task, status, members, busy, onSave }: Props) {
  const [draft, setDraft] = useState(() => draftFor(status, task));
  const [assignees, setAssignees] = useState<Id[]>([]);
  const [validation, setValidation] = useState("");
  function change<K extends keyof Draft>(key: K, value: Draft[K]) {
    setValidation("");
    setDraft((prev) => ({ ...prev, [key]: value }));
  }
  function submit() {
    const problem = validateDraft(draft);
    setValidation(problem);
    if (!problem) onSave(draft, assignees);
  }
  return (
    <View>
      <Text style={projectStyles.fieldLabel}>Task title</Text>
      <TextInput
        accessibilityLabel="Task title"
        value={draft.title}
        onChangeText={(v) => change("title", v)}
        editable={!busy}
        placeholder="What needs to be done?"
        placeholderTextColor="#63756D"
        style={projectStyles.field}
      />
      <Text style={projectStyles.fieldLabel}>Description</Text>
      <TextInput
        accessibilityLabel="Description"
        multiline
        editable={!busy}
        textAlignVertical="top"
        value={draft.description}
        onChangeText={(v) => change("description", v)}
        placeholder="Add details"
        placeholderTextColor="#63756D"
        style={[projectStyles.field, styles.description]}
      />
      <Text style={projectStyles.fieldLabel}>Status</Text>
      <View style={projectStyles.choices}>
        {lanes.map((lane) => (
          <Choice
            key={lane.value}
            label={lane.label}
            disabled={busy}
            selected={draft.status === lane.value}
            onPress={() => change("status", lane.value)}
          />
        ))}
      </View>
      <Text style={projectStyles.fieldLabel}>Priority</Text>
      <View style={projectStyles.choices}>
        {priorities.map((p) => (
          <Choice
            key={p}
            label={p[0].toUpperCase() + p.slice(1)}
            disabled={busy}
            selected={draft.priority === p}
            onPress={() => change("priority", p)}
          />
        ))}
      </View>
      {(["start_date", "due_date"] as const).map((key) => {
        const label = key === "start_date" ? "Start date" : "Due date";
        return (
          <View key={key}>
            <Text style={projectStyles.fieldLabel}>{label}</Text>
            <TextInput
              accessibilityLabel={label + ", YYYY-MM-DD"}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#63756D"
              editable={!busy}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={10}
              value={draft[key]}
              onChangeText={(v) => change(key, v)}
              style={projectStyles.field}
            />
          </View>
        );
      })}
      {!task && members.some((m) => m.id != null) && (
        <>
          <Text style={projectStyles.fieldLabel}>Assignees</Text>
          <View style={projectStyles.choices}>
            {members.map((member) => {
              const id = member.id;
              if (id == null) return null;
              return (
                <Choice
                  key={member.key}
                  label={member.name}
                  selected={assignees.includes(id)}
                  disabled={busy}
                  onPress={() =>
                    setAssignees((prev) =>
                      prev.includes(id)
                        ? prev.filter((value) => value !== id)
                        : [...prev, id],
                    )
                  }
                />
              );
            })}
          </View>
        </>
      )}
      {!!validation && (
        <Text accessibilityRole="alert" style={styles.validation}>
          {validation}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: busy }}
        onPress={submit}
        disabled={busy}
        style={styles.saveButton}
      >
        <Text style={styles.saveLabel}>
          {busy ? "Saving…" : task ? "Save changes" : "Create task"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  description: { minHeight: 82 },
  validation: { marginTop: 16, color: "#963D37" },
  saveButton: {
    marginTop: 20,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#174F40",
  },
  saveLabel: { fontWeight: "700", color: "#FFFFFF" },
});
