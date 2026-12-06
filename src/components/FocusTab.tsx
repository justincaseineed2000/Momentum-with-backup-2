import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Timer, Hourglass, Play, Pause, RotateCcw, Flag } from "lucide-react";

function formatStopwatch(ms: number) {
  const total = Math.floor(ms / 10);
  const cs = total % 100;
  const s = Math.floor(total / 100) % 60;
  const m = Math.floor(total / 6000) % 60;
  const h = Math.floor(total / 360000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

export function FocusTab() {
  const [swRunning, setSwRunning] = useState(false);
  const [swElapsed, setSwElapsed] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const swStart = useRef<number>(0);

  useEffect(() => {
    if (!swRunning) return;
    swStart.current = Date.now() - swElapsed;
    const id = setInterval(() => setSwElapsed(Date.now() - swStart.current), 30);
    return () => clearInterval(id);
  }, [swRunning]);

  const [timerMinutes, setTimerMinutes] = useLocalStorage<number>("m-timer-min", 25);
  const [timerRemaining, setTimerRemaining] = useState(timerMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerRemaining((r) => {
        if (r <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const timerPct = timerMinutes > 0 ? (timerRemaining / (timerMinutes * 60)) * 100 : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Timer className="h-4 w-4" />
            </span>
            Stopwatch
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-xl border border-border bg-muted/40 px-3 py-6 text-center font-mono text-4xl font-semibold tabular-nums">
            {formatStopwatch(swElapsed)}
          </div>
          <div className="flex gap-2">
            <Button className="flex-1 gap-2" onClick={() => setSwRunning((r) => !r)}>
              {swRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {swRunning ? "Pause" : "Start"}
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => setLaps((l) => [swElapsed, ...l])}
              disabled={swElapsed === 0}
            >
              <Flag className="h-4 w-4" />
              Lap
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => {
                setSwRunning(false);
                setSwElapsed(0);
                setLaps([]);
              }}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
          {laps.length > 0 ? (
            <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-border bg-muted/30 p-2">
              {laps.map((l, i) => (
                <div
                  key={i}
                  className="flex justify-between px-2 py-1 text-xs font-mono text-muted-foreground"
                >
                  <span>Lap {laps.length - i}</span>
                  <span className="tabular-nums">{formatStopwatch(l)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
              Laps will appear here.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Hourglass className="h-4 w-4" />
            </span>
            Timer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative overflow-hidden rounded-xl border border-border bg-muted/40 px-3 py-6 text-center">
            <div
              className="absolute inset-y-0 left-0 bg-primary/15 transition-all"
              style={{ width: `${timerPct}%` }}
            />
            <div className="relative font-mono text-4xl font-semibold tabular-nums">
              {String(Math.floor(timerRemaining / 60)).padStart(2, "0")}:
              {String(timerRemaining % 60).padStart(2, "0")}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="focus-timer-min" className="text-xs uppercase tracking-wide text-muted-foreground">
              Minutes
            </Label>
            <Input
              id="focus-timer-min"
              type="number"
              min={1}
              value={timerMinutes}
              onChange={(e) => {
                const v = Math.max(1, Number(e.target.value) || 1);
                setTimerMinutes(v);
                setTimerRunning(false);
                setTimerRemaining(v * 60);
              }}
            />
          </div>
          <div className="flex gap-2">
            <Button
              className="flex-1 gap-2"
              onClick={() => setTimerRunning((r) => !r)}
              disabled={timerRemaining === 0}
            >
              {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {timerRunning ? "Pause" : "Start"}
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => {
                setTimerRunning(false);
                setTimerRemaining(timerMinutes * 60);
              }}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}