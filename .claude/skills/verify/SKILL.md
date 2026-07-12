---
name: verify
description: Build and runtime-verify wu-cfb without a real Neon database
---

# Verifying wu-cfb

## Build (no DB required)

`npm ci && npm run build` must pass with `DATABASE_URL` unset. All four app
routes should report `◐ (Partial Prerender)` in the build summary — a `ƒ` or a
prerender error means data access leaked into build time.

## Run against a mock Neon

The app talks to Neon over its serverless HTTP API (`POST https://<host>/sql`),
which is easy to mock:

1. Self-signed cert:
   `openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 1 -nodes -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost"`
2. HTTPS server on `:443` answering `POST /sql` with
   `{command:"SELECT", rowCount, fields:[{name,dataTypeID}], rows:[[...]], rowAsArray:true}`.
   The driver sends `Neon-Array-Mode: true`, so `rows` are arrays of raw text
   values. Useful `dataTypeID`s: 23 int4, 25 text, 701 float8, 16 bool
   (`"t"`/`"f"`), 1184 timestamptz (`"2025-08-30 16:00:00+00"`).
3. Start the app:
   `env NODE_EXTRA_CA_CERTS=<bundle> DATABASE_URL=postgresql://u:p@localhost/db npx next start`
   — if the environment already sets `NODE_EXTRA_CA_CERTS`, concatenate that
   bundle with `cert.pem` into one file; only one file is honored.

## Flows worth driving

- All four pages render rows and the season badge (headless Chromium lives at
  `/opt/pw-browsers/chromium` on remote runners).
- `/upcoming`: Kickoff (ET) column formats timestamps in America/New_York;
  NULL `start_date`/`talent` render "—".
- Kill the mock, reload → pages keep serving from the hourly `use cache` data.
- Cold server with the mock down → error boundary ("Something went wrong" +
  Try again); bring the mock back, click Try again → data appears.

## Gotchas

- `pkill -f "next start"` matches your own wrapper shell in sandboxed
  environments and kills it (exit 144) — kill `next-server` by PID instead.
- The `use cache` data cache is in-memory per server process in `next start`;
  restarting the server clears it (useful for forcing the error path).
