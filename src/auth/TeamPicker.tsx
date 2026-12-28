import { Picker } from "@react-native-picker/picker";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { Team } from "./form";
import { supabase } from "./supabase";

type Props = {
  value: Team | null;
  onChange: (team: Team | null) => void;
  disabled: boolean;
};

const teamTextColor = "#000000";

export default function TeamPicker({ value, onChange, disabled }: Props) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadTeams() {
      setLoading(true);
      setError("");
      try {
        const { data, error } = await supabase
          .from("teams")
          .select("id, name")
          .order("name");
        if (error) throw error;
        if (active) setTeams(data ?? []);
      } catch {
        if (active) setError("Could not load teams.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadTeams();
    return () => {
      active = false;
    };
  }, [attempt]);

  return (
    <View style={styles.group}>
      <Text style={styles.label}>Team</Text>
      {loading ? (
        <ActivityIndicator
          color={teamTextColor}
          accessibilityLabel="Loading teams"
        />
      ) : error ? (
        <View style={styles.group}>
          <Text accessibilityRole="alert" style={styles.status}>
            {error}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={() => setAttempt((n) => n + 1)}
          >
            <Text style={styles.retry}>Try again</Text>
          </Pressable>
        </View>
      ) : teams.length === 0 ? (
        <Text style={styles.status}>No teams available.</Text>
      ) : (
        <View style={styles.picker} pointerEvents={disabled ? "none" : "auto"}>
          <Picker
            accessibilityLabel="Select team"
            enabled={!disabled}
            selectedValue={value ? String(value.id) : ""}
            onValueChange={(id: string) => {
              if (!disabled)
                onChange(teams.find((team) => String(team.id) === id) ?? null);
            }}
            style={styles.pickerText}
            itemStyle={styles.pickerText}
            dropdownIconColor={teamTextColor}
          >
            <Picker.Item
              label="Select team"
              value=""
              color={teamTextColor}
              style={styles.option}
            />
            {teams.map((team) => (
              <Picker.Item
                key={team.id}
                label={team.name}
                value={String(team.id)}
                color={teamTextColor}
                style={styles.option}
              />
            ))}
          </Picker>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  label: { fontSize: 14, fontWeight: "600", color: "#253851" },
  picker: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#b9c6d1",
    borderRadius: 10,
    overflow: "hidden",
  },
  pickerText: { color: teamTextColor },
  option: { backgroundColor: "#ffffff" },
  status: { color: "#253851" },
  retry: { paddingVertical: 8, color: "#0B1F3A", fontWeight: "600" },
});
