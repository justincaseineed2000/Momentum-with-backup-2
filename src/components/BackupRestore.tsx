import { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Upload, Database, CheckCircle2, AlertTriangle } from "lucide-react";

interface BackupRestoreProps {
  getSnapshot: () => Record<string, unknown>;
  onRestore: (data: Record<string, unknown>) => void;
}

export function BackupRestore({ getSnapshot, onRestore }: BackupRestoreProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  function exportBackup() {
    try {
      const snapshot = getSnapshot();
      const keys = Object.keys(snapshot);
      const payload = JSON.stringify(
        {
          app: "momentum",
          version: 1,
          exportedAt: new Date().toISOString(),
          data: snapshot,
        },
        null,
        2
      );

      const stamp = new Date().toISOString().slice(0, 10);
      const filename = `momentum-backup-${stamp}.json`;

      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);

      setPreview(payload.slice(0, 400));
      setStatus({
        kind: "ok",
        text: `Downloaded ${filename} (${keys.length} sections, ${payload.length} bytes).`,
      });
    } catch {
      setStatus({ kind: "err", text: "Could not create the backup file." });
    }
  }

  function importBackup(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? "")) as {
          app?: string;
          data?: Record<string, unknown>;
        };
        const data = parsed?.data ?? (parsed as Record<string, unknown>);
        if (!data || typeof data !== "object") {
          setStatus({ kind: "err", text: "That file doesn't contain backup data." });
          return;
        }
        onRestore(data);
        setStatus({ kind: "ok", text: "Backup restored successfully." });
      } catch {
        setStatus({ kind: "err", text: "That file isn't valid JSON." });
      }
    };
    reader.onerror = () => setStatus({ kind: "err", text: "Could not read that file." });
    reader.readAsText(file);
  }

  return (
    <Card className="rounded-2xl shadow-sm lg:col-span-2">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Database className="h-4 w-4" />
          </span>
          Backup &amp; restore
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Save all your subjects, chapters, trackers, timers and settings to a single
          file — then load it on another device to keep everything in sync.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <Button className="h-11 gap-2 rounded-xl" onClick={exportBackup}>
            <Download className="h-4 w-4" />
            Export backup
          </Button>
          <Button
            variant="secondary"
            className="h-11 gap-2 rounded-xl"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            Import backup
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importBackup(f);
              e.target.value = "";
            }}
          />
        </div>

        {status && (
          <Badge
            variant="secondary"
            className={`w-fit gap-2 rounded-full px-3 py-1.5 ${
              status.kind === "ok"
                ? "border border-primary/20 bg-primary/10 text-primary"
                : "border border-destructive/30 bg-destructive/10 text-destructive"
            }`}
          >
            {status.kind === "ok" ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            {status.text}
          </Badge>
        )}

        {preview && (
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Backup preview
            </p>
            <pre className="max-h-40 overflow-auto rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
              {preview}
            </pre>
          </div>
        )}
      </CardContent>
    </Card>
  );
}