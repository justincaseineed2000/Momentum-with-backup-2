import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppLogo } from "@/components/AppLogo";
import { Lock, User, KeyRound, LogOut, ShieldCheck, UserPlus } from "lucide-react";

export interface Account {
  userId: string;
  password: string;
}

interface AuthGateProps {
  account: Account | null;
  onSignIn: (account: Account) => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

type Mode = "signin" | "create";

export function AuthGate({ account, onSignIn, onSignOut, children }: AuthGateProps) {
  const [mode, setMode] = useState<Mode>("signin");
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (account) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="border-b border-border bg-muted/30">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              Signed in as{" "}
              <span className="font-medium text-foreground">{account.userId}</span>
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-muted-foreground hover:text-destructive"
              onClick={onSignOut}
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </Button>
          </div>
        </div>
        {children}
      </div>
    );
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setPassword("");
    setConfirm("");
  }

  function submit() {
    const u = userId.trim();
    if (u.length < 3) {
      setError("User ID must be at least 3 characters.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    if (mode === "create" && password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setError(null);
    onSignIn({ userId: u, password });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/15 via-background to-background px-4 py-10">
      <Card className="w-full max-w-md rounded-2xl border-primary/20 shadow-md">
        <CardHeader className="space-y-4 pb-3">
          <div className="flex items-center gap-3">
            <AppLogo size="lg" />
            <div>
              <CardTitle className="font-serif text-2xl font-bold">Momentum</CardTitle>
              <p className="text-sm text-muted-foreground">
                {mode === "signin"
                  ? "Sign in to your study space"
                  : "Create your study space"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
            <Button
              variant={mode === "signin" ? "default" : "ghost"}
              size="sm"
              className="gap-2 rounded-lg"
              onClick={() => switchMode("signin")}
            >
              <Lock className="h-3.5 w-3.5" />
              Sign in
            </Button>
            <Button
              variant={mode === "create" ? "default" : "ghost"}
              size="sm"
              className="gap-2 rounded-lg"
              onClick={() => switchMode("create")}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Create account
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="auth-user"
              className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground"
            >
              <User className="h-3.5 w-3.5" />
              User ID
            </Label>
            <Input
              id="auth-user"
              value={userId}
              placeholder="your-user-id"
              autoComplete="username"
              onChange={(e) => setUserId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="auth-pass"
              className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Password
            </Label>
            <Input
              id="auth-pass"
              type="password"
              value={password}
              placeholder="••••••••"
              autoComplete={mode === "create" ? "new-password" : "current-password"}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
          </div>

          {mode === "create" && (
            <div className="space-y-2">
              <Label
                htmlFor="auth-confirm"
                className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Confirm password
              </Label>
              <Input
                id="auth-confirm"
                type="password"
                value={confirm}
                placeholder="••••••••"
                autoComplete="new-password"
                onChange={(e) => setConfirm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
              />
            </div>
          )}

          {error && (
            <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}

          <Button className="w-full gap-2" onClick={submit}>
            {mode === "signin" ? (
              <>
                <Lock className="h-4 w-4" />
                Sign in
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Create account
              </>
            )}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Your account is stored on this device, so the same User ID and password
            open your study space on your phone too.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}