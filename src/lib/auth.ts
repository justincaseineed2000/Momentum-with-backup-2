import type { AppState } from "@/lib/store";

const USERS_KEY = "studyflow.users.v1";
const SESSION_KEY = "studyflow.session.v1";

export type StoredUser = {
  username: string;
  passwordHash: string;
  createdAt: number;
  state: AppState | null;
};

type UserMap = Record<string, StoredUser>;

function readUsers(): UserMap {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as UserMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeUsers(users: UserMap) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    /* storage full or unavailable */
  }
}

// Lightweight, dependency-free hash. Not cryptographic security — it only keeps
// the raw password out of localStorage for a local-only study app.
export function hashPassword(password: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x1000193;
  for (let i = 0; i < password.length; i++) {
    const c = password.charCodeAt(i);
    h1 = (h1 ^ c) >>> 0;
    h1 = Math.imul(h1, 16777619) >>> 0;
    h2 = (h2 + Math.imul(c + i, 2654435761)) >>> 0;
  }
  return `${h1.toString(16)}${h2.toString(16)}`;
}

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function userExists(username: string): boolean {
  return Boolean(readUsers()[normalizeUsername(username)]);
}

export function registerUser(username: string, password: string): { ok: boolean; error?: string } {
  const key = normalizeUsername(username);
  if (key.length < 3) return { ok: false, error: "Username must be at least 3 characters." };
  if (password.length < 4) return { ok: false, error: "Password must be at least 4 characters." };
  const users = readUsers();
  if (users[key]) return { ok: false, error: "That username is already taken." };
  users[key] = {
    username: username.trim(),
    passwordHash: hashPassword(password),
    createdAt: Date.now(),
    state: null,
  };
  writeUsers(users);
  return { ok: true };
}

export function loginUser(username: string, password: string): { ok: boolean; error?: string } {
  const key = normalizeUsername(username);
  const users = readUsers();
  const user = users[key];
  if (!user) return { ok: false, error: "No account found with that username." };
  if (user.passwordHash !== hashPassword(password)) return { ok: false, error: "Incorrect password." };
  return { ok: true };
}

export function setSession(username: string) {
  try {
    localStorage.setItem(SESSION_KEY, normalizeUsername(username));
  } catch {
    /* noop */
  }
}

export function getSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* noop */
  }
}

export function loadUserState(username: string): AppState | null {
  const user = readUsers()[normalizeUsername(username)];
  return user?.state ?? null;
}

export function saveUserState(username: string, state: AppState) {
  const key = normalizeUsername(username);
  const users = readUsers();
  const user = users[key];
  if (!user) return;
  user.state = state;
  writeUsers(users);
}

export function getDisplayName(username: string): string {
  const user = readUsers()[normalizeUsername(username)];
  return user?.username ?? username;
}