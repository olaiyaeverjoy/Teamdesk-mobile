import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useWorkspace } from "../../dashboard/Workspace";
import { WorkspacePage, ui } from "../../dashboard/WorkspacePage";

export default function Projects() {
  const { team } = useWorkspace();
  return (
    <WorkspacePage
      title="Projects"
      rows={team?.projects ?? []}
      empty="No projects yet."
      renderItem={({ item }) => (
        <Link
          href={{
            pathname: "/tasks",
            params: { teamKey: team?.key, projectKey: item.key },
          }}
          asChild
        >
          <Pressable
            style={ui.row}
            accessibilityRole="link"
            accessibilityLabel={`See tasks for ${item.name}`}
          >
            <Ionicons name="folder-outline" size={22} color="#24795B" />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={ui.text}>{item.name}</Text>
              <Text style={{ color: "#52635E" }}>
                {item.tasks.length} {item.tasks.length === 1 ? "task" : "tasks"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color="#52635E" />
          </Pressable>
        </Link>
      )}
    />
  );
}
