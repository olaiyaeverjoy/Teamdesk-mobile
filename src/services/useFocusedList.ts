import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

export function useFocusedList<T>(load: () => Promise<T[]>) {
  const request = useRef(0);
  const [snapshot, setSnapshot] = useState<{
    source: typeof load;
    rows: T[];
    loading: boolean;
    error: string;
  }>({ source: load, rows: [], loading: true, error: "" });

  const reload = useCallback(async () => {
    const current = ++request.current;
    setSnapshot((prev) => ({
      source: load,
      rows: prev.source === load ? prev.rows : [],
      loading: true,
      error: "",
    }));
    try {
      const rows = await load();
      if (current === request.current)
        setSnapshot({ source: load, rows, loading: false, error: "" });
    } catch (cause) {
      if (current === request.current)
        setSnapshot((prev) => ({
          ...prev,
          loading: false,
          error:
            cause instanceof Error
              ? cause.message
              : "Could not reach TeamDesk.",
        }));
    }
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void reload();
      return () => {
        request.current++;
      };
    }, [reload]),
  );

  function changeRows(update: (rows: T[]) => T[]) {
    request.current++;
    setSnapshot((prev) =>
      prev.source === load
        ? { ...prev, rows: update(prev.rows), loading: false }
        : prev,
    );
  }
  const current =
    snapshot.source === load
      ? snapshot
      : { rows: [], loading: true, error: "" };
  return {
    rows: current.rows,
    loading: current.loading,
    error: current.error,
    reload,
    changeRows,
  };
}
