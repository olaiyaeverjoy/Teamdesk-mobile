import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "../auth/supabase";

export async function invokeEdge<T>(
  name: "projects" | "tasks",
  body: Record<string, unknown>,
): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error instanceof FunctionsHttpError) {
    const detail = await error.context.json().catch(() => null);
    throw new Error(detail?.error || detail?.message || error.message);
  }
  if (error) throw error;
  // Both Edge Functions serialize their response. The shared CORS helper may leave the MIME type as text/plain.
  const result = typeof data === "string" ? JSON.parse(data) : data;
  if (!result || result.error)
    throw new Error(result?.error || "TeamDesk returned an empty response.");
  return result as T;
}
