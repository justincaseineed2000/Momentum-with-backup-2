import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { BackupRestore } from "@/components/BackupRestore";
import { THEMES, type ThemeId } from "@/lib/themes";
import { User, Palette, Sun, Moon, Check } from "lucide-react";

interface SettingsTabProps {
  name: string;
  onNameChange: (name: string) => void;
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  mode: "light" | "dark";
  onModeChange: (mode: "light" | "dark") => void;
  getSnapshot: () => Record<string, unknown>;
  onRestore: (data: Record<string, unknown>) => void;
}

export function SettingsTab({
  name,
  onNameChange,
  theme,
  onThemeChange,
  mode,
  onModeChange,
  getSnapshot,
  onRestore,
}: SettingsTabProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <User className="h-4 w-4" />
            </span>
            Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label htmlFor="profile-name" className="text-xs uppercase tracking-wide text-muted-foreground">
            Your name
          </Label>
          <Input
            id="profile-name"
            value={name}
            placeholder="Enter your name"
            onChange={(e) => onNameChange(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Used in your greeting and daily motivation.
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Sun className="h-4 w-4" />
            </span>
            Appearance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant={mode === "light" ? "default" : "outline"}
              className="gap-2"
              onClick={() => onModeChange("light")}
            >
              <Sun className="h-4 w-4" />
              Light
            </Button>
            <Button
              variant={mode === "dark" ? "default" : "outline"}
              className="gap-2"
              onClick={() => onModeChange("dark")}
            >
              <Moon className="h-4 w-4" />
              Dark
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl shadow-sm lg:col-span-2">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Palette className="h-4 w-4" />
            </span>
            Color theme
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {THEMES.map((t) => {
              const active = t.id === theme;
              return (
                <button
                  key={t.id}
                  onClick={() => onThemeChange(t.id)}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                    active
                      ? "border-primary bg-primary/10"
                      : "border-border bg-muted/30 hover:bg-muted/50"
                  }`}
                >
                  <span className="flex gap-1">
                    {t.swatches.map((c, i) => (
                      <span
                        key={i}
                        className="h-6 w-6 rounded-full ring-1 ring-black/10"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{t.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {t.description}
                    </span>
                  </span>
                  {active && <Check className="h-4 w-4 text-primary" />}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <BackupRestore getSnapshot={getSnapshot} onRestore={onRestore} />
    </div>
  );
}