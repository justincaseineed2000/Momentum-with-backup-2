import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  getSyncCode,
  setSyncCode,
  isFirebaseConfigured,
  loadState,
  saveState,
} from "@/lib/persist";
import { Cloud, CloudOff, RefreshCw, Check } from "lucide-react";

export function SyncSettings() {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "syncing" | "done" | "error">("idle");
  const configured = isFirebaseConfigured();

  useEffect(() => {
    setCode(getSyncCode());
  }, []);

  async function connect() {
    const trimmed = code.trim();
    if (!trimmed) return;
    setStatus("syncing");
    setSyncCode(trimmed);
    try {
      const remote = await loadState();
      if (remote) await saveState(remote);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  async function disconnect() {
    setSyncCode("");
    setStatus("idle");
  }

  return (
    <Card className="rounded-2xl shadow-sm lg:col-span-2">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
            {configured ? <Cloud className="h-4 w-4" /> : <CloudOff className="h-4 w-4" />}
          </span>
          Sync across devices
          {configured ? (
            <Badge variant="secondary" className="ml-1 rounded-full text-xs">
              Firebase ready
            </Badge>
          ) : (
            <Badge variant="secondary" className="ml-1 rounded-full text-xs">
              Not configured
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!configured && (
          <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
            Add your Firebase keys as environment variables
            (<code className="font-mono">VITE_FIREBASE_API_KEY</code>,{" "}
            <code className="font-mono">VITE_FIREBASE_PROJECT_ID</code>,{" "}
            <code className="font-mono">VITE_FIREBASE_APP_ID</code>) and redeploy.
            Until then, data stays on this device only.
          </p>
        )}

        <div className="space-y-2">
          <Label htmlFor="sync-code" className="text-sm">
            Sync code
          </Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id="sync-code"
              value={code}
              placeholder="e.g. aria-study-2024"
              onChange={(e) => setCode(e.target.value)}
              className="h-11 text-base"
            />
            <Button
              onClick={connect}
              disabled={!configured || !code.trim() || status === "syncing"}
              className="h-11 shrink-0 gap-2 rounded-xl"
            >
              {status === "syncing" ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : status === "done" ? (
                <Check className="h-4 w-4" />
              ) : (
                <Cloud className="h-4 w-4" />
              )}
              {status === "done" ? "Connected" : "Connect"}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Enter the <strong>same code</strong> on your laptop and phone. Your
            subjects, chapters and progress then stay in sync automatically.
          </p>
        </div>

        {getSyncCode() && (
          <Button
            variant="secondary"
            onClick={disconnect}
            className="h-11 rounded-xl"
          >
            Disconnect this device
          </Button>
        )}
      </CardContent>
    </Card>
  );
}