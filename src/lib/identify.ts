import { ANTHROPIC_API_KEY, isAIConfigured } from '../config/env';
import { getRarity } from '../data/rarity';
import type { Category, IdentificationResult, MediaType } from '../types';

/**
 * Species identification via the Anthropic Messages API (Claude vision).
 *
 * We call the REST endpoint directly with `fetch` rather than the
 * `@anthropic-ai/sdk` package: the SDK imports Node built-ins (`node:fs` for
 * its credential chain) that the React Native / Metro bundler cannot resolve,
 * so it isn't usable in the Expo runtime. `fetch` is available everywhere and
 * keeps this the single seam between the app and the model.
 *
 * To move the call server-side for production (recommended — see the security
 * note in `src/config/env.ts`), point `API_URL` at your own endpoint (e.g. a
 * Supabase Edge Function) that returns the same JSON shape, and drop the
 * API-key header.
 */

const MODEL = 'claude-opus-4-8';
const API_URL = 'https://api.anthropic.com/v1/messages';

const SYSTEM_PROMPT = `You are an expert field naturalist helping identify animals, insects, and plants from a single photo.

Respond with ONLY a JSON object (no prose, no markdown code fences) matching exactly this shape:
{
  "identified": boolean,      // false if you cannot confidently identify the subject
  "commonName": string,       // "" if not identified
  "scientificName": string,   // binomial name, "" if not identified
  "category": "animal" | "insect" | "plant",
  "confidence": number,       // 0.0 to 1.0
  "funFact": string,          // 1-2 sentence delightful fact
  "habitat": string,          // where it typically lives
  "diet": string,             // typical diet ("N/A" for plants that photosynthesize)
  "averageSize": string,      // e.g. "20-25 cm long"
  "lifespan": string,         // typical lifespan
  "didYouKnow": string        // a richer 2-4 sentence "did you know" paragraph
}

Rules:
- If the photo is too blurry, empty, or not a living organism, set "identified" to false and "confidence" low.
- Keep every string non-empty when identified (use real, accurate content — never placeholder text).
- Prefer the most specific species you can justify from the image.
- Output must be valid JSON and nothing else.`;

const USER_PROMPT =
  'Identify the primary organism in this photo and return the JSON profile described in your instructions.';

export class IdentifyError extends Error {}

/* eslint-disable @typescript-eslint/no-explicit-any */

/** Strip accidental markdown fences and parse the JSON payload. */
function parseModelJson(text: string): Record<string, unknown> {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  }
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end !== -1) {
    cleaned = cleaned.slice(start, end + 1);
  }
  return JSON.parse(cleaned) as Record<string, unknown>;
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback;
}

function asCategory(value: unknown): Category {
  return value === 'insect' || value === 'plant' ? value : 'animal';
}

function asConfidence(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (Number.isFinite(n)) return Math.min(1, Math.max(0, n));
  return 0;
}

export async function identifySpecies(
  base64Image: string,
  mediaType: MediaType = 'image/jpeg',
): Promise<IdentificationResult> {
  if (!isAIConfigured) {
    throw new IdentifyError(
      'Anthropic API key is not configured. Add EXPO_PUBLIC_ANTHROPIC_API_KEY to your .env file.',
    );
  }

  let payload: any;
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        // Allow calling from a client runtime (React Native).
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64Image } },
              { type: 'text', text: USER_PROMPT },
            ],
          },
        ],
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`API responded ${res.status}. ${detail.slice(0, 200)}`);
    }
    payload = await res.json();
  } catch (err) {
    throw new IdentifyError(
      err instanceof Error ? `Identification request failed: ${err.message}` : 'Identification request failed.',
    );
  }

  const textBlock: any = Array.isArray(payload?.content)
    ? payload.content.find((b: any) => b?.type === 'text')
    : undefined;
  if (!textBlock?.text) {
    throw new IdentifyError('The model returned no text response.');
  }

  let data: Record<string, unknown>;
  try {
    data = parseModelJson(textBlock.text);
  } catch {
    throw new IdentifyError('Could not read the identification result. Please try again.');
  }

  const identified = data.identified !== false;
  const commonName = asString(data.commonName);
  const confidence = asConfidence(data.confidence);
  const category = asCategory(data.category);

  // Treat empty names or very low confidence as "could not identify".
  const confident = identified && commonName.length > 0 && confidence >= 0.35;

  return {
    identified: confident,
    commonName,
    scientificName: asString(data.scientificName),
    category,
    confidence,
    funFact: asString(data.funFact),
    habitat: asString(data.habitat),
    diet: asString(data.diet),
    averageSize: asString(data.averageSize),
    lifespan: asString(data.lifespan),
    didYouKnow: asString(data.didYouKnow),
    rarity: confident ? getRarity(commonName, category) : 'Common',
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */
