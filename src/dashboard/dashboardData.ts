// These are the fields used by the web dashboard. Older responses can omit IDs
// or nested arrays, so each row also gets a local key for rendering.
export type Id = string | number;
type RecordBase = { id?: Id; deleted_at?: string | null };
type RawTask = RecordBase & {
  title?: string | null;
  status?: string | null;
  description?: string | null;
};
type RawProject = RecordBase & {
  name?: string | null;
  tasks?: RawTask[] | null;
};
type RawMember = RecordBase & {
  user_id?: Id;
  first_name?: string | null;
  last_name?: string | null;
};
type RawTeam = RecordBase & {
  name?: string | null;
  projects?: RawProject[] | null;
  members?: RawMember[] | null;
};

export type DashboardResponse = {
  dashboard?: { teams?: RawTeam[] | null };
  data?: { dashboard?: { teams?: RawTeam[] | null } };
};

export type Task = {
  kind: "task";
  key: string;
  title: string;
  projectName: string;
  status: string;
  description: string;
};

export type Project = {
  id?: Id;
  kind: "project";
  key: string;
  name: string;
  tasks: Task[];
};
export type Member = { id?: Id; kind: "member"; key: string; name: string };
export type Team = {
  id?: Id;
  key: string;
  name: string;
  projects: Project[];
  members: Member[];
};
export type Section = "Tasks" | "Projects" | "Members";

const live = (row: RecordBase | null) => row != null && !row.deleted_at;
const keyFor = (id: Id | undefined, index: number) =>
  id == null ? `row:${index}` : `id:${id}`;

export function readTeams(response: DashboardResponse | null): Team[] {
  const dashboard = response?.data?.dashboard ?? response?.dashboard;
  if (!dashboard || typeof dashboard !== "object")
    throw new Error("Could not read this dashboard.");
  const teams = dashboard.teams ?? [];
  if (!Array.isArray(teams)) throw new Error("Could not read the team list.");

  return teams.filter(live).map((team, index) => ({
    id: team.id,
    key: keyFor(team.id, index),
    name: team.name?.trim() || "Unnamed team",
    members: (team.members ?? []).filter(live).map<Member>((member, i) => ({
      kind: "member",
      id: member.user_id ?? member.id,
      key: "member/" + keyFor(member.id, i),
      name:
        [member.first_name, member.last_name]
          .filter(Boolean)
          .join(" ")
          .trim() || "Team member",
    })),
    projects: (team.projects ?? []).filter(live).map<Project>((project, i) => {
      const key = "project/" + keyFor(project.id, i);
      const name = project.name?.trim() || "Untitled project";
      const tasks: Task[] = (project.tasks ?? [])
        .filter(live)
        .map((task, j) => ({
          kind: "task",
          key: key + "/task/" + keyFor(task.id, j),
          projectName: name,
          title: task.title?.trim() || "Untitled task",
          status: task.status?.trim() || "",
          description: task.description?.trim() || "",
        }));
      return { kind: "project", id: project.id, key, name, tasks };
    }),
  }));
}

export function openQueue(tasks: Task[]) {
  return [
    ...tasks.filter((task) => task.status === "in_progress"),
    ...tasks.filter((task) => task.status === "todo"),
  ];
}

export function statusLabel(status: string) {
  if (status === "in_progress") return "In progress";
  if (status === "todo") return "To do";
  if (status === "done") return "Done";
  return status.replace(/_/g, " ") || "No status";
}
