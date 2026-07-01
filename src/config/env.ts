/**
 * Runtime configuration, read from Expo public env vars.
 *
 * Create a `.env` file (see `.env.example`) with:
 *   EXPO_PUBLIC_ANTHROPIC_API_KEY=...
 *   EXPO_PUBLIC_SUPABASE_URL=...
 *   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
 *
 * ⚠️ SECURITY: EXPO_PUBLIC_* values are embedded in the app bundle. That is
 * acceptable for a prototype and for the Supabase anon key (which is meant to
 * be public and protected by Row Level Security). It is NOT safe for the
 * Anthropic API key in a production/App Store build — a bundled key can be
 * extracted. Before shipping, move identification behind a server you control
 * (e.g. a Supabase Edge Function) and call that instead. `src/lib/identify.ts`
 * is structured so only that one module changes.
 */

export const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ?? '';
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/** Storage bucket that holds captured sighting photos. */
export const SIGHTINGS_BUCKET = 'sighting-photos';

export const isAIConfigured = ANTHROPIC_API_KEY.length > 0;
export const isSupabaseConfigured = SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;
