// Cross-device sync helpers. There is no backend, so "sync" means:
// export a single JSON snapshot on device A, move the file to device B,
// and import it there. This module handles building, validating, and
// merging those snapshots.

export interface Snapshot {
  app: "momentum";
  version: number;
  exportedAt: string;
  device: string;
  data: Record<string, unknown>;
}

const SNAPSHOT_VERSION = 1;

export function buildSnapshot(
  data: Record<string, unknown>,
  device: string
): Snapshot {
  return {
    app: "momentum",
    version: SNAPSHOT_VERSION,
    exportedAt: new Date().toISOString(),
    device,
    data,
  };
}

export function isSnapshot(value: unknown): value is Snapshot {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return v.app === "momentum" && typeof v.data === "object" && v.data !== null;
}

// Merge two snapshots. Arrays of subjects/chapters are merged by id so a
// chapter added on the phone and one added on the laptop both survive.
// Scalars (name, theme, mode) take the value from the newer snapshot.
export function mergeSnapshots(
  local: Record<string, unknown>,
  incoming: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...local };

  for (const [key, value] of Object.entries(incoming)) {
    if (key === "m-subjects") {
      out[key] = mergeSubjects(
        (local[key] as unknown[]) || [],
        (value as unknown[]) || []
      );
    } else if (value !== undefined && value !== null && value !== "") {
      out[key] = value;
    }
  }
  return out;
}

interface AnySubject {
  id?: string;
  name?: string;
  chapters?: AnyChapter[];
}
interface AnyChapter {
  id?: string;
  name?: string;
  trackers?: AnyTracker[];
}
interface AnyTracker {
  id?: string;
  label?: string;
  done?: boolean;
  startedAt?: string | null;
  completedAt?: string | null;
}

function mergeSubjects(local: unknown[], incoming: unknown[]): unknown[] {
  const byId = new Map<string, AnySubject>();

  const keyOf = (s: AnySubject) =>
    s.id || `name:${(s.name || "").toLowerCase()}`;

  for (const raw of local as AnySubject[]) {
    byId.set(keyOf(raw), { ...raw, chapters: [...(raw.chapters || [])] });
  }

  for (const raw of incoming as AnySubject[]) {
    const key = keyOf(raw);
    const existing = byId.get(key);
    if (!existing) {
      byId.set(key, { ...raw, chapters: [...(raw.chapters || [])] });
      continue;
    }
    existing.chapters = mergeChapters(
      existing.chapters || [],
      raw.chapters || []
    );
  }

  return Array.from(byId.values());
}

function mergeChapters(local: AnyChapter[], incoming: AnyChapter[]): AnyChapter[] {
  const byId = new Map<string, AnyChapter>();
  const keyOf = (c: AnyChapter) =>
    c.id || `name:${(c.name || "").toLowerCase()}`;

  for (const raw of local) {
    byId.set(keyOf(raw), { ...raw, trackers: [...(raw.trackers || [])] });
  }

  for (const raw of incoming) {
    const key = keyOf(raw);
    const existing = byId.get(key);
    if (!existing) {
      byId.set(key, { ...raw, trackers: [...(raw.trackers || [])] });
      continue;
    }
    existing.trackers = mergeTrackers(
      existing.trackers || [],
      raw.trackers || []
    );
  }

  return Array.from(byId.values());
}

function mergeTrackers(local: AnyTracker[], incoming: AnyTracker[]): AnyTracker[] {
  const byId = new Map<string, AnyTracker>();
  const keyOf = (t: AnyTracker) =>
    t.id || `label:${(t.label || "").toLowerCase()}`;

  for (const raw of local) byId.set(keyOf(raw), { ...raw });

  for (const raw of incoming) {
    const key = keyOf(raw);
    const existing = byId.get(key);
    if (!existing) {
      byId.set(key, { ...raw });
      continue;
    }
    // A tracker is "done" if either device marked it done. Keep the earliest
    // start and the latest completion so timestamps aren't lost.
    const done = existing.done || raw.done;
    const startedAt = earliest(existing.startedAt, raw.startedAt);
    const completedAt = latest(existing.completedAt, raw.completedAt);
    byId.set(key, { ...existing, ...raw, done, startedAt, completedAt });
  }

  return Array.from(byId.values());
}

function earliest(a?: string | null, b?: string | null) {
  if (!a) return b ?? null;
  if (!b) return a;
  return new Date(a) < new Date(b) ? a : b;
}

function latest(a?: string | null, b?: string | null) {
  if (!a) return b ?? null;
  if (!b) return a;
  return new Date(a) > new Date(b) ? a : b;
}

export function describeSnapshot(snap: Snapshot): string {
  const subjects = (snap.data["m-subjects"] as unknown[]) || [];
  let chapters = 0;
  for (const s of subjects as AnySubject[]) chapters += (s.chapters || []).length;
  return `${subjects.length} subject${subjects.length === 1 ? "" : "s"}, ${chapters} chapter${
    chapters === 1 ? "" : "s"
  }`;
}