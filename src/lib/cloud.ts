// Optional cloud sync. If the user pastes a REST endpoint (any service that
// supports GET and PUT of a JSON blob, e.g. jsonbin.io or npoint.io), the app
// syncs automatically across devices. Without it, the app stays local-only.

export interface CloudConfig {
  url: string;
  key: string; // optional API key / secret for services that need one
}

const CONFIG_KEY = "momentum.cloud.config.v1";

export function loadCloudConfig(): CloudConfig | null {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    return raw ? (JSON.parse(raw) as CloudConfig) : null;
  } catch {
    return null;
  }
}

export function saveCloudConfig(cfg: CloudConfig | null) {
  try {
    if (!cfg) localStorage.removeItem(CONFIG_KEY);
    else localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    /* noop */
  }
}

function headers(cfg: CloudConfig): HeadersInit {
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (cfg.key) {
    // jsonbin.io style
    h["X-Master-Key"] = cfg.key;
    h["X-Bin-Meta"] = "false";
  }
  return h;
}

export async function cloudPull(cfg: CloudConfig): Promise<unknown | null> {
  try {
    const res = await fetch(cfg.url, { headers: headers(cfg), cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    // jsonbin returns { record: {...} } when meta is on; npoint returns the blob.
    if (json && typeof json === "object" && "record" in json) {
      return (json as { record: unknown }).record;
    }
    return json;
  } catch {
    return null;
  }
}

export async function cloudPush(cfg: CloudConfig, data: unknown): Promise<boolean> {
  try {
    const res = await fetch(cfg.url, {
      method: "PUT",
      headers: headers(cfg),
      body: JSON.stringify(data),
    });
    return res.ok;
  } catch {
    return false;
  }
}