import { useCallback, useEffect, useRef, useState } from "react";
import { loadState, saveState } from "@/lib/persist";

// Persists to IndexedDB (survives reloads, tab closes, app switches on the
// same device) with a localStorage mirror.
export function usePersistentState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);
  const saveTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    loadState<T>().then((stored) => {
      if (!alive) return;
      if (stored !== null && stored !== undefined) setValue(stored);
      setHydrated(true);
    });
    return () => {
      alive = false;
    };
  }, [key]);

  const persist = useCallback((next: T) => {
    void saveState(next);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => persist(value), 250);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [value, hydrated, persist]);

  useEffect(() => {
    if (!hydrated) return;
    const flush = () => persist(value);
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", flush);
    };
  }, [value, hydrated, persist]);

  const update = useCallback((next: T | ((prev: T) => T)) => {
    setValue((prev) =>
      typeof next === "function" ? (next as (p: T) => T)(prev) : next
    );
  }, []);

  return [value, update, hydrated] as const;
}