export interface TrackerState {
  done: boolean;
  startedAt: string | null;
  completedAt: string | null;
}

export interface Chapter {
  id: string;
  title: string;
  trackers: Record<string, TrackerState>;
}

export interface Subject {
  id: string;
  name: string;
  chapters: Chapter[];
}