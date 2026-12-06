import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Music, Play, Pause, Upload, Volume2, Trash2 } from "lucide-react";

interface Track {
  id: string;
  title: string;
  src: string;
  local?: boolean;
}

const DEFAULT_TRACKS: Track[] = [
  { id: "t1", title: "Rain on Window", src: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3" },
  { id: "t2", title: "Soft Piano Drift", src: "https://cdn.pixabay.com/download/audio/2021/11/25/audio_00fa5593f3.mp3" },
  { id: "t3", title: "Calm Waves", src: "https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0c6ff1bab.mp3" },
  { id: "t4", title: "Forest Ambience", src: "https://cdn.pixabay.com/download/audio/2022/03/10/audio_2e5c2b1c1b.mp3" },
  { id: "t5", title: "Deep Focus", src: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3" },
  { id: "t6", title: "Night Study", src: "https://cdn.pixabay.com/download/audio/2022/02/07/audio_2c0c8f0b1f.mp3" },
  { id: "t7", title: "Gentle Strings", src: "https://cdn.pixabay.com/download/audio/2021/09/06/audio_2a5f3e0c1a.mp3" },
  { id: "t8", title: "Lofi Beats", src: "https://cdn.pixabay.com/download/audio/2022/04/27/audio_1b3c4d5e6f.mp3" },
  { id: "t9", title: "Morning Light", src: "https://cdn.pixabay.com/download/audio/2022/06/07/audio_3f2e1d0c9b.mp3" },
  { id: "t10", title: "Quiet Library", src: "https://cdn.pixabay.com/download/audio/2022/07/12/audio_4a5b6c7d8e.mp3" },
  { id: "t11", title: "Slow Guitar", src: "https://cdn.pixabay.com/download/audio/2022/08/20/audio_5b6c7d8e9f.mp3" },
  { id: "t12", title: "Zen Garden", src: "https://cdn.pixabay.com/download/audio/2022/09/14/audio_6c7d8e9f0a.mp3" },
  { id: "t13", title: "Ambient Space", src: "https://cdn.pixabay.com/download/audio/2022/10/03/audio_7d8e9f0a1b.mp3" },
  { id: "t14", title: "Soft Chimes", src: "https://cdn.pixabay.com/download/audio/2022/11/11/audio_8e9f0a1b2c.mp3" },
  { id: "t15", title: "Evening Calm", src: "https://cdn.pixabay.com/download/audio/2022/12/01/audio_9f0a1b2c3d.mp3" },
];

export function MusicTab() {
  const [localTracks, setLocalTracks] = useState<Track[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(60);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const allTracks = [...DEFAULT_TRACKS, ...localTracks];
  const current = allTracks.find((t) => t.id === currentId) || null;

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (playing && current) {
      audioRef.current.play().catch(() => setPlaying(false));
    } else {
      audioRef.current.pause();
    }
  }, [playing, currentId]);

  function selectTrack(track: Track) {
    if (currentId === track.id) {
      setPlaying((p) => !p);
      return;
    }
    setCurrentId(track.id);
    setPlaying(true);
  }

  function handleFiles(files: FileList | null) {
    if (!files) return;
    const added: Track[] = [];
    Array.from(files).forEach((f) => {
      added.push({
        id: Math.random().toString(36).slice(2, 10),
        title: f.name.replace(/\.[^.]+$/, ""),
        src: URL.createObjectURL(f),
        local: true,
      });
    });
    setLocalTracks((prev) => [...prev, ...added]);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Music className="h-4 w-4" />
              </span>
              Focus Music
            </CardTitle>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              Add local music
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="audio/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </CardHeader>
          <CardContent className="space-y-2">
            {allTracks.map((track) => {
              const isCurrent = currentId === track.id;
              return (
                <div
                  key={track.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                    isCurrent
                      ? "border-primary/40 bg-primary/10"
                      : "border-border bg-muted/30 hover:bg-muted/50"
                  }`}
                >
                  <button
                    className="flex flex-1 items-center gap-3 text-left"
                    onClick={() => selectTrack(track)}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        isCurrent ? "bg-primary text-primary-foreground" : "bg-background text-primary"
                      }`}
                    >
                      {isCurrent && playing ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </span>
                    <span className="text-sm font-medium">{track.title}</span>
                    {track.local && (
                      <Badge variant="secondary" className="rounded-full text-xs">
                        Local
                      </Badge>
                    )}
                  </button>
                  {track.local && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        setLocalTracks((prev) => prev.filter((t) => t.id !== track.id))
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1">
        <Card className="sticky top-6 rounded-2xl border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Now playing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border bg-background/70 px-4 py-6 text-center">
              <p className="font-serif text-xl font-semibold">
                {current ? current.title : "Nothing selected"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {current ? (playing ? "Playing" : "Paused") : "Pick a track to begin"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Volume2 className="h-4 w-4 text-muted-foreground" />
              <Slider
                value={[volume]}
                max={100}
                step={1}
                onValueChange={(v) => setVolume(v[0])}
              />
              <span className="w-8 text-right text-xs tabular-nums text-muted-foreground">
                {volume}
              </span>
            </div>

            <Button
              className="w-full gap-2"
              disabled={!current}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {playing ? "Pause" : "Play"}
            </Button>

            {current && (
              <audio
                ref={audioRef}
                src={current.src}
                loop
                onEnded={() => setPlaying(false)}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}