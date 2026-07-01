/**
 * Curated nature photography used for hero sections and empty states.
 * (Free-to-use Unsplash images, loaded remotely so nothing is bundled.)
 */
const U = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

export const natureImages = {
  forest: U('1441974231531-c6227db76b6e'), // sunlit forest canopy
  fox: U('1474511320723-9a56873867b5'), // red fox
  leaf: U('1466781783364-36c955e42a7f'), // green leaves
  bird: U('1444464666168-49d633b86797'), // bird on a branch
  path: U('1416879595882-3373a0480b5b'), // forest path
};

/** A nature photo to headline each subject category. */
export const categoryImages: Record<string, string> = {
  animal: natureImages.fox,
  insect: natureImages.leaf,
  plant: natureImages.leaf,
  default: natureImages.forest,
};
