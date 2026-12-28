import { useEffect, useState } from "react";
import { supabase } from "../auth/supabase";
import { readTeams, type DashboardResponse, type Team } from "./dashboardData";

export function useDashboard(userId: string) {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [request, setRequest] = useState(0);

  useEffect(() => {
    let current = true;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const { data, error: apiError } =
          await supabase.functions.invoke<DashboardResponse>("dashboard", {
            body: { user_id: userId },
          });
        if (apiError) throw apiError;
        const nextTeams = readTeams(data);
        if (current) setTeams(nextTeams);
      } catch (cause) {
        if (current)
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load your workspace.",
          );
      } finally {
        if (current) setLoading(false);
      }
    }

    void load();
    return () => {
      current = false;
    };
  }, [userId, request]);

  return { teams, loading, error, refresh: () => setRequest((n) => n + 1) };
}
