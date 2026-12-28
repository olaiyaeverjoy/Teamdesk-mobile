import type { Id } from "../dashboard/dashboardData";
import { invokeEdge } from "../services/invokeEdge";

export type ProjectRecord = {
  id: Id;
  name: string;
  description?: string | null;
  team_id?: Id | null;
  teams?: { id: Id; name: string } | null;
};

export async function listProjects(): Promise<ProjectRecord[]> {
  const result = await invokeEdge<{ data: ProjectRecord[] }>("projects", {
    action: "list",
  });
  if (!Array.isArray(result.data))
    throw new Error("Could not read the project list.");
  return result.data;
}

export async function createProject(
  name: string,
  description: string,
  teamName?: string,
) {
  const result = await invokeEdge<{ data: ProjectRecord }>("projects", {
    action: "create",
    name: name.trim(),
    description: description.trim(),
    ...(teamName ? { team_name: teamName } : {}),
  });
  if (result.data?.id == null)
    throw new Error("Could not read the created project.");
  return result.data;
}

export const deleteProject = (id: Id) =>
  invokeEdge("projects", { action: "delete", project_id: id });
