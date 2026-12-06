import { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CloudSyncCard } from "@/components/CloudSyncCard";
import { downloadBackup, readBackupFile } from "@/lib/persist";
import {
  buildSnapshot,
  isSnapshot,
  mergeSnapshots,
  describeSnapshot,
  type Snapshot,
} from "@/lib/sync";
import {
  Database,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  Laptop,
  RefreshCw,
  Merge,
} from "lucide-react";

interface DataTabProps {
  state: Record<string, unknown>;
  onRestore: (state: Record<string, unknown>) => void;
  lastSaved: string | null;
}

function deviceName() {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return "Android phone";
  if (/iphone|ipad|ipod/i.test(ua)) return "iPhone / iPad";
  if (/mac/i.test(ua)) return "Mac";
  if (/win/i.test(ua)) return "Windows PC";
  if (/linux/i.test(ua)) return "Linux";
  return "This device";
}

export function DataTab({ state, onRestore, lastSaved }: DataTabProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(
    null
  );
  const [incoming, setIncoming] = useState<Snapshot | null>(null);

  function exportSnapshot() {
    const snap = buildSnapshot(state, deviceName());
    downloadBackup(snap, `momentum-${new Date().toISOString().slice(0, 10)}.json`);
    setMessage({
      kind: "ok",
      text: `Exported ${describeSnapshot(snap)}. Send this file to your other device.`,
    });
  }

  async function pickFile(file: File) {
    try {
      const parsed = await readBackupFile(file);
      if (!isSnapshot(parsed)) {
        setMessage({
          kind: "err",
          text: "That file isn't a Momentum export. Use the file from the Data tab.",
        });
        return;
      }
      setIncoming(parsed);
      setMessage(null);
    } catch {
      setMessage({ kind: "err", text: "Couldn't read that file." });
    }
  }

  function applyReplace() {
    if (!incoming) return;
    onRestore(incoming.data);
    setMessage({
      kind: "ok",
      text: `Replaced with ${describeSnapshot(incoming)} from ${incoming.device}.`,
    });
    setIncoming(null);
  }

  function applyMerge() {
    if (!incoming) return;
    const merged = mergeSnapshots(state, incoming.data);
    onRestore(merged);
    setMessage({
      kind: "ok",
      text: `Merged ${describeSnapshot(incoming)} from ${incoming.device}. Nothing was lost.`,
    });
    setIncoming(null);
  }

  return (
    <div className="space-y-6">
      <CloudSyncCard state={state} onPull={onRestore} />

      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <RefreshCw className="h-4 w-4 text-primary" />
            Or move data by hand (no setup)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            If you'd rather not set up cloud sync, export a file on one device and
            import it on the other. Works offline, no accounts.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="secondary" className="gap-1 rounded-full">
              <Laptop className="h-3 w-3" /> {deviceName()}
            </Badge>
            <span>→</span>
            <Badge variant="secondary" className="gap-1 rounded-full">
              <Smartphone className="h-3 w-3" /> other device
            </Badge>
            {lastSaved && (
              <span className="ml-auto">
                Last saved here: {new Date(lastSaved).toLocaleString()}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Download className="h-4 w-4 text-primary" />
              Export from this device
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full gap-2" onClick={exportSnapshot}>
              <Download className="h-4 w-4" />
              Export snapshot
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Upload className="h-4 w-4 text-primary" />
              Import on the other device
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void pickFile(f);
                e.target.value = "";
              }}
            />
            <Button
              variant="secondary"
              className="w-full gap-2"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              Choose snapshot file
            </Button>
          </CardContent>
        </Card>
      </div>

      {incoming && (
        <Card className="rounded-2xl border-primary/30 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">What should I do with this file?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm">
              <p className="font-medium">
                {describeSnapshot(incoming)} from {incoming.device}
              </p>
              <p className="text-xs text-muted-foreground">
                Exported {new Date(incoming.exportedAt).toLocaleString()}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                className="h-auto flex-col items-start gap-1 py-3 text-left"
                onClick={applyMerge}
              >
                <span className="flex items-center gap-2 font-medium">
                  <Merge className="h-4 w-4" />
                  Merge (recommended)
                </span>
                <span className="text-xs font-normal opacity-90">
                  Keep what's here and add the file's chapters.
                </span>
              </Button>
              <Button
                variant="secondary"
                className="h-auto flex-col items-start gap-1 py-3 text-left"
                onClick={applyReplace}
              >
                <span className="flex items-center gap-2 font-medium">
                  <RefreshCw className="h-4 w-4" />
                  Replace everything
                </span>
                <span className="text-xs font-normal opacity-90">
                  Wipe this device and use the file exactly.
                </span>
              </Button>
            </div>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => setIncoming(null)}
            >
              Cancel
            </Button>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Database className="h-4 w-4 text-primary" />
            How storage works here
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            Your data is saved automatically on this device and survives reloads,
            closing the tab, and switching apps.
          </p>
          <Separator />
          <p className="text-xs">
            With cloud sync connected, both devices share one copy and update on
            their own. Without it, use export/import to move data across.
          </p>
        </CardContent>
      </Card>

      {message && (
        <p
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            message.kind === "ok"
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {message.kind === "ok" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertTriangle className="h-4 w-4" />
          )}
          {message.text}
        </p>
      )}
    </div>
  );
}