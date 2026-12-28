import type { Id } from "../dashboard/dashboardData";

export const lanes = [
  { value: "todo", label: "To do", tone: "#536383", wash: "#E8EDF6" },
  {
    value: "in_progress",
    label: "In progress",
    tone: "#95601F",
    wash: "#F9ECD6",
  },
  { value: "done", label: "Done", tone: "#236A54", wash: "#DFF0E4" },
] as const;
export type Status = (typeof lanes)[number]["value"];
export const priorities = ["low", "medium", "high"] as const;
export type Priority = (typeof priorities)[number];
export type Person = { first_name?: string | null; last_name?: string | null };
export type Assignment = { user_id: Id; users?: Person | null };
export type Note = {
  id: Id;
  content: string;
  created_at: string;
  users?: Person | null;
};
export type BoardTask = {
  id: Id;
  title: string;
  status: Status;
  project_id?: Id | null;
  team_id?: Id | null;
  projects?: { id: Id; name: string } | null;
  created_at?: string;
  description?: string | null;
  priority?: Priority | null;
  start_date?: string | null;
  due_date?: string | null;
  task_assignees?: Assignment[] | null;
  comment_count?: number;
  attachment_count?: number;
  comments?: Note[] | null;
};
export type Draft = {
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  start_date: string;
  due_date: string;
};

export function draftFor(status: Status, task?: BoardTask): Draft {
  return {
    title: task?.title ?? "",
    description: task?.description ?? "",
    status: task?.status ?? status,
    priority: task?.priority ?? "medium",
    start_date: task?.start_date?.slice(0, 10) ?? "",
    due_date: task?.due_date?.slice(0, 10) ?? "",
  };
}

export function validateDraft(draft: Draft) {
  if (!draft.title.trim()) return "Give this task a title.";
  for (const [label, date] of [
    ["Start", draft.start_date],
    ["Due", draft.due_date],
  ]) {
    if (!date) continue;
    const parsed = new Date(date + "T12:00:00Z");
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== date
    )
      return label + " date must be a valid date in YYYY-MM-DD format.";
  }
  if (draft.start_date && draft.due_date && draft.start_date > draft.due_date) {
    return "The due date must be on or after the start date.";
  }
  return "";
}

export function fieldsFor(draft: Draft, original?: Draft) {
  const fields: Record<string, string | null> = {};
  for (const key of Object.keys(draft) as (keyof Draft)[]) {
    if (original && original[key] === draft[key]) continue;
    const value = draft[key].trim();
    fields[key] =
      (key === "start_date" || key === "due_date") && !value ? null : value;
  }
  return fields;
}

export function matches(
  task: BoardTask,
  query: string,
  priority: Priority | "all",
) {
  const term = query.trim().toLowerCase();
  return (
    (priority === "all" || task.priority === priority) &&
    (
      task.title +
      " " +
      (task.description ?? "") +
      " " +
      (task.projects?.name ?? "")
    )
      .toLowerCase()
      .includes(term)
  );
}

export function shortDate(value: string) {
  const date = new Date(value.slice(0, 10) + "T12:00:00");
  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : value;
}

export const personName = (person?: Person | null) =>
  [person?.first_name, person?.last_name].filter(Boolean).join(" ");
