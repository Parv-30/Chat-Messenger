# Secure Couple Chat — Design Spec

Date: 2026-08-27
Status: Approved for planning

## Context

Two partners want a private messaging app only they can read, accessible
as a normal website from both laptop and phone. The primary threat model
is **casual/physical discovery by family (parents)** — someone picking up
an unlocked or logged-in device, not a nation-state or network-level
adversary. Because of that threat model, the design prioritizes:

- **Plausible deniability**: the app must not look like a secret chat app.
  Each partner has two passwords — one opens a convincing decoy app
  (a notes app), the other opens the real chat. There must be no visible
  hint from the decoy state that a hidden mode exists.
- **Zero-knowledge server**: even though hosting is free-tier third-party
  (Supabase/Vercel), the server should never be able to read message
  content — only ciphertext. This protects against provider-side
  snooping/breaches, not just parents.
- **Quick escape**: a panic key instantly swaps back to the decoy UI.
- **A believable, modern chat experience**: emoji, reactions, GIF search,
  photo/video sending — this needs to feel like a real couple's chat app,
  not a bare-bones crypto tool.

This spec covers the first build: pairing, auth, encrypted messaging,
media, decoy app, and responsive UI. Out of scope for v1: multi-device
sync beyond "log in again with your password on any device," group
chats (this is strictly a 2-person app), and self-destructing messages
(explicitly deferred — not selected in requirements gathering).

## Goals / Success Criteria

- Two people can each independently log in with their own password on
  phone or laptop and land in either the decoy notes app or the real
  chat, depending on which of their two passwords they typed.
- Real chat messages, reactions, and media are encrypted client-side;
  Supabase never stores plaintext.
- A glance at the decoy app (or a dump of the database) gives no
  indication a "real" mode exists.
- Messages, reactions, and media appear near-instantly on the other
  device via Supabase Realtime.
- A panic key/shortcut instantly hides the real chat and shows the decoy
  app, clearing decrypted data from memory.
- Fully responsive: usable one-handed on a phone, and a comfortable
  wider layout on desktop/laptop.

## Non-goals

- Defending against a forensic device-image analysis of a device where
  the real password was recently used and RAM/swap is inspected live.
- Defending against keyloggers or already-compromised devices.
- Multi-party (>2 person) chats.
- Native mobile apps (this is a responsive website / installable PWA,
  not App Store/Play Store apps).

## Architecture Overview

**Stack:** Next.js (React, App Router) frontend deployed on Vercel free
tier. Supabase (Postgres + Realtime + Storage) as backend, free tier.

**Zero-knowledge principle:** Supabase stores only:
1. Two indistinguishable password-verifier records per person (decoy +
   real) — same schema/shape/timing so a DB dump can't tell them apart.
2. Encrypted message rows (ciphertext + nonce only).
3. Encrypted media blobs in Storage.
4. Decoy app's plain notes content (this data is intentionally NOT
   sensitive — it's the cover story).

The server never sees the pairing secret, any derived encryption key, or
plaintext message/media content.

**High-level flow:**
1. Both partners visit the same deployed URL (bookmarked, no
   distinguishing name/icon — see UI section).
2. Each person enters their own username + password. The app cannot tell
   in advance which of the two passwords was typed — it verifies against
   both stored verifiers for that user and routes accordingly:
   real-password match → real chat unlocks; decoy-password match →
   decoy notes app shows.
3. First-time real-chat setup (once per couple): Partner A generates a
   random pairing secret (shown as a readable word-phrase), relays it to
   Partner B **out-of-band** (voice call/in person — never through this
   app or any chat app). Both partners independently enter their own
   real password + this pairing secret during their personal first-time
   real-chat setup. This derives a shared symmetric room key on each
   client without the secret ever touching the network.
4. Real messages/media are encrypted client-side before send; Supabase
   Realtime pushes new rows instantly; recipient decrypts client-side.
5. Panic key instantly swaps visible UI to decoy and wipes in-memory
   decrypted state. Same happens automatically after N minutes idle.

## Key Derivation & Encryption

- **KDF:** Argon2id (memory-hard), run client-side (WASM), input =
  `realPassword + pairingSecret + fixed-per-user salt`. Both partners
  derive the identical room key without transmitting the pairing secret.
- **Pairing secret:** random 128-bit value, encoded as a short
  word-phrase (BIP39-style wordlist) for easy verbal/text relay.
  Used only transiently at setup time; never persisted anywhere,
  client or server.
- **Password verifiers:** each of a person's two passwords (decoy,
  real) is hashed independently (Argon2id) into a verifier record.
  Both records have identical shape/fields/timing behavior so neither
  the UI nor a DB dump can distinguish "this is the real one."
