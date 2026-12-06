export type Track = {
  id: string;
  title: string;
  artist: string;
  mood: string;
  durationSec: number;
  src: string;
};

// These tracks are generated in-browser (see src/lib/audioEngine.ts) so they are
// always audible with no network/CORS dependency. Each loop is 2-5 minutes long.
export const DEFAULT_TRACKS: Track[] = [
  { id: "t1", title: "Quiet Rain", artist: "Ambient Field", mood: "Calm", durationSec: 180, src: "engine:rain" },
  { id: "t2", title: "Soft Piano Drift", artist: "Nocturne Room", mood: "Focus", durationSec: 210, src: "engine:piano" },
  { id: "t3", title: "Forest Morning", artist: "Wildwood", mood: "Calm", durationSec: 240, src: "engine:forest" },
  { id: "t4", title: "Slow Waves", artist: "Coastal", mood: "Relax", durationSec: 165, src: "engine:waves" },
  { id: "t5", title: "Night Study", artist: "Lo-Fi Desk", mood: "Focus", durationSec: 195, src: "engine:lofi" },
  { id: "t6", title: "Gentle Keys", artist: "Nocturne Room", mood: "Calm", durationSec: 225, src: "engine:keys" },
  { id: "t7", title: "Deep Library", artist: "Ambient Field", mood: "Focus", durationSec: 255, src: "engine:library" },
  { id: "t8", title: "Warm Hearth", artist: "Wildwood", mood: "Relax", durationSec: 200, src: "engine:hearth" },
  { id: "t9", title: "Still Water", artist: "Coastal", mood: "Calm", durationSec: 175, src: "engine:water" },
  { id: "t10", title: "Midnight Pages", artist: "Lo-Fi Desk", mood: "Focus", durationSec: 230, src: "engine:midnight" },
  { id: "t11", title: "Soft Thunder", artist: "Ambient Field", mood: "Relax", durationSec: 190, src: "engine:thunder" },
  { id: "t12", title: "Paper & Ink", artist: "Nocturne Room", mood: "Focus", durationSec: 215, src: "engine:paper" },
  { id: "t13", title: "Dawn Light", artist: "Wildwood", mood: "Calm", durationSec: 245, src: "engine:dawn" },
  { id: "t14", title: "Low Tide", artist: "Coastal", mood: "Relax", durationSec: 160, src: "engine:tide" },
  { id: "t15", title: "Late Session", artist: "Lo-Fi Desk", mood: "Focus", durationSec: 205, src: "engine:late" },
];

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}