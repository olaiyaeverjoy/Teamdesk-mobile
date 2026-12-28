import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSession } from "../../../auth/SessionProvider";
import { ui } from "../../../dashboard/WorkspacePage";
import { useDockMetrics } from "../../../navigation/GlassDock";

export default function AccountDetails() {
  const session = useSession();
  const { clearance } = useDockMetrics();
  return (
    <SafeAreaView edges={["left", "right"]} style={ui.page}>
      <ScrollView
        contentContainerStyle={[ui.content, { paddingBottom: clearance }]}
      >
        <View style={{ gap: 4 }}>
          <Text style={ui.subtitle}>Email address</Text>
          <Text selectable style={ui.text}>
            {session?.user.email || "Unavailable"}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
