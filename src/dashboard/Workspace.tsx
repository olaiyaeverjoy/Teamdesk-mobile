import {
  createContext,
  useContext,
  useState,
  type PropsWithChildren,
} from "react";
import type { Team } from "./dashboardData";
import { useDashboard } from "./useDashboard";

type Workspace = ReturnType<typeof useDashboard> & {
  team?: Team;
  selectTeam: (key: string) => void;
};
const WorkspaceContext = createContext<Workspace | null>(null);

export function WorkspaceProvider({
  userId,
  children,
}: PropsWithChildren<{ userId: string }>) {
  const dashboard = useDashboard(userId);
  const [teamKey, selectTeam] = useState<string | null>(null);
  const team =
    dashboard.teams?.find((item) => item.key === teamKey) ??
    dashboard.teams?.[0];
  return (
    <WorkspaceContext.Provider value={{ ...dashboard, team, selectTeam }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace)
    throw new Error("WorkspaceProvider must wrap the tab screens.");
  return workspace;
}
