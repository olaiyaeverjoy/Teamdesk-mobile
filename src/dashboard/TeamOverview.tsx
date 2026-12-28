import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Team } from "./dashboardData";

type Props = {
  teams: Team[];
  team: Team;
  onSelectTeam: (key: string) => void;
  inProgress: number;
  todo: number;
};

export function TeamOverview({
  teams,
  team,
  onSelectTeam,
  inProgress,
  todo,
}: Props) {
  return (
    <View style={styles.hero}>
      {teams.length === 1 ? (
        <Text style={styles.teamName}>{team.name}</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {teams.map((item) => {
            const selected = item.key === team.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => onSelectTeam(item.key)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Select team: ${item.name}`}
                style={[styles.chip, selected && styles.selectedChip]}
              >
                <Text
                  style={[styles.chipText, selected && styles.selectedChipText]}
                >
                  {item.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      <View style={styles.countLine}>
        <Text style={styles.number}>{inProgress + todo}</Text>
        <Text style={styles.countLabel}>
          open {inProgress + todo === 1 ? "task" : "tasks"}
        </Text>
      </View>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, styles.mint]} />
          <Text style={styles.legendText}>{inProgress} in progress</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, styles.sand]} />
          <Text style={styles.legendText}>{todo} to do</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: "#102D37",
    marginVertical: 12,
    borderRadius: 22,
    padding: 20,
    gap: 16,
  },
  teamName: { color: "#C2E9D9", fontWeight: "600", fontSize: 16 },
  chips: { gap: 8 },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#5F7B80",
  },
  selectedChip: { backgroundColor: "#C2E9D9", borderColor: "#C2E9D9" },
  chipText: { fontSize: 14, fontWeight: "600", color: "#F5F8F5" },
  selectedChipText: { color: "#102D37" },
  countLine: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    columnGap: 12,
  },
  number: {
    fontSize: 56,
    fontWeight: "700",
    color: "#FFFFFF",
    fontVariant: ["tabular-nums"],
  },
  countLabel: { color: "#E0EAE6", fontSize: 21, fontWeight: "500" },
  legend: {
    borderTopWidth: 1,
    borderColor: "#3F5A61",
    paddingTop: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 7 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  mint: { backgroundColor: "#99E2C5" },
  sand: { backgroundColor: "#EAC894" },
  legendText: { color: "#F1F5F2", fontSize: 13 },
});
