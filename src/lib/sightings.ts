import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { base64ToUint8Array } from './media';
import { SIGHTINGS_BUCKET } from '../config/env';
import { speciesKeyFor } from '../data/rarity';
import type { IdentificationResult, LocationInfo, MediaType, Sighting } from '../types';

/**
 * Persistence for sightings. Uses Supabase (Postgres + Storage) when
 * configured, and always keeps a local AsyncStorage cache so the collection is
 * available offline and the core loop works even before a backend is wired up.
 */

const cacheKey = (userId: string) => `naturelog:sightings:${userId}`;

function genId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/* --- row <-> model mapping (snake_case DB <-> camelCase app) --- */

/* eslint-disable @typescript-eslint/no-explicit-any */
function fromRow(row: any): Sighting {
  return {
    id: row.id,
    userId: row.user_id,
    speciesKey: row.species_key,
    commonName: row.common_name,
    scientificName: row.scientific_name,
    category: row.category,
    rarity: row.rarity,
    confidence: row.confidence ?? 0,
    funFact: row.fun_fact ?? '',
    habitat: row.habitat ?? '',
    diet: row.diet ?? '',
    averageSize: row.average_size ?? '',
    lifespan: row.lifespan ?? '',
    didYouKnow: row.did_you_know ?? '',
    photoUrl: row.photo_url ?? null,
    photoUri: null,
    latitude: row.latitude ?? null,
    longitude: row.longitude ?? null,
    placeName: row.place_name ?? null,
    createdAt: row.created_at,
  };
}

function toRow(s: Sighting) {
  return {
    id: s.id,
    user_id: s.userId,
    species_key: s.speciesKey,
    common_name: s.commonName,
    scientific_name: s.scientificName,
    category: s.category,
    rarity: s.rarity,
    confidence: s.confidence,
    fun_fact: s.funFact,
    habitat: s.habitat,
    diet: s.diet,
    average_size: s.averageSize,
    lifespan: s.lifespan,
    did_you_know: s.didYouKnow,
    photo_url: s.photoUrl,
    latitude: s.latitude,
    longitude: s.longitude,
    place_name: s.placeName,
    created_at: s.createdAt,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

async function readCache(userId: string): Promise<Sighting[]> {
  try {
    const raw = await AsyncStorage.getItem(cacheKey(userId));
    return raw ? (JSON.parse(raw) as Sighting[]) : [];
  } catch {
    return [];
  }
}

async function writeCache(userId: string, list: Sighting[]): Promise<void> {
  try {
    await AsyncStorage.setItem(cacheKey(userId), JSON.stringify(list));
  } catch {
    /* best effort */
  }
}

export async function loadSightings(userId: string): Promise<Sighting[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('sightings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      const mapped = data.map(fromRow);
      await writeCache(userId, mapped);
      return mapped;
    }
    // Fall through to cache on error (e.g. offline).
  }
  return readCache(userId);
}

export interface NewSightingInput {
  userId: string;
  result: IdentificationResult;
  photoUri: string;
  base64: string;
  mediaType: MediaType;
  location: LocationInfo | null;
}

/** Optionally upload the photo to Supabase Storage; returns a public URL. */
async function uploadPhoto(userId: string, id: string, base64: string): Promise<string | null> {
  if (!supabase) return null;
  try {
    const bytes = base64ToUint8Array(base64);
    const path = `${userId}/${id}.jpg`;
    const { error } = await supabase.storage
      .from(SIGHTINGS_BUCKET)
      .upload(path, bytes, { contentType: 'image/jpeg', upsert: true });
    if (error) return null;
    const { data } = supabase.storage.from(SIGHTINGS_BUCKET).getPublicUrl(path);
    return data.publicUrl ?? null;
  } catch {
    return null;
  }
}

export async function createSighting(input: NewSightingInput): Promise<Sighting> {
  const { userId, result, base64, mediaType, location } = input;
  const id = genId();
  const photoUrl = await uploadPhoto(userId, id, base64);

  // When there's no uploaded URL (Supabase off / offline), keep a self-contained
  // data URL so the photo persists in the local cache and renders everywhere.
  // (A raw web `blob:`/file URI would break after reload.)
  const localPhoto = photoUrl ? null : `data:${mediaType};base64,${base64}`;

  const sighting: Sighting = {
    id,
    userId,
    speciesKey: speciesKeyFor(result.scientificName, result.commonName),
    commonName: result.commonName,
    scientificName: result.scientificName,
    category: result.category,
    rarity: result.rarity,
    confidence: result.confidence,
    funFact: result.funFact,
    habitat: result.habitat,
    diet: result.diet,
    averageSize: result.averageSize,
    lifespan: result.lifespan,
    didYouKnow: result.didYouKnow,
    photoUrl,
    photoUri: localPhoto, // self-contained fallback for display when not uploaded
    latitude: location?.latitude ?? null,
    longitude: location?.longitude ?? null,
    placeName: location?.placeName ?? null,
    createdAt: new Date().toISOString(),
  };

  if (supabase) {
    // Best effort: if the insert fails (offline), the cache still has it.
    await supabase.from('sightings').insert(toRow(sighting));
  }

  const existing = await readCache(userId);
  const next = [sighting, ...existing];
  await writeCache(userId, next);

  return sighting;
}
