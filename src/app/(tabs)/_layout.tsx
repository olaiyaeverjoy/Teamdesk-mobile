import { TabList, TabSlot, TabTrigger, Tabs } from "expo-router/ui";
import { useRef } from "react";
import { View } from "react-native";
import { useSession } from "../../auth/SessionProvider";
import { WorkspaceProvider } from "../../dashboard/Workspace";
import {
  DockContent,
  GlassButton,
  GlassDock,
  destinations,
} from "../../navigation/GlassDock";

export default function TabLayout() {
  const session = useSession();
  const target = useRef<View | null>(null);
  if (!session) return null;

  return (
    <WorkspaceProvider key={session.user.id} userId={session.user.id}>
      <Tabs style={{ flex: 1, backgroundColor: "#F8FAF7" }}>
        <DockContent ref={target} style={{ flex: 1 }}>
          <TabSlot style={{ flex: 1 }} />
        </DockContent>
        <TabList asChild>
          <GlassDock target={target}>
            {destinations.map((item) => (
              <TabTrigger
                key={item.name}
                name={item.name}
                href={item.href}
                asChild
              >
                <GlassButton item={item} />
              </TabTrigger>
            ))}
          </GlassDock>
        </TabList>
      </Tabs>
    </WorkspaceProvider>
  );
}
