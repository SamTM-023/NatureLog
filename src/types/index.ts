export type Category = 'animal' | 'insect' | 'plant';

export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Legendary';

export type MediaType = 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp';

/** The rich profile Claude returns for an identified subject. */
export interface SpeciesProfile {
  commonName: string;
  scientificName: string;
  category: Category;
  /** 0–1 model confidence. */
  confidence: number;
  funFact: string;
  habitat: string;
  diet: string;
  averageSize: string;
  lifespan: string;
  didYouKnow: string;
}

/** Result of an identification attempt, including derived rarity. */
export interface IdentificationResult extends SpeciesProfile {
  /** false when the subject couldn't be confidently identified. */
  identified: boolean;
  rarity: Rarity;
}

export interface LocationInfo {
  latitude: number;
  longitude: number;
  placeName: string | null;
}

/** A single saved sighting (one scan). */
export interface Sighting {
  id: string;
  userId: string;
  /** Normalized key used to group sightings of the same species. */
  speciesKey: string;
  commonName: string;
  scientificName: string;
  category: Category;
  rarity: Rarity;
  confidence: number;
  funFact: string;
  habitat: string;
  diet: string;
  averageSize: string;
  lifespan: string;
  didYouKnow: string;
  photoUrl: string | null;
  photoUri: string | null;
  latitude: number | null;
  longitude: number | null;
  placeName: string | null;
  createdAt: string;
}

/** A discovered species, aggregating all of the user's sightings of it. */
export interface DiscoveredSpecies {
  speciesKey: string;
  commonName: string;
  scientificName: string;
  category: Category;
  rarity: Rarity;
  profile: SpeciesProfile;
  sightings: Sighting[];
  firstSeen: string;
  lastSeen: string;
  /** Best available photo for the card. */
  coverPhoto: string | null;
}
