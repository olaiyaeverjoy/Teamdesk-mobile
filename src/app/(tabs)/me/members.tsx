import Ionicons from "@expo/vector-icons/Ionicons";
import { Text, View } from "react-native";
import { useWorkspace } from "../../../dashboard/Workspace";
import { WorkspacePage, ui } from "../../../dashboard/WorkspacePage";

export default function Members() {
  const { team } = useWorkspace();
  return (
    <WorkspacePage
      title={team?.name || "Members"}
      nested
      withTeamName={false}
      rows={team?.members ?? []}
      empty="No members listed for this team."
      renderItem={({ item }) => (
        <View style={ui.row}>
          <Ionicons name="person-circle-outline" size={24} color="#24795B" />
          <Text style={ui.text}>{item.name}</Text>
        </View>
      )}
    />
  );
}
