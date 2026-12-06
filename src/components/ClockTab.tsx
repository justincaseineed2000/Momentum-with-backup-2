import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CountdownCard } from "@/components/CountdownCard";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Clock } from "lucide-react";

function formatClock(d: Date) {
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function ClockTab() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const [goalName, setGoalName] = useLocalStorage<string>("m-goal-name", "");
  const [targetDate, setTargetDate] = useLocalStorage<string>("m-goal-date", "");

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card className="rounded-2xl border-border bg-gradient-to-br from-primary/10 via-card to-card shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Clock className="h-4 w-4" />
              </span>
              Current Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-serif text-5xl font-bold tabular-nums tracking-tight text-primary sm:text-6xl">
              {formatClock(now)}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {now.toLocaleDateString([], {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Today at a glance</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Hour</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-primary">
                {String(now.getHours()).padStart(2, "0")}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Minute</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-primary">
                {String(now.getMinutes()).padStart(2, "0")}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 px-4 py-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Second</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-primary">
                {String(now.getSeconds()).padStart(2, "0")}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1">
        <CountdownCard
          goalName={goalName}
          onGoalNameChange={setGoalName}
          targetDate={targetDate}
          onTargetDateChange={setTargetDate}
        />
      </div>
    </div>
  );
}