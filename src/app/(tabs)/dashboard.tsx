import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { TaskRow } from "../../dashboard/TaskRow";
import { TeamOverview } from "../../dashboard/TeamOverview";
import { useWorkspace } from "../../dashboard/Workspace";
import { WorkspacePage, ui } from "../../dashboard/WorkspacePage";
import { openQueue } from "../../dashboard/dashboardData";

export default function Home() {
  const { team, teams, selectTeam } = useWorkspace();
  const [expanded, setExpanded] = useState<string | null>(null);
  const queue = openQueue(
    team?.projects.flatMap((project) => project.tasks) ?? [],
  );
  const inProgress = queue.filter(
    (task) => task.status === "in_progress",
  ).length;
  return (
    <WorkspacePage
      title="TeamDesk"
      rows={queue.slice(0, 3)}
      withTeamName={false}
      empty="No open tasks."
      renderItem={({ item }) => (
        <TaskRow
          task={item}
          expanded={expanded === item.key}
          onPress={() =>
            setExpanded((value) => (value === item.key ? null : item.key))
          }
        />
      )}
    >
      {team && teams && (
        <TeamOverview
          team={team}
          teams={teams}
          onSelectTeam={(key) => {
            setExpanded(null);
            selectTeam(key);
          }}
          inProgress={inProgress}
          todo={queue.length - inProgress}
        />
      )}
      <View style={ui.headingLine}>
        <Text style={ui.subheading}>Open queue</Text>
        <Link href="/tasks" asChild>
          <Pressable accessibilityRole="link" style={ui.linkButton}>
            <Text style={ui.link}>All tasks</Text>
          </Pressable>
        </Link>
      </View>
    </WorkspacePage>
  );
}
