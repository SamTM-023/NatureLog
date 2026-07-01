import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { createSighting, loadSightings, NewSightingInput } from '../lib/sightings';
import type { DiscoveredSpecies, Sighting } from '../types';

interface CollectionStats {
  totalSightings: number;
  uniqueSpecies: number;
  byRarity: Record<string, number>;
}

interface CollectionContextValue {
  sightings: Sighting[];
  species: DiscoveredSpecies[];
  speciesByKey: Record<string, DiscoveredSpecies>;
  loading: boolean;
  streak: number;
  stats: CollectionStats;
  addSighting: (input: Omit<NewSightingInput, 'userId'>) => Promise<Sighting>;
  refresh: () => Promise<void>;
}

const CollectionContext = createContext<CollectionContextValue | undefined>(undefined);

function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/** Count consecutive days (ending today or yesterday) with at least one scan. */
function computeStreak(sightings: Sighting[]): number {
  if (sightings.length === 0) return 0;
  const days = new Set(sightings.map((s) => dayKey(s.createdAt)));

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  let cursor = new Date(today);
  if (!days.has(dayKey(today.toISOString())) && days.has(dayKey(yesterday.toISOString()))) {
    cursor = yesterday;
  }

  let streak = 0;
  // Guard against runaway loops.
  for (let i = 0; i < 3650; i++) {
    if (days.has(dayKey(cursor.toISOString()))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function aggregate(sightings: Sighting[]): DiscoveredSpecies[] {
  const groups = new Map<string, Sighting[]>();
  for (const s of sightings) {
    const arr = groups.get(s.speciesKey);
    if (arr) arr.push(s);
    else groups.set(s.speciesKey, [s]);
  }

  const result: DiscoveredSpecies[] = [];
  for (const [speciesKey, list] of groups) {
    const sorted = [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    const rep = sorted[0];
    const cover = sorted.find((s) => s.photoUrl || s.photoUri);
    result.push({
      speciesKey,
      commonName: rep.commonName,
      scientificName: rep.scientificName,
      category: rep.category,
      rarity: rep.rarity,
      profile: {
        commonName: rep.commonName,
        scientificName: rep.scientificName,
        category: rep.category,
        confidence: rep.confidence,
        funFact: rep.funFact,
        habitat: rep.habitat,
        diet: rep.diet,
        averageSize: rep.averageSize,
        lifespan: rep.lifespan,
        didYouKnow: rep.didYouKnow,
      },
      sightings: sorted,
      firstSeen: sorted[sorted.length - 1].createdAt,
      lastSeen: sorted[0].createdAt,
      coverPhoto: cover?.photoUrl ?? cover?.photoUri ?? null,
    });
  }

  return result.sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime());
}

export function CollectionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setSightings([]);
      return;
    }
    setLoading(true);
    try {
      const list = await loadSightings(user.id);
      setSightings(list);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addSighting = useCallback(
    async (input: Omit<NewSightingInput, 'userId'>) => {
      if (!user) throw new Error('Not signed in.');
      const saved = await createSighting({ ...input, userId: user.id });
      setSightings((prev) => [saved, ...prev]);
      return saved;
    },
    [user],
  );

  const species = useMemo(() => aggregate(sightings), [sightings]);
  const speciesByKey = useMemo(
    () => Object.fromEntries(species.map((s) => [s.speciesKey, s])),
    [species],
  );
  const streak = useMemo(() => computeStreak(sightings), [sightings]);

  const stats = useMemo<CollectionStats>(() => {
    const byRarity: Record<string, number> = { Common: 0, Uncommon: 0, Rare: 0, Legendary: 0 };
    for (const s of species) byRarity[s.rarity] = (byRarity[s.rarity] ?? 0) + 1;
    return { totalSightings: sightings.length, uniqueSpecies: species.length, byRarity };
  }, [sightings, species]);

  const value = useMemo<CollectionContextValue>(
    () => ({ sightings, species, speciesByKey, loading, streak, stats, addSighting, refresh }),
    [sightings, species, speciesByKey, loading, streak, stats, addSighting, refresh],
  );

  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollection(): CollectionContextValue {
  const ctx = useContext(CollectionContext);
  if (!ctx) throw new Error('useCollection must be used within a CollectionProvider');
  return ctx;
}
