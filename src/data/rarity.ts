import type { Category, Rarity } from '../types';

/**
 * Rarity logic.
 *
 * For now this is a simple static lookup keyed by common name, with a few
 * keyword heuristics as a fallback. It is deliberately isolated behind
 * `getRarity()` so it can later be swapped for real sighting-frequency data
 * (e.g. "rarity = f(how often this species appears across all users")
 * without touching the rest of the app.
 */

const RARITY_BY_NAME: Record<string, Rarity> = {
  // Common
  'house sparrow': 'Common',
  'rock pigeon': 'Common',
  'pigeon': 'Common',
  'european starling': 'Common',
  'american robin': 'Common',
  'mallard': 'Common',
  'gray squirrel': 'Common',
  'eastern gray squirrel': 'Common',
  'common dandelion': 'Common',
  'dandelion': 'Common',
  'white clover': 'Common',
  'housefly': 'Common',
  'common housefly': 'Common',
  'garden snail': 'Common',
  'earthworm': 'Common',

  // Uncommon
  'american goldfinch': 'Uncommon',
  'northern cardinal': 'Uncommon',
  'blue jay': 'Uncommon',
  'eastern chipmunk': 'Uncommon',
  'red fox': 'Uncommon',
  'monarch butterfly': 'Uncommon',
  'honey bee': 'Uncommon',
  'ladybug': 'Uncommon',
  'seven-spot ladybird': 'Uncommon',
  'black-eyed susan': 'Uncommon',
  'eastern cottontail': 'Uncommon',

  // Rare
  'bald eagle': 'Rare',
  'great blue heron': 'Rare',
  'red-tailed hawk': 'Rare',
  'white-tailed deer': 'Rare',
  'luna moth': 'Rare',
  'eastern box turtle': 'Rare',
  'pileated woodpecker': 'Rare',
  'trillium': 'Rare',
  'great horned owl': 'Rare',

  // Legendary
  'peregrine falcon': 'Legendary',
  'snowy owl': 'Legendary',
  'gray wolf': 'Legendary',
  'mountain lion': 'Legendary',
  'ghost orchid': 'Legendary',
  'luna': 'Legendary',
};

const KEYWORD_TIERS: Array<{ tier: Rarity; keywords: string[] }> = [
  { tier: 'Legendary', keywords: ['falcon', 'wolf', 'lynx', 'bobcat', 'orchid', 'eagle owl'] },
  { tier: 'Rare', keywords: ['eagle', 'heron', 'hawk', 'owl', 'deer', 'fox', 'woodpecker', 'turtle', 'salamander'] },
  { tier: 'Uncommon', keywords: ['cardinal', 'jay', 'finch', 'butterfly', 'bee', 'beetle', 'warbler', 'chipmunk', 'rabbit'] },
];

function normalize(name: string): string {
  return name.trim().toLowerCase();
}

/**
 * Determine a rarity tier for a species. Falls back to keyword heuristics and
 * finally a category default so every subject gets a badge.
 */
export function getRarity(commonName: string, _category: Category): Rarity {
  const key = normalize(commonName);

  if (RARITY_BY_NAME[key]) return RARITY_BY_NAME[key];

  for (const { tier, keywords } of KEYWORD_TIERS) {
    if (keywords.some((kw) => key.includes(kw))) return tier;
  }

  return 'Common';
}

/** Stable key for grouping sightings of the same species. */
export function speciesKeyFor(scientificName: string, commonName: string): string {
  const basis = scientificName?.trim() || commonName?.trim() || 'unknown';
  return basis.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}
