"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { friendlyError } from "@/lib/format";

/** Load admin data with optional auto-refresh (paused while the tab is hidden). */
export function useAdminData<T>(load: () => Promise<T>, refreshMs?: number) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const loadRef = useRef(load);
  loadRef.current = load;

  const reload = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      setData(await loadRef.current());
      setError(null);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
    if (!refreshMs) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") void reload(true);
    }, refreshMs);
    return () => window.clearInterval(t);
  }, [reload, refreshMs]);

  return { data, setData, error, loading, reload };
}
