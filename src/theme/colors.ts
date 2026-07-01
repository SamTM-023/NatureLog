/**
 * NatureLog color palette — "clear glass nature window".
 * Nature-first, low-saturation tones: moss green, bark brown, sky blue,
 * morning-mist white. No neon, no oversaturated "app" colors.
 */

export const colors = {
  // Greens (moss)
  moss: '#5B7B5A',
  mossDeep: '#3B5540',
  mossLight: '#A7C4A0',

  // Browns (bark)
  bark: '#6E5A46',
  barkDeep: '#4A3B2C',

  // Sky
  sky: '#8FB8DE',
  skyDeep: '#5E8CB8',

  // Mist / neutrals
  mist: '#F4F6F2',
  mistWarm: '#EDEAE1',
  ink: '#232823',
  inkSoft: '#4C5450',
  slate: '#7C837B',

  // Light "clean card" theme surfaces
  bg: '#EAF0E4',
  bgWarm: '#F4F7EF',
  card: '#FFFFFF',
  cardSoft: '#F5F8F1',
  cardBorder: 'rgba(60, 80, 55, 0.10)',
  cardShadow: 'rgba(45, 65, 40, 0.14)',

  // Glass surfaces (translucent overlays that float over the scene)
  glassFill: 'rgba(255, 255, 255, 0.28)',
  glassFillStrong: 'rgba(255, 255, 255, 0.55)',
  glassBorder: 'rgba(255, 255, 255, 0.45)',
  glassShadow: 'rgba(30, 45, 35, 0.25)',

  // On-glass text
  onGlass: '#22301F',
  onGlassSoft: 'rgba(34, 48, 31, 0.68)',

  white: '#FFFFFF',
  danger: '#B4553F',
} as const;

/** Rarity tier accent colors. */
export const rarityColors = {
  Common: '#7E8B79',
  Uncommon: '#5E9C6A',
  Rare: '#4E86C6',
  Legendary: '#C79A3E',
} as const;

/** Soft scene gradients keyed loosely by subject category. */
export const sceneGradients: Record<string, [string, string, string]> = {
  animal: ['#9CC6A0', '#6E9E86', '#3B5540'],
  insect: ['#CBB98A', '#9DA76B', '#5D6E3F'],
  plant: ['#A9CDA0', '#7BAE86', '#3E6B54'],
  default: ['#AFCBDD', '#8BA9B6', '#5B7B5A'],
};
