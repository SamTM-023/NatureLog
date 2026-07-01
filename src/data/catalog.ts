import type { Category, Rarity } from '../types';
import { getRarity, speciesKeyFor } from './rarity';

/**
 * The "collectible set" — the species shown as slots in the Collection book.
 * Undiscovered entries render as locked silhouettes (the classic
 * Pokédex-fill-in feel); discovering a species not in this list simply adds a
 * new filled card. This is a curated starter set, not an exhaustive taxonomy.
 */

export interface CatalogEntry {
  speciesKey: string;
  commonName: string;
  scientificName: string;
  category: Category;
  rarity: Rarity;
}

const RAW: Array<[string, string, Category]> = [
  ['American Robin', 'Turdus migratorius', 'animal'],
  ['Northern Cardinal', 'Cardinalis cardinalis', 'animal'],
  ['Blue Jay', 'Cyanocitta cristata', 'animal'],
  ['American Goldfinch', 'Spinus tristis', 'animal'],
  ['Mallard', 'Anas platyrhynchos', 'animal'],
  ['Great Blue Heron', 'Ardea herodias', 'animal'],
  ['Red-tailed Hawk', 'Buteo jamaicensis', 'animal'],
  ['Bald Eagle', 'Haliaeetus leucocephalus', 'animal'],
  ['Great Horned Owl', 'Bubo virginianus', 'animal'],
  ['Peregrine Falcon', 'Falco peregrinus', 'animal'],
  ['Eastern Gray Squirrel', 'Sciurus carolinensis', 'animal'],
  ['Eastern Chipmunk', 'Tamias striatus', 'animal'],
  ['Red Fox', 'Vulpes vulpes', 'animal'],
  ['White-tailed Deer', 'Odocoileus virginianus', 'animal'],
  ['Eastern Cottontail', 'Sylvilagus floridanus', 'animal'],
  ['Monarch Butterfly', 'Danaus plexippus', 'insect'],
  ['Luna Moth', 'Actias luna', 'insect'],
  ['Honey Bee', 'Apis mellifera', 'insect'],
  ['Seven-spot Ladybird', 'Coccinella septempunctata', 'insect'],
  ['Common Dandelion', 'Taraxacum officinale', 'plant'],
  ['Black-eyed Susan', 'Rudbeckia hirta', 'plant'],
  ['White Clover', 'Trifolium repens', 'plant'],
  ['Large-flowered Trillium', 'Trillium grandiflorum', 'plant'],
  ['Eastern Box Turtle', 'Terrapene carolina', 'animal'],
];

export const CATALOG: CatalogEntry[] = RAW.map(([commonName, scientificName, category]) => ({
  speciesKey: speciesKeyFor(scientificName, commonName),
  commonName,
  scientificName,
  category,
  rarity: getRarity(commonName, category),
}));

export const CATALOG_BY_KEY: Record<string, CatalogEntry> = Object.fromEntries(
  CATALOG.map((e) => [e.speciesKey, e]),
);
