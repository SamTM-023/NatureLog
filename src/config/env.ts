/**
 * Runtime configuration, read from Expo public env vars.
 *
 * Create a `.env` file (see `.env.example`) with:
 *   EXPO_PUBLIC_GEMINI_API_KEY=...
 *   EXPO_PUBLIC_SUPABASE_URL=...
 *   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
 *
 * Identification uses Google's Gemini API, which has a free tier (get a key at
 * https://aistudio.google.com/apikey — no credit card required).
 *
 * ⚠️ SECURITY: EXPO_PUBLIC_* values are embedded in the app bundle / web page.
 * That's fine for the Supabase anon key (public by design, protected by Row
 * Level Security) and tolerable for a free Gemini key (worst case: someone
 * burns your rate limit). It is NOT safe for any paid key. Before relying on
 * it in production, move identification behind a server you control (e.g. a
 * Vercel serverless function or Supabase Edge Function). `src/lib/identify.ts`
 * is the only module that would change.
 */

export const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/** Storage bucket that holds captured sighting photos. */
export const SIGHTINGS_BUCKET = 'sighting-photos';

export const isAIConfigured = GEMINI_API_KEY.length > 0;
export const isSupabaseConfigured = SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;
