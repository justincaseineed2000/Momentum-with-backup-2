# Momentum — Study Companion

A study companion web app: clock, stopwatch, focus timer, goal countdown, subject/chapter tracker,
ambient music, colour themes, backup/restore, and optional Firebase cloud sync.

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui (Radix) · Firebase Firestore (optional)

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview
```

Requires Node 20+.

## Cloud sync (optional)

Without configuration the app stores everything in the browser's `localStorage`.
To sync across devices:

1. Create a Firebase project and a Firestore database.
2. Copy `.env.example` to `.env` and fill in your web-app config values.
3. Set Firestore security rules appropriate for your use. Note: data is keyed only by a user-chosen
   "sync code", so anyone who guesses a code can read/write that document. Use a long random code
   and do not store sensitive data.

## Deploy to GitHub Pages

The included workflow (`.github/workflows/deploy.yml`) builds and deploys on every push to `main`.

1. Repo **Settings → Pages → Source: GitHub Actions**.
2. (Optional) add the `VITE_FIREBASE_*` values as repository **Secrets**.

## Project layout

```
src/
  App.tsx, main.tsx, index.css
  components/      tab components + ui/ (shadcn primitives)
  lib/             themes, quotes, store, auth, firebase, sync, audio engine, CSV/Excel import
  hooks/           useLocalStorage
legacy/            old standalone HTML build, a code snippet, and unused files from earlier iterations
```
