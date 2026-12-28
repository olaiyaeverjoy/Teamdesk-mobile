import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Member } from "../dashboard/dashboardData";
import { TaskCard } from "./TaskCard";
import { lanes, type BoardTask, type Status } from "./taskData";

type Props = {
  reveal: { status: Status } | null;
  tasks: BoardTask[];
  loading: boolean;
  projectScoped: boolean;
  filtered: boolean;
  membersFor: (task: BoardTask) => Member[];
  refresh: () => void;
  open: (task: BoardTask) => void;
  move: (task: BoardTask) => void;
  add: (status: Status) => void;
};

export function TaskBoard({
  tasks,
  loading,
  projectScoped,
  filtered,
  membersFor,
  refresh,
  open,
  move,
  add,
  reveal,
}: Props) {
  const { width } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const available = width - left - right;
  const laneWidth =
    available >= 900
      ? Math.floor((available - 56) / 3)
      : Math.min(350, Math.max(160, available - 58));
  const scroll = useRef<ScrollView>(null);
  useEffect(() => {
    if (!reveal) return;
    const index = lanes.findIndex((lane) => lane.value === reveal.status);
    if (index >= 0)
      scroll.current?.scrollTo({ x: index * (laneWidth + 12), animated: true });
  }, [reveal, laneWidth]);
  return (
    <ScrollView
      horizontal
      ref={scroll}
      style={styles.board}
      contentContainerStyle={styles.columns}
      keyboardShouldPersistTaps="handled"
      directionalLockEnabled
      showsHorizontalScrollIndicator={false}
      snapToInterval={laneWidth + 12}
      decelerationRate="fast"
    >
      {lanes.map((lane) => {
        const items = tasks.filter((task) => task.status === lane.value);
        return (
          <View key={lane.value} style={[styles.column, { width: laneWidth }]}>
            <View style={[styles.header, { backgroundColor: lane.wash }]}>
              <View style={[styles.mark, { backgroundColor: lane.tone }]} />
              <Text accessibilityRole="header" style={styles.title}>
                {lane.label}
              </Text>
              <Text style={[styles.count, { color: lane.tone }]}>
                {items.length}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={"Add task to " + lane.label}
                onPress={() => add(lane.value)}
                style={styles.add}
              >
                <Ionicons name="add" size={20} color={lane.tone} />
              </Pressable>
            </View>
            <FlatList
              data={items}
              keyExtractor={(t) => String(t.id)}
              style={styles.list}
              contentContainerStyle={styles.cards}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              refreshing={loading && tasks.length > 0}
              onRefresh={refresh}
              renderItem={({ item }) => (
                <TaskCard
                  task={item}
                  members={membersFor(item)}
                  showProject={!projectScoped}
                  open={() => open(item)}
                  changeStatus={() => move(item)}
                />
              )}
              ListEmptyComponent={
                loading ? (
                  <ActivityIndicator
                    color={lane.tone}
                    accessibilityLabel={"Loading " + lane.label}
                  />
                ) : (
                  <Text style={styles.empty}>
                    {filtered ? "No matching tasks" : "No tasks yet"}
                  </Text>
                )
              }
            />
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  board: { flex: 1 },
  columns: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 3,
    alignItems: "stretch",
  },
  column: {
    borderWidth: 1,
    borderColor: "#D9E3DB",
    borderRadius: 18,
    backgroundColor: "#EFF3EE",
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 13,
    paddingRight: 4,
    minHeight: 48,
  },
  mark: { width: 4, height: 19, borderRadius: 2 },
  title: { flex: 1, fontSize: 16, fontWeight: "700", color: "#243A31" },
  count: { fontSize: 14, fontWeight: "700" },
  add: {
    minHeight: 44,
    width: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  list: { flex: 1 },
  cards: { padding: 9, flexGrow: 1 },
  empty: { fontSize: 14, color: "#5F6D63", padding: 12 },
});
