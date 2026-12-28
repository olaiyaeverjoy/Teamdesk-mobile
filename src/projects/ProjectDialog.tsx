import { useRef, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import {
  Action,
  Choice,
  errorText,
  Notice,
} from "../components/workspace/Controls";
import { Dialog } from "../components/workspace/Dialog";
import { projectStyles } from "../components/workspace/styles";
import { useWorkspace } from "../dashboard/Workspace";
import {
  createProject,
  deleteProject,
  type ProjectRecord,
} from "./projectsApi";

export function ProjectDialog({
  remove,
  close,
  saved,
}: {
  remove?: ProjectRecord;
  close: () => void;
  saved: (project: ProjectRecord, removed: boolean) => void;
}) {
  const { team, teams } = useWorkspace();
  const [teamName, setTeamName] = useState(team?.name ?? "");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  async function submit() {
    if (lock.current) return;
    if (!remove && !name.trim()) {
      setError("Enter a project name.");
      return;
    }
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      if (remove) {
        await deleteProject(remove.id);
        saved(remove, true);
      } else {
        saved(await createProject(name, description, teamName), false);
      }
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <Dialog
      title={remove ? "Delete project" : "New project"}
      close={close}
      busy={busy}
    >
      {remove ? (
        <Text style={styles.question}>
          Remove “{remove.name}” from Projects?
        </Text>
      ) : (
        <>
          <Text style={projectStyles.fieldLabel}>Project name</Text>
          <TextInput
            accessibilityLabel="Project name"
            value={name}
            onChangeText={setName}
            editable={!busy}
            placeholder="e.g. Checkout redesign"
            placeholderTextColor="#63756D"
            style={projectStyles.field}
          />
          <Text style={projectStyles.fieldLabel}>Description (optional)</Text>
          <TextInput
            accessibilityLabel="Project description"
            value={description}
            onChangeText={setDescription}
            editable={!busy}
            multiline
            textAlignVertical="top"
            placeholder="What is this project about?"
            placeholderTextColor="#63756D"
            style={[projectStyles.field, styles.description]}
          />
          <Text style={projectStyles.fieldLabel}>Team</Text>
          <View style={projectStyles.choices}>
            <Choice
              label="No team"
              selected={!teamName}
              onPress={() => setTeamName("")}
              disabled={busy}
            />
            {(teams ?? []).map((t) => (
              <Choice
                key={t.key}
                label={t.name}
                selected={teamName === t.name}
                onPress={() => setTeamName(t.name)}
                disabled={busy}
              />
            ))}
          </View>
        </>
      )}
      <Notice message={error} />
      <View style={styles.submit}>
        <Action
          label={
            busy ? "Saving…" : remove ? "Confirm delete" : "Create project"
          }
          onPress={submit}
          danger={!!remove}
          disabled={busy}
        />
      </View>
    </Dialog>
  );
}
const styles = StyleSheet.create({
  description: { minHeight: 76 },
  submit: { marginTop: 16 },
  question: { marginVertical: 12, fontSize: 17, color: "#16372F" },
});
