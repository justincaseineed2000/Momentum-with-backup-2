import { useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import {
  BookOpen,
  Plus,
  Trash2,
  Upload,
  Play,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronRight,
  Pencil,
  Check,
  X,
} from "lucide-react";

export interface Tracker {
  id: string;
  label: string;
  done: boolean;
  startedAt: string | null;
  completedAt: string | null;
}

export interface Chapter {
  id: string;
  name: string;
  trackers: Tracker[];
}

export interface Subject {
  id: string;
  name: string;
  chapters: Chapter[];
}

const DEFAULT_TRACKERS = ["Class", "Revision", "Practice"];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function makeTrackers(labels: string[]): Tracker[] {
  return labels.map((label) => ({
    id: uid(),
    label,
    done: false,
    startedAt: null,
    completedAt: null,
  }));
}

function durationLabel(start: string | null, end: string | null) {
  if (!start) return null;
  const s = new Date(start).getTime();
  const e = end ? new Date(end).getTime() : Date.now();
  const ms = Math.max(0, e - s);
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms / 3600000) % 24);
  const mins = Math.floor((ms / 60000) % 60);
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  parts.push(`${mins}m`);
  return parts.join(" ");
}

function stamp(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toLocalInput(value: string | null) {
  if (!value) return "";
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function fromLocalInput(value: string) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

export function StudyTrackerTab() {
  const [subjects, setSubjects] = useLocalStorage<Subject[]>("m-subjects", []);
  const [newSubject, setNewSubject] = useState("");
  const [newChapterBySubject, setNewChapterBySubject] = useState<Record<string, string>>({});
  const [customTrackerByChapter, setCustomTrackerByChapter] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [editingTracker, setEditingTracker] = useState<string | null>(null);
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const totals = useMemo(() => {
    let done = 0;
    let total = 0;
    for (const s of subjects) {
      for (const c of s.chapters) {
        for (const t of c.trackers) {
          total += 1;
          if (t.done) done += 1;
        }
      }
    }
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }, [subjects]);

  function subjectPct(s: Subject) {
    let done = 0;
    let total = 0;
    for (const c of s.chapters) {
      for (const t of c.trackers) {
        total += 1;
        if (t.done) done += 1;
      }
    }
    return total ? Math.round((done / total) * 100) : 0;
  }

  function addSubject() {
    const name = newSubject.trim();
    if (!name) return;
    setSubjects((prev) => [...prev, { id: uid(), name, chapters: [] }]);
    setNewSubject("");
  }

  function addChapter(subjectId: string) {
    const name = (newChapterBySubject[subjectId] || "").trim();
    if (!name) return;
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              chapters: [
                ...s.chapters,
                { id: uid(), name, trackers: makeTrackers(DEFAULT_TRACKERS) },
              ],
            }
          : s
      )
    );
    setNewChapterBySubject((p) => ({ ...p, [subjectId]: "" }));
  }

  function addCustomTracker(chapterId: string) {
    const label = (customTrackerByChapter[chapterId] || "").trim();
    if (!label) return;
    setSubjects((prev) =>
      prev.map((s) => ({
        ...s,
        chapters: s.chapters.map((c) =>
          c.id === chapterId
            ? {
                ...c,
                trackers: [
                  ...c.trackers,
                  { id: uid(), label, done: false, startedAt: null, completedAt: null },
                ],
              }
            : c
        ),
      }))
    );
    setCustomTrackerByChapter((p) => ({ ...p, [chapterId]: "" }));
  }

  function toggleTracker(subjectId: string, chapterId: string, trackerId: string) {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id !== subjectId
          ? s
          : {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id !== chapterId
                  ? c
                  : {
                      ...c,
                      trackers: c.trackers.map((t) => {
                        if (t.id !== trackerId) return t;
                        const now = new Date().toISOString();
                        if (!t.done) {
                          return {
                            ...t,
                            done: true,
                            startedAt: t.startedAt ?? now,
                            completedAt: now,
                          };
                        }
                        return { ...t, done: false, completedAt: null };
                      }),
                    },
              ),
            }
      )
    );
  }

  function startTracker(subjectId: string, chapterId: string, trackerId: string) {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id !== subjectId
          ? s
          : {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id !== chapterId
                  ? c
                  : {
                      ...c,
                      trackers: c.trackers.map((t) =>
                        t.id === trackerId && !t.startedAt
                          ? { ...t, startedAt: new Date().toISOString() }
                          : t
                      ),
                    },
              ),
            }
      )
    );
  }

  function updateTrackerTimes(
    subjectId: string,
    chapterId: string,
    trackerId: string,
    startedAt: string | null,
    completedAt: string | null
  ) {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id !== subjectId
          ? s
          : {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id !== chapterId
                  ? c
                  : {
                      ...c,
                      trackers: c.trackers.map((t) =>
                        t.id === trackerId
                          ? {
                              ...t,
                              startedAt,
                              completedAt,
                              done: completedAt ? true : t.done,
                            }
                          : t
                      ),
                    },
              ),
            }
      )
    );
  }

  function beginEdit(tracker: Tracker) {
    setEditingTracker(tracker.id);
    setEditStart(toLocalInput(tracker.startedAt));
    setEditEnd(toLocalInput(tracker.completedAt));
  }

  function saveEdit(subjectId: string, chapterId: string, trackerId: string) {
    updateTrackerTimes(
      subjectId,
      chapterId,
      trackerId,
      fromLocalInput(editStart),
      fromLocalInput(editEnd)
    );
    setEditingTracker(null);
  }

  function removeTracker(subjectId: string, chapterId: string, trackerId: string) {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id !== subjectId
          ? s
          : {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id !== chapterId
                  ? c
                  : { ...c, trackers: c.trackers.filter((t) => t.id !== trackerId) },
              ),
            }
      )
    );
  }

  function removeChapter(subjectId: string, chapterId: string) {
    setSubjects((prev) =>
      prev.map((s) =>
        s.id !== subjectId
          ? s
          : { ...s, chapters: s.chapters.filter((c) => c.id !== chapterId) }
      )
    );
  }

  function removeSubject(subjectId: string) {
    setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
  }

  function handleImport(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const rows = text
        .split(/\r?\n/)
        .map((r) => r.trim())
        .filter(Boolean);
      if (rows.length === 0) return;

      const parsed: { subject: string; chapter: string }[] = [];
      const first = rows[0].toLowerCase();
      const hasHeader = first.includes("subject") || first.includes("chapter");
      const body = hasHeader ? rows.slice(1) : rows;

      for (const row of body) {
        const cells = row.split(/[,\t;]/).map((c) => c.trim().replace(/^"|"$/g, ""));
        if (cells.length === 1) {
          parsed.push({ subject: "Imported", chapter: cells[0] });
        } else {
          parsed.push({ subject: cells[0] || "Imported", chapter: cells[1] });
        }
      }

      setSubjects((prev) => {
        const next = [...prev];
        for (const item of parsed) {
          if (!item.chapter) continue;
          let subject = next.find(
            (s) => s.name.toLowerCase() === item.subject.toLowerCase()
          );
          if (!subject) {
            subject = { id: uid(), name: item.subject, chapters: [] };
            next.push(subject);
          }
          if (
            !subject.chapters.some(
              (c) => c.name.toLowerCase() === item.chapter.toLowerCase()
            )
          ) {
            subject.chapters.push({
              id: uid(),
              name: item.chapter,
              trackers: makeTrackers(DEFAULT_TRACKERS),
            });
          }
        }
        return next;
      });
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card shadow-sm">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Overall progress
            </p>
            <p className="font-serif text-4xl font-bold text-primary">{totals.pct}%</p>
            <p className="text-sm text-muted-foreground">
              {totals.done} of {totals.total} tasks complete
            </p>
          </div>
          <div className="w-full sm:max-w-sm">
            <Progress value={totals.pct} className="h-3" />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Add subject</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Input
              placeholder="e.g. Physics"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSubject()}
            />
            <Button onClick={addSubject} className="gap-2">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Import chapters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xs text-muted-foreground">
              CSV / TSV with columns: Subject, Chapter
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.tsv,.txt"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImport(f);
                e.target.value = "";
              }}
            />
            <Button
              variant="secondary"
              className="w-full gap-2"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              Choose file
            </Button>
          </CardContent>
        </Card>
      </div>

      {subjects.length === 0 ? (
        <Card className="rounded-2xl border-dashed shadow-sm">
          <CardContent className="flex flex-col items-center gap-2 p-10 text-center">
            <BookOpen className="h-8 w-8 text-muted-foreground" />
            <p className="font-medium">No subjects yet</p>
            <p className="text-sm text-muted-foreground">
              Add a subject above or import a chapter list to get started.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {subjects.map((subject) => {
            const pct = subjectPct(subject);
            return (
              <Card key={subject.id} className="rounded-2xl shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
                  <div className="min-w-0">
                    <CardTitle className="truncate text-lg">{subject.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {subject.chapters.length} chapter
                      {subject.chapters.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary">{pct}%</Badge>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => removeSubject(subject.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Progress value={pct} className="h-2" />

                  <div className="flex gap-2">
                    <Input
                      placeholder="New chapter name"
                      value={newChapterBySubject[subject.id] || ""}
                      onChange={(e) =>
                        setNewChapterBySubject((p) => ({
                          ...p,
                          [subject.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => e.key === "Enter" && addChapter(subject.id)}
                    />
                    <Button
                      variant="secondary"
                      className="gap-2"
                      onClick={() => addChapter(subject.id)}
                    >
                      <Plus className="h-4 w-4" />
                      Chapter
                    </Button>
                  </div>

                  {subject.chapters.map((chapter) => {
                    const isOpen = !!expanded[chapter.id];
                    return (
                      <div
                        key={chapter.id}
                        className="overflow-hidden rounded-xl border border-border bg-muted/30"
                      >
                        <button
                          className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-muted/60"
                          onClick={() =>
                            setExpanded((p) => ({ ...p, [chapter.id]: !p[chapter.id] }))
                          }
                        >
                          <span className="flex items-center gap-2">
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            )}
                            <span className="text-sm font-medium">{chapter.name}</span>
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {chapter.trackers.filter((t) => t.done).length}/
                            {chapter.trackers.length}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="space-y-3 border-t border-border px-4 py-3">
                            {chapter.trackers.map((tracker) => (
                              <div
                                key={tracker.id}
                                className="rounded-lg border border-border bg-background p-3"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    {tracker.done ? (
                                      <CheckCircle2 className="h-4 w-4 text-primary" />
                                    ) : (
                                      <Clock className="h-4 w-4 text-muted-foreground" />
                                    )}
                                    <span className="text-sm font-medium">
                                      {tracker.label}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    {!tracker.startedAt && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="gap-1"
                                        onClick={() =>
                                          startTracker(subject.id, chapter.id, tracker.id)
                                        }
                                      >
                                        <Play className="h-3 w-3" />
                                        Start
                                      </Button>
                                    )}
                                    <Button
                                      size="sm"
                                      variant={tracker.done ? "secondary" : "default"}
                                      onClick={() =>
                                        toggleTracker(subject.id, chapter.id, tracker.id)
                                      }
                                    >
                                      {tracker.done ? "Undo" : "Complete"}
                                    </Button>
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                                      onClick={() =>
                                        editingTracker === tracker.id
                                          ? setEditingTracker(null)
                                          : beginEdit(tracker)
                                      }
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                      onClick={() =>
                                        removeTracker(subject.id, chapter.id, tracker.id)
                                      }
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                  </div>
                                </div>

                                {editingTracker === tracker.id ? (
                                  <div className="mt-3 space-y-2 rounded-md border border-primary/30 bg-primary/5 p-3">
                                    <div className="grid gap-2 sm:grid-cols-2">
                                      <label className="space-y-1">
                                        <span className="text-xs text-muted-foreground">
                                          Started
                                        </span>
                                        <Input
                                          type="datetime-local"
                                          value={editStart}
                                          onChange={(e) => setEditStart(e.target.value)}
                                        />
                                      </label>
                                      <label className="space-y-1">
                                        <span className="text-xs text-muted-foreground">
                                          Completed
                                        </span>
                                        <Input
                                          type="datetime-local"
                                          value={editEnd}
                                          onChange={(e) => setEditEnd(e.target.value)}
                                        />
                                      </label>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs text-muted-foreground">
                                        Duration:{" "}
                                        {durationLabel(
                                          fromLocalInput(editStart),
                                          fromLocalInput(editEnd)
                                        ) ?? "—"}
                                      </span>
                                      <div className="flex gap-2">
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          className="gap-1"
                                          onClick={() => setEditingTracker(null)}
                                        >
                                          <X className="h-3.5 w-3.5" />
                                          Cancel
                                        </Button>
                                        <Button
                                          size="sm"
                                          className="gap-1"
                                          onClick={() =>
                                            saveEdit(subject.id, chapter.id, tracker.id)
                                          }
                                        >
                                          <Check className="h-3.5 w-3.5" />
                                          Save
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="mt-2 grid gap-1 text-xs text-muted-foreground sm:grid-cols-3">
                                    <span>Started: {stamp(tracker.startedAt)}</span>
                                    <span>Completed: {stamp(tracker.completedAt)}</span>
                                    <span className="font-medium text-foreground">
                                      Duration:{" "}
                                      {durationLabel(
                                        tracker.startedAt,
                                        tracker.completedAt
                                      ) ?? "—"}
                                    </span>
                                  </div>
                                )}
                              </div>
                            ))}

                            <div className="flex gap-2">
                              <Input
                                placeholder="Custom tracker (e.g. Mock test)"
                                value={customTrackerByChapter[chapter.id] || ""}
                                onChange={(e) =>
                                  setCustomTrackerByChapter((p) => ({
                                    ...p,
                                    [chapter.id]: e.target.value,
                                  }))
                                }
                                onKeyDown={(e) =>
                                  e.key === "Enter" && addCustomTracker(chapter.id)
                                }
                              />
                              <Button
                                variant="secondary"
                                className="gap-2"
                                onClick={() => addCustomTracker(chapter.id)}
                              >
                                <Plus className="h-4 w-4" />
                                Tracker
                              </Button>
                              <Button
                                variant="ghost"
                                className="gap-2 text-muted-foreground hover:text-destructive"
                                onClick={() => removeChapter(subject.id, chapter.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}