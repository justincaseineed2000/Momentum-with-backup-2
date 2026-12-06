export type TrackerKind = "classes" | "revision" | "practice" | "custom";

export type Tracker = {
  id: string;
  label: string;
  kind: TrackerKind;
  done: boolean;
  startedAt: number | null;
  completedAt: number | null;
};

export type Chapter = {
  id: string;
  name: string;
  trackers: Tracker[];
};

export type Subject = {
  id: string;
  name: string;
  color: string;
  chapters: Chapter[];
};

export type CustomTrackerDef = {
  id: string;
  label: string;
};

export type AppState = {
  name: string;
  subjects: Subject[];
  customTrackers: CustomTrackerDef[];
  theme: string;
  dark: boolean;
  musicTrackId: string | null;
  musicVolume: number;
  localTracks: { id: string; title: string; dataUrl: string }[];
};

export const DEFAULT_TRACKER_LABELS: { kind: TrackerKind; label: string }[] = [
  { kind: "classes", label: "Classes" },
  { kind: "revision", label: "Revision" },
  { kind: "practice", label: "Practice" },
];

export function uid(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function makeTrackers(custom: CustomTrackerDef[]): Tracker[] {
  const base: Tracker[] = DEFAULT_TRACKER_LABELS.map((t) => ({
    id: uid("trk"),
    label: t.label,
    kind: t.kind,
    done: false,
    startedAt: null,
    completedAt: null,
  }));
  const extra: Tracker[] = custom.map((c) => ({
    id: uid("trk"),
    label: c.label,
    kind: "custom",
    done: false,
    startedAt: null,
    completedAt: null,
  }));
  return [...base, ...extra];
}

export function createInitialState(): AppState {
  return {
    name: "",
    subjects: [],
    customTrackers: [],
    theme: "forest",
    dark: false,
    musicTrackId: null,
    musicVolume: 0.5,
    localTracks: [],
  };
}

export function subjectProgress(subject: Subject): number {
  const all = subject.chapters.flatMap((c) => c.trackers);
  if (all.length === 0) return 0;
  const done = all.filter((t) => t.done).length;
  return Math.round((done / all.length) * 100);
}

export function overallProgress(subjects: Subject[]): number {
  const all = subjects.flatMap((s) => s.chapters.flatMap((c) => c.trackers));
  if (all.length === 0) return 0;
  const done = all.filter((t) => t.done).length;
  return Math.round((done / all.length) * 100);
}

export function formatSpan(startedAt: number | null, completedAt: number | null): string {
  if (!startedAt) return "—";
  const end = completedAt ?? Date.now();
  const ms = Math.max(0, end - startedAt);
  const totalMin = Math.floor(ms / 60000);
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  parts.push(`${mins}m`);
  return parts.join(" ");
}

export function formatStamp(ts: number | null): string {
  if (!ts) return "—";
  return new Date(ts).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}