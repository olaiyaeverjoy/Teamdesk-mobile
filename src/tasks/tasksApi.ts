import type { Id } from "../dashboard/dashboardData";
import { invokeEdge } from "../services/invokeEdge";
import {
  fieldsFor,
  type BoardTask,
  type Draft,
  type Note,
  type Status,
} from "./taskData";

type TaskList = {
  tasks?: BoardTask[];
  created_tasks?: BoardTask[];
  assigned_tasks?: BoardTask[];
};

export async function listTasks(
  projectId?: Id,
  userId?: string,
): Promise<BoardTask[]> {
  const { data } = await invokeEdge<{ data: TaskList }>("tasks", {
    action: "list",
    ...(projectId != null ? { project_id: projectId } : {}),
    ...(userId ? { user_id: userId } : {}),
  });
  if (
    userId &&
    Array.isArray(data?.created_tasks) &&
    Array.isArray(data?.assigned_tasks)
  ) {
    return [...data.created_tasks, ...data.assigned_tasks].sort((a, b) =>
      (b.created_at ?? "").localeCompare(a.created_at ?? ""),
    );
  }
  if (!userId && Array.isArray(data?.tasks)) return data.tasks;
  throw new Error("Could not read the task list.");
}

export async function taskDetail(taskId: Id) {
  const result = await invokeEdge<{ data: BoardTask }>("tasks", {
    action: "get",
    task_id: taskId,
  });
  if (result.data?.id == null)
    throw new Error("This task is no longer available.");
  return result.data;
}

export const createTask = (
  projectId: Id,
  teamId: Id | undefined,
  draft: Draft,
  assignees: Id[],
) =>
  invokeEdge<{ data: BoardTask }>("tasks", {
    action: "create",
    project_id: projectId,
    team_id: teamId ?? null,
    ...fieldsFor(draft),
    assignee_ids: assignees,
  });

export const updateTask = (id: Id, draft: Draft, original: Draft) =>
  invokeEdge<{ data: BoardTask }>("tasks", {
    action: "update",
    task_id: id,
    ...fieldsFor(draft, original),
  });

export const deleteTask = (id: Id) =>
  invokeEdge("tasks", { action: "delete", task_id: id });

export const setAssigned = (taskId: Id, userId: Id, assigned: boolean) =>
  invokeEdge("tasks", {
    action: assigned ? "assign" : "unassign",
    task_id: taskId,
    user_id: userId,
  });

export async function postComment(
  taskId: Id,
  teamId: Id | undefined,
  content: string,
) {
  const result = await invokeEdge<{ data: Note }>("tasks", {
    action: "comment",
    task_id: taskId,
    team_id: teamId ?? null,
    content: content.trim(),
  });
  return result.data;
}

export const moveTask = (id: Id, status: Status) =>
  invokeEdge<{ data: BoardTask }>("tasks", {
    action: "move",
    task_id: id,
    status,
  });
