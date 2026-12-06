import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarClock } from "lucide-react";

interface CountdownCardProps {
  goalName: string;
  onGoalNameChange: (value: string) => void;
  targetDate: string;
  onTargetDateChange: (value: string) => void;
}

function diffParts(target: number) {
  const now = Date.now();
  const ms = target - now;
  const past = ms < 0;
  const abs = Math.abs(ms);
  const days = Math.floor(abs / 86400000);
  const hours = Math.floor((abs / 3600000) % 24);
  const minutes = Math.floor((abs / 60000) % 60);
  const seconds = Math.floor((abs / 1000) % 60);
  return { days, hours, minutes, seconds, past };
}

export function CountdownCard({
  goalName,
  onGoalNameChange,
  targetDate,
  onTargetDateChange,
}: CountdownCardProps) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const target = useMemo(() => {
    if (!targetDate) return null;
    const t = new Date(targetDate).getTime();
    return Number.isNaN(t) ? null : t;
  }, [targetDate]);

  const parts = useMemo(() => {
    if (target === null) return null;
    return diffParts(target);
  }, [target, now]);

  return (
    <Card className="rounded-2xl border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <CalendarClock className="h-4 w-4" />
          </span>
          Countdown
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="goal-name" className="text-xs uppercase tracking-wide text-muted-foreground">
            Goal name
          </Label>
          <Input
            id="goal-name"
            value={goalName}
            placeholder="e.g. Final exams"
            onChange={(e) => onGoalNameChange(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="goal-date" className="text-xs uppercase tracking-wide text-muted-foreground">
            Target date
          </Label>
          <Input
            id="goal-date"
            type="datetime-local"
            value={targetDate}
            onChange={(e) => onTargetDateChange(e.target.value)}
          />
        </div>

        {parts ? (
          <div className="space-y-3">
            {goalName.trim() && (
              <p className="text-sm font-medium text-primary">{goalName.trim()}</p>
            )}
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Days", value: parts.days },
                { label: "Hours", value: parts.hours },
                { label: "Minutes", value: parts.minutes },
                { label: "Seconds", value: parts.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-xl border border-border bg-background/70 px-3 py-3 text-center"
                >
                  <p className="font-mono text-2xl font-semibold tabular-nums text-primary">
                    {String(unit.value).padStart(2, "0")}
                  </p>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-muted-foreground">
              {parts.past ? "Time since target" : "Time remaining"}
            </p>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
            Pick a target date to start the countdown.
          </p>
        )}
      </CardContent>
    </Card>
  );
}