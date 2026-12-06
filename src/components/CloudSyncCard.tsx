import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  loadCloudConfig,
  saveCloudConfig,
  cloudPull,
  cloudPush,
  type CloudConfig,
} from "@/lib/cloud";
import { Cloud, CloudOff, CheckCircle2, AlertTriangle, RefreshCw } from "lucide-react";

interface CloudSyncCardProps {
  state: Record<string, unknown>;
  onPull: (data: Record<string, unknown>) => void;
}

export function CloudSyncCard({ state, onPull }: CloudSyncCardProps) {
  const [cfg, setCfg] = useState<CloudConfig | null>(null);
  const [url, setUrl] = useState("");
  const [key, setKey] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const existing = loadCloudConfig();
    if (existing) {
      setCfg(existing);
      setUrl(existing.url);
      setKey(existing.key);
    }
  }, []);

  async function connect() {
    if (!url.trim()) return;
    const next: CloudConfig = { url: url.trim(), key: key.trim() };
    setBusy(true);
    const ok = await cloudPush(next, state);
    setBusy(false);
    if (ok) {
      saveCloudConfig(next);
      setCfg(next);
      setStatus("Connected. This device will now sync automatically.");
    } else {
      setStatus("Couldn't reach that URL. Check it and try again.");
    }
  }

  async function syncNow() {
    if (!cfg) return;
    setBusy(true);
    const remote = await cloudPull(cfg);
    if (remote && typeof remote === "object") {
      onPull(remote as Record<string, unknown>);
      setStatus("Pulled the latest from the cloud.");
    } else {
      await cloudPush(cfg, state);
      setStatus("Pushed this device's data to the cloud.");
    }
    setBusy(false);
  }

  function disconnect() {
    saveCloudConfig(null);
    setCfg(null);
    setStatus("Disconnected. This device is local-only again.");
  }

  return (
    <Card className="rounded-2xl border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
            {cfg ? <Cloud className="h-4 w-4" /> : <CloudOff className="h-4 w-4" />}
          </span>
          Auto-sync across devices
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {cfg ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="gap-1 rounded-full">
                <CheckCircle2 className="h-3 w-3" /> Connected
              </Badge>
              <span className="truncate text-xs text-muted-foreground">{cfg.url}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Paste this same URL on your other device and both will stay in sync
              automatically. No more files.
            </p>
            <div className="flex gap-2">
              <Button className="gap-2" onClick={syncNow} disabled={busy}>
                <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} />
                Sync now
              </Button>
              <Button variant="ghost" className="text-muted-foreground" onClick={disconnect}>
                Disconnect
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Set this up once and your laptop and phone stay in sync on their own.
              Create a free JSON bin at{" "}
              <span className="font-medium text-foreground">jsonbin.io</span> (or
              npoint.io), copy its URL, and paste it below on both devices.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="cloud-url" className="text-xs">
                  Bin URL
                </Label>
                <Input
                  id="cloud-url"
                  placeholder="https://api.jsonbin.io/v3/b/..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="cloud-key" className="text-xs">
                  API key (if required)
                </Label>
                <Input
                  id="cloud-key"
                  placeholder="optional"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                />
              </div>
            </div>
            <Button className="gap-2" onClick={connect} disabled={busy || !url.trim()}>
              <Cloud className="h-4 w-4" />
              Connect this device
            </Button>
          </>
        )}

        {status && (
          <p className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs text-primary">
            <AlertTriangle className="h-3.5 w-3.5" />
            {status}
          </p>
        )}
      </CardContent>
    </Card>
  );
}