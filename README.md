# NatureLog 🌿

A gamified nature-identification collector — "Pokédex meets a coin-collector's album," for real animals, bugs, and plants you scan in the wild. Point your camera at something living, and Claude identifies it, files it in your field journal, and tracks your daily discovery streak.

Built with **Expo (React Native) + TypeScript**, **Supabase** (auth, Postgres, photo storage), and the **Google Gemini API** (free-tier vision) for identification.

## The core loop

Camera scan → AI identification → result with rarity badge → save to Supabase → the species fills in on your Collection grid.

## Screens

- **Scan** (default tab) — full-screen camera, large shutter, a live day-streak pill, and a frosted loading state while Claude reads the field marks.
- **Result** — the identified species, your photo, a confidence bar, a fun fact, a rarity badge (Common / Uncommon / Rare / Legendary), and **Add to Collection**. Low-confidence captures get a friendly "try again" prompt.
- **Collection** — a Pokédex-style grid. Discovered species show as filled cards; undiscovered ones are locked silhouettes. Tap a card for the full profile: your photo, date, location, rarity, habitat / diet / size / lifespan, a "did you know" paragraph, and a mini-gallery of every time you've seen it.
- **Profile** — daily streak, stats, a rarity breakdown, a privacy summary, and sign out.

## Design — "clear glass nature window"

Frosted translucent glass panels (`expo-blur`) with thin light borders and soft shadows, floating over soft organic gradient scenes. A moss/bark/sky/mist palette, a serif "field journal" voice for species names, and line-based botanical icons. See `src/theme/` and `src/components/GlassCard.tsx`.

> The background "scene" is currently a gradient (`src/components/BackgroundScene.tsx`) so the app ships with no bundled photography. To use full-bleed nature photos, drop an `<ImageBackground>` behind the gradient there.

## Getting started

### 1. Install

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in your keys:

```bash
cp .env.example .env
```

- `EXPO_PUBLIC_GEMINI_API_KEY` — a **free** key from [Google AI Studio](https://aistudio.google.com/apikey) (no credit card required).
- `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` — from your Supabase project (Settings → API).

> **The app runs without Supabase configured** — it falls back to a local, on-device mode (guest user + `AsyncStorage`) so you can test the scan → identify → collect loop immediately. Identification requires the Gemini key.

### 3. Set up Supabase (optional but recommended)

Run `supabase/schema.sql` in the Supabase SQL editor. It creates the `sightings` table with Row Level Security and a public `sighting-photos` storage bucket scoped to each user's folder.

For **Apple Sign-In**, enable the Apple provider in Supabase (Authentication → Providers → Apple).

### 4. Run

```bash
npx expo start
```

Open in **Expo Go** or a dev build. The camera requires a physical device.

## Project structure

```
src/
  components/    Glass UI: GlassCard, RarityBadge, PrimaryButton, BackgroundScene, LoadingOverlay
  config/        env.ts — reads EXPO_PUBLIC_* keys
  context/       AuthContext, CollectionContext (sightings, streak, stats)
  data/          rarity.ts (static rarity table), catalog.ts (collectible set)
  lib/           identify.ts (Gemini vision), supabase.ts, sightings.ts (persistence), media.ts
  navigation/    Root stack + bottom tabs
  screens/       Auth, Scan, Result, Collection, SpeciesDetail, Profile
  theme/         colors, typography, spacing
supabase/schema.sql
```

## Rarity logic

`src/data/rarity.ts` is a static lookup (name → tier) with keyword fallbacks, isolated behind `getRarity()`. It's structured to be swapped later for real sighting-frequency data without touching the rest of the app.

## Notes on App Store submission

- **Apple Sign-In** is implemented (required by App Store guidelines when other logins are offered).
- Camera and location usage strings are set in `app.json` (`infoPlist`). You'll still need a **privacy policy** URL for review.
- No placeholder/lorem-ipsum content — the info profiles come from the model.

## ⚠️ Security — read before shipping

`identify.ts` calls the Gemini API directly with a key bundled into the app via `EXPO_PUBLIC_*`. **A bundled key can be extracted.** With a free Gemini key the worst case is someone burning your rate limit — annoying, not expensive — so it's acceptable for a prototype. Do not ship any *paid* key this way.

Before relying on it in production, move identification behind a server you control (e.g. a **Vercel serverless function** or **Supabase Edge Function**) and point `endpoint()` in `src/lib/identify.ts` at it. That's the only file that needs to change. The Supabase anon key is safe to ship (it's protected by Row Level Security).