- **Message encryption:** AES-256-GCM, random 96-bit nonce per message,
  encrypted client-side. Stored row: `{id, sender_ref, ciphertext,
  nonce, media_ref?, created_at}`. `sender_ref` is a pairwise
  pseudonymous id (not username/email) to minimize server-side metadata.
- **Media encryption:** same AES-256-GCM scheme, chunked for larger
  files. Client-side pipeline: compress (canvas resize/re-encode for
  images; resolution/bitrate cap for video) → encrypt → upload
  ciphertext to Supabase Storage → recipient downloads → decrypts →
  renders/generates thumbnail locally.
- **Local device safety:** no plaintext (messages, media, derived keys)
  ever written to localStorage/IndexedDB. Decrypted content lives only
  in memory (React state) for the current unlocked session; cleared on
  panic-key trigger, idle timeout, or tab close.
- **Session/auto-lock:** configurable inactivity timeout (default a few
  minutes) auto-triggers the same lock/wipe as the panic key.

## UI / UX

**Two faces of the app, same URL, no distinguishing branding:**

- **Decoy app** — a believable personal notes app: create/edit/delete
  notes, simple folders/tags, a checklist type. Pre-seeded on first
  setup with a handful of mundane notes so it's never empty. Generic
  neutral theme (not romantic, not techy/secretive-looking).
- **Real chat app** — modern couple's-chat feel:
  - Message bubbles, emoji picker (local, no network calls), emoji
    reactions on messages.
  - GIF search via Giphy/Tenor API (acceptable per threat model — only
    search *queries* would be visible to that third party, not message
    content; parents are not intercepting Giphy's API traffic).
  - Photo/video/voice-note sending via the encrypted media pipeline
    above.
  - Theme: dark, intimate/moody — deep charcoal/black background,
    pink-to-purple gradient accents, soft rounded bubbles, subtle
    ambient background animation. A small "days together" style counter
    on the home/header area.
  - Panic key: default double-tap `Esc` (configurable), plus auto-lock
    on idle.

**Responsive:** mobile-first layout (primary usage is phones), scaling
up to a comfortable two-pane-ish desktop/laptop layout. Installable as a
PWA for quick access without a browser chrome giving it away (custom
icon should look like the decoy app, e.g. a plain notes icon).

## Data Model (Supabase)

- `users` — id, username, `decoy_verifier`, `real_verifier` (identical
  shape), per-user salt.
- `notes` — decoy app content, scoped per user, plaintext (not
  sensitive by design).
- `messages` — id, sender_ref, ciphertext, nonce, media_ref
  (nullable), created_at. Scoped to the paired couple only.
- `media` — Supabase Storage bucket, encrypted blobs only, referenced
  by `media_ref`.
- `reactions` — message_id, sender_ref, encrypted reaction payload
  (small ciphertext, same AES-GCM scheme — emoji reactions are still
  content and should be encrypted, not left as a plaintext enum).

Row-level security policies scope `messages`/`reactions`/`media` access
to exactly the two paired users, and `notes` access to the owning user
only.

## Error Handling & Edge Cases

- Wrong password (matches neither verifier): generic "incorrect
  password" — must not reveal whether the username exists or which
  tier was attempted.
- Pairing secret mismatch: the two partners will simply derive
  different room keys and see decryption failures on each other's
  messages. Surface this as "unable to decrypt — check you both used
  the same setup code," since there's no server-side way to validate
  the secret without weakening zero-knowledge (this is an accepted
  trade-off, communicated clearly in onboarding).
- Media upload failure/oversized file: client-side compression should
  keep typical media within free-tier limits; show a clear retry/error
  state rather than silently failing.
- Realtime disconnect: fall back to polling on reconnect to backfill
  any missed messages.

## Testing / Verification Plan

- Unit tests for the crypto module (key derivation determinism given
  same inputs, encrypt/decrypt round-trip, verifier indistinguishability
  in shape).
- Manual end-to-end pass with two browser profiles/devices: pairing
  setup, sending text/emoji/reaction/GIF/photo/video, confirming
  realtime delivery, confirming panic key and idle-lock both work,
  confirming decoy app shows correctly for decoy password on both
  accounts.
- Inspect the Supabase DB directly after a chat session to confirm no
  plaintext is present anywhere (messages, reactions, media table,
  storage bucket).
- Responsive check on a real phone viewport and a laptop viewport.

## Open Trade-offs (accepted)

- GIF search leaks search queries (not content) to a third-party API —
  accepted given the parents-focused threat model.
- No server-side pairing-secret validation — a mismatched secret fails
  silently into undecryptable messages rather than a clean error,
  because validating it server-side would require the server to learn
  something about the secret.
- Free-tier hosting means Supabase/Vercel infra could theoretically be
  compelled to hand over ciphertext + metadata (timestamps, account
  existence) under legal process — they'd have no plaintext to give,
  but metadata isn't hidden from them.
