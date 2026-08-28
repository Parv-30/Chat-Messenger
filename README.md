# Chat Messenger

A private, end-to-end encrypted messenger for two people, with a dual-password system: one password opens a plain notes app, the other opens the real encrypted chat.

## Stack

- [Next.js](https://nextjs.org) (App Router, TypeScript)
- [Supabase](https://supabase.com) (Postgres, Realtime, Storage) — stores only ciphertext and opaque IDs
- Client-side crypto: [hash-wasm](https://github.com/Daninet/hash-wasm) (Argon2id key derivation) + WebCrypto (AES-256-GCM)

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env.local` and fill in your own Supabase project URL/key and (optionally) a Giphy API key and an anniversary date:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_GIPHY_API_KEY=
NEXT_PUBLIC_ANNIVERSARY_DATE=
```

Apply the SQL migrations in `supabase/migrations/` to your Supabase project (paste into the SQL Editor, in order).

## How it works

**Two passwords per person.** Each person creates a *decoy* password and a *real* password. Logging in with the decoy password shows a plain notes app. Logging in with the real password shows the actual chat. The server stores both password hashes in an identical format, so nothing about the stored data reveals which one is "real."

**First-time setup.** The first time either of you logs in with your real password, you'll be asked for a *pairing phrase* — a short phrase both of you enter (once) to derive a shared encryption key. Agree on this phrase out loud or in person, never by typing it into any messaging app (including this one, before it's set up). It is never stored anywhere; only used momentarily to compute the shared key.

**Everything is encrypted client-side.** Messages, reactions, photos, videos, and GIFs are all encrypted in the browser (AES-256-GCM) before they're ever sent to the server. The server only ever sees ciphertext.

**Panic key.** Press <kbd>Esc</kbd> <kbd>Esc</kbd> at any time to instantly switch back to the notes app and clear the current session from memory. The app also auto-locks after 5 minutes of inactivity.

## Testing

```bash
npm run build          # production build check
npx vitest run         # unit tests
npx playwright test    # end-to-end tests (needs a live Supabase project)
```

## Deploying

Deploy to [Vercel](https://vercel.com/new), setting the same environment variables listed above in the project settings.
