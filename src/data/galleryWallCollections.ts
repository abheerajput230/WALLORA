import { WALL_GALLERY_PHOTOS } from './wallGalleryPhotos';
import { getRawPosters, getRawProducts, matchesCategoryName } from './rawPosters';
import { getPosterAspectRatio } from './posterOrientations';

export type WalloraFrameTier = 'large' | 'medium' | 'baby' | 'small';

export type GalleryWallLevel =
  | 'Level 1'
  | 'Level 2'
  | 'Level 3'
  | 'Level 4'
  | 'Level 5';

export type GalleryPosterTheme =
  | 'Minimalist & Aesthetic'
  | 'Black & White Photography'
  | 'Vintage & Retro'
  | 'Typography & Motivational'
  | 'Abstract Art'
  | 'Japanese & Japandi'
  | 'Music & Pop Culture'
  | 'Automotive & Street Art'
  | 'Nature & Landscape'
  | 'Modern Graphic Art';

export type GalleryWallTone =
  | 'ivory'
  | 'warm-white'
  | 'warm-beige'
  | 'soft-grey'
  | 'taupe'
  | 'charcoal';

export type GalleryFurnitureMood = 'sofa' | 'console' | 'desk' | 'bench' | 'none';

export interface WalloraFrameSpec {
  id: WalloraFrameTier;
  name: string;
  outerDimensions: string;
  innerDimensions: string;
  outerWidthCm: number;
  outerHeightCm: number;
  unitPrice: number;
}

/**
 * Authoritative WALLORA Frame Dimensions Reference
 */
export const WALLORA_FRAME_SPECS: Record<WalloraFrameTier, WalloraFrameSpec> = {
  large: {
    id: 'large',
    name: 'Large (Tall)',
    outerDimensions: '23 × 33.5 cm',
    innerDimensions: '19 × 29.2 cm',
    outerWidthCm: 23,
    outerHeightCm: 33.5,
    unitPrice: 549,
  },
  medium: {
    id: 'medium',
    name: 'Medium',
    outerDimensions: '23.4 × 28.4 cm',
    innerDimensions: '18.2–18.4 × 24 cm',
    outerWidthCm: 23.4,
    outerHeightCm: 28.4,
    unitPrice: 449,
  },
  baby: {
    id: 'baby',
    name: 'Baby',
    outerDimensions: '18 × 23.8 cm',
    innerDimensions: '14.4 × 19.4 cm',
    outerWidthCm: 18,
    outerHeightCm: 23.8,
    unitPrice: 329,
  },
  small: {
    id: 'small',
    name: 'Small',
    outerDimensions: '15.9 × 20.8 cm',
    innerDimensions: '12.6 × 16.5 cm',
    outerWidthCm: 15.9,
    outerHeightCm: 20.8,
    unitPrice: 249,
  },
};

export const GALLERY_LEVELS_META: {
  id: GalleryWallLevel;
  label: string;
  rangeLabel: string;
  description: string;
}[] = [
  {
    id: 'Level 1',
    label: 'Level 1 · Minimal',
    rangeLabel: '3–5 Frames',
    description: 'Clean minimal compositions for bedside, study desks & compact walls.',
  },
  {
    id: 'Level 2',
    label: 'Level 2 · Small',
    rangeLabel: '5–7 Frames',
    description: 'Balanced portrait and landscape groupings for modern bedrooms & consoles.',
  },
  {
    id: 'Level 3',
    label: 'Level 3 · Medium',
    rangeLabel: '8–10 Frames',
    description: 'Asymmetrical living room centerpieces mixing bold and intimate frames.',
  },
  {
    id: 'Level 4',
    label: 'Level 4 · Large',
    rangeLabel: '10–14 Frames',
    description: 'Creative multi-size salon walls designed for spacious lounges & lofts.',
  },
  {
    id: 'Level 5',
    label: 'Level 5 · Premium',
    rangeLabel: '14–18 Frames',
    description: 'Full statement museum-grade gallery walls for grand interiors.',
  },
];

export const GALLERY_THEMES_LIST: GalleryPosterTheme[] = [
  'Minimalist & Aesthetic',
  'Black & White Photography',
  'Vintage & Retro',
  'Typography & Motivational',
  'Abstract Art',
  'Japanese & Japandi',
  'Music & Pop Culture',
  'Automotive & Street Art',
  'Nature & Landscape',
  'Modern Graphic Art',
];

export interface GalleryFramePlacement {
  slotNumber: number;
  tier: WalloraFrameTier;
  orientation: 'portrait' | 'landscape';
  xCm: number;
  yCm: number;
  artworkImage: string;
  artworkTitle?: string;
  artworkCategory?: string;
  artworkId?: string;
  artworkAspectRatio?: number;
  frameColor?: 'black' | 'white';
}

export interface GalleryWallCollection {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  level: GalleryWallLevel;
  theme: GalleryPosterTheme;
  roomStyle: string;
  wallTone: GalleryWallTone;
  furnitureMood?: GalleryFurnitureMood;
  totalFrames: number;
  price: number;
  originalPrice: number;
  bestSeller?: boolean;
  frameStyle: 'Minimalist' | 'Gallery Classic' | 'Architectural';
  availableFinishes: string[];
  placements: GalleryFramePlacement[];
  previewPhotos: string[];
}

export function getPlacementDimsCm(placement: GalleryFramePlacement): { w: number; h: number } {
  const spec = WALLORA_FRAME_SPECS[placement.tier];
  return placement.orientation === 'landscape'
    ? { w: spec.outerHeightCm, h: spec.outerWidthCm }
    : { w: spec.outerWidthCm, h: spec.outerHeightCm };
}

export function getSizeBreakdown(placements: GalleryFramePlacement[]) {
  const counts: Record<WalloraFrameTier, number> = {
    large: 0,
    medium: 0,
    baby: 0,
    small: 0,
  };
  placements.forEach((p) => {
    counts[p.tier] += 1;
  });
  return (Object.keys(counts) as WalloraFrameTier[])
    .filter((k) => counts[k] > 0)
    .map((tier) => ({
      tier,
      count: counts[tier],
      spec: WALLORA_FRAME_SPECS[tier],
    }));
}

/**
 * Dynamic asset-folder mapping for all 10 WALLORA gallery wall poster themes.
 */
const THEME_CATEGORY_MAP: Record<GalleryPosterTheme, string[]> = {
  'Minimalist & Aesthetic': ['Minimalist Collection', 'Aesthetic Prints', 'Signature Art Prints'],
  'Black & White Photography': ['Architecture & Cityscapes', 'Fashion & Portraits', 'Minimalist Collection'],
  'Vintage & Retro': ['Vintage & Retro', 'Movies & Cinema', 'Desi Aesthetics'],
  'Typography & Motivational': ['Typography Art', 'Gym & Motivational', 'Sports & Legends'],
  'Abstract Art': ['Abstract Art', 'Signature Art Prints', 'Aesthetic Prints'],
  'Japanese & Japandi': ['Floral & Botanical', 'Nature & Landscapes', 'Minimalist Collection'],
  'Music & Pop Culture': ['Music & Legends', 'Movies & Cinema', 'Anime & Gaming'],
  'Automotive & Street Art': ['Cars & Automotive', 'Bikes & Superbikes', 'Signature Art Prints'],
  'Nature & Landscape': ['Nature & Landscapes', 'Floral & Botanical', 'Aesthetic Prints'],
  'Modern Graphic Art': ['Signature Art Prints', 'Desi Aesthetics', 'Sports & Legends'],
};

type RawAssetProduct = ReturnType<typeof getRawProducts>[number];

const allRawCatalog: RawAssetProduct[] = getRawProducts();
const posterAspectById = new Map<string, number>();
for (const rp of getRawPosters()) {
  const ratio = getPosterAspectRatio(rp.folder ? `${rp.folder}/${rp.filename}` : rp.filename);
  posterAspectById.set(rp.id, ratio);
}

const getItemRatio = (item: RawAssetProduct): number =>
  posterAspectById.get(item.id) ?? 0.72;

const TIER_INNER_RATIO: Record<WalloraFrameTier, number> = {
  large: 19 / 29.2,
  medium: 18.3 / 24,
  baby: 14.4 / 19.4,
  small: 12.6 / 16.5,
};

const globallyAssignedIds = new Set<string>();

function pickPostersForSlots(
  theme: GalleryPosterTheme,
  slots: SlotTemplate[]
): RawAssetProduct[] {
  const preferredCats = THEME_CATEGORY_MAP[theme] || ['Signature Art Prints'];
  const primaryPool: RawAssetProduct[] = [];
  const seenInPool = new Set<string>();

  for (const catName of preferredCats) {
    for (const item of allRawCatalog) {
      if (!seenInPool.has(item.id) && matchesCategoryName(item, catName)) {
        seenInPool.add(item.id);
        primaryPool.push(item);
      }
    }
  }

  // Backup across entire catalog only if theme pool is smaller than needed
  for (const item of allRawCatalog) {
    if (!seenInPool.has(item.id)) {
      seenInPool.add(item.id);
      primaryPool.push(item);
    }
  }

  const usedInWall = new Set<string>();

  return slots.map((slot) => {
    const baseRatio = TIER_INNER_RATIO[slot.tier] || 0.74;
    const targetRatio = slot.orientation === 'landscape' ? 1 / baseRatio : baseRatio;

    const orientationMatches = (item: RawAssetProduct) => {
      const r = getItemRatio(item);
      return slot.orientation === 'landscape' ? r >= 1.02 : r <= 0.96;
    };

    const pickFrom = (candidates: RawAssetProduct[]) => {
      if (candidates.length === 0) return undefined;
      return [...candidates].sort((a, b) => {
        const da = Math.abs(getItemRatio(a) - targetRatio);
        const db = Math.abs(getItemRatio(b) - targetRatio);
        return da - db;
      })[0];
    };

    // Tier 1: Same orientation + standard poster proportion (diff <= 0.14) + not yet used globally
    let picked = pickFrom(
      primaryPool.filter(
        (item) =>
          !usedInWall.has(item.id) &&
          !globallyAssignedIds.has(item.id) &&
          orientationMatches(item) &&
          Math.abs(getItemRatio(item) - targetRatio) <= 0.14
      )
    );

    // Tier 2: Same orientation + not yet used globally
    if (!picked) {
      picked = pickFrom(
        primaryPool.filter(
          (item) =>
            !usedInWall.has(item.id) &&
            !globallyAssignedIds.has(item.id) &&
            orientationMatches(item)
        )
      );
    }

    // Tier 3: Same orientation + unique within this wall
    if (!picked) {
      picked = pickFrom(
        primaryPool.filter((item) => !usedInWall.has(item.id) && orientationMatches(item))
      );
    }

    // Tier 4: Any unique poster within this wall
    if (!picked) {
      picked = pickFrom(primaryPool.filter((item) => !usedInWall.has(item.id))) || primaryPool[0];
    }

    if (picked) {
      usedInWall.add(picked.id);
      globallyAssignedIds.add(picked.id);
    }
    return picked;
  });
}

function getThemePosterPool(theme: GalleryPosterTheme): RawAssetProduct[] {
  const preferredCats = THEME_CATEGORY_MAP[theme] || ['Signature Art Prints'];
  const pool: RawAssetProduct[] = [];
  const seen = new Set<string>();
  for (const catName of preferredCats) {
    for (const item of allRawCatalog) {
      if (!seen.has(item.id) && matchesCategoryName(item, catName)) {
        seen.add(item.id);
        pool.push(item);
      }
    }
  }
  for (const item of allRawCatalog) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      pool.push(item);
    }
  }
  return pool;
}

/**
 * Generates a fresh set of non-repeating, orientation-matched posters for a gallery wall
 * each time the user clicks "Change Posters" (controlled by seed >= 1).
 */
export function shuffleCollectionPlacements(
  collection: GalleryWallCollection,
  seed: number
): GalleryFramePlacement[] {
  if (seed <= 0) return collection.placements;
  const pool = getThemePosterPool(collection.theme);
  const usedUrls = new Set<string>();
  const usedIds = new Set<string>();

  return collection.placements.map((slot, idx) => {
    const baseRatio = TIER_INNER_RATIO[slot.tier] || 0.74;
    const targetRatio = slot.orientation === 'landscape' ? 1 / baseRatio : baseRatio;

    const matching = pool.filter((item) => {
      const r = getItemRatio(item);
      const oriOk = slot.orientation === 'landscape' ? r >= 1.02 : r <= 0.96;
      return oriOk && Math.abs(r - targetRatio) <= 0.16;
    });
    const oriOnly = pool.filter((item) => {
      const r = getItemRatio(item);
      return slot.orientation === 'landscape' ? r >= 1.02 : r <= 0.96;
    });
    const candidates = matching.length >= collection.placements.length ? matching : oriOnly;
    const activePool = candidates.length > 0 ? candidates : pool;

    let picked: RawAssetProduct | undefined;
    const stride = 5;
    const startOffset = (seed * stride + idx * 3) % activePool.length;
    for (let step = 0; step < activePool.length; step++) {
      const cand = activePool[(startOffset + step) % activePool.length];
      if (!usedIds.has(cand.id) && !usedUrls.has(cand.image) && cand.image !== slot.artworkImage) {
        picked = cand;
        break;
      }
    }
    if (!picked) {
      picked =
        activePool.find((c) => !usedIds.has(c.id) && !usedUrls.has(c.image)) ||
        activePool[startOffset];
    }

    if (picked) {
      usedIds.add(picked.id);
      usedUrls.add(picked.image);
    }

    return {
      ...slot,
      artworkImage: picked?.image || slot.artworkImage,
      artworkTitle: picked?.title || slot.artworkTitle,
      artworkCategory: picked?.category || slot.artworkCategory,
      artworkId: picked?.id || slot.artworkId,
      artworkAspectRatio: picked ? getItemRatio(picked) : slot.artworkAspectRatio,
    };
  });
}

/**
 * Cycles the artwork inside a single gallery wall frame slot when clicked,
 * skipping posters already displayed in other slots of the same wall.
 */
export function cycleSlotPoster(
  collection: GalleryWallCollection,
  currentPlacements: GalleryFramePlacement[],
  slotNumber: number,
  clickStep: number = 1
): GalleryFramePlacement[] {
  const target = currentPlacements.find((p) => p.slotNumber === slotNumber);
  if (!target) return currentPlacements;

  const pool = getThemePosterPool(collection.theme);
  const baseRatio = TIER_INNER_RATIO[target.tier] || 0.74;
  const targetRatio = target.orientation === 'landscape' ? 1 / baseRatio : baseRatio;

  const matching = pool.filter((item) => {
    const r = getItemRatio(item);
    const oriOk = target.orientation === 'landscape' ? r >= 1.02 : r <= 0.96;
    return oriOk && Math.abs(r - targetRatio) <= 0.16;
  });
  const oriOnly = pool.filter((item) => {
    const r = getItemRatio(item);
    return target.orientation === 'landscape' ? r >= 1.02 : r <= 0.96;
  });
  const candidates = matching.length >= 6 ? matching : oriOnly.length > 0 ? oriOnly : pool;

  const otherImages = new Set(
    currentPlacements
      .filter((p) => p.slotNumber !== slotNumber)
      .map((p) => p.artworkImage)
  );
  const currentIdx = candidates.findIndex((c) => c.image === target.artworkImage);
  const baseIdx = currentIdx >= 0 ? currentIdx : 0;

  let nextArt: RawAssetProduct | undefined;
  for (let offset = 1; offset <= candidates.length; offset++) {
    const cand = candidates[(baseIdx + offset + clickStep - 1) % candidates.length];
    if (!otherImages.has(cand.image) && cand.image !== target.artworkImage) {
      nextArt = cand;
      break;
    }
  }
  if (!nextArt) {
    nextArt = candidates[(baseIdx + clickStep) % candidates.length];
  }

  return currentPlacements.map((p) =>
    p.slotNumber === slotNumber && nextArt
      ? {
          ...p,
          artworkImage: nextArt.image,
          artworkTitle: nextArt.title,
          artworkCategory: nextArt.category,
          artworkId: nextArt.id,
          artworkAspectRatio: getItemRatio(nextArt),
        }
      : p
  );
}

interface SlotTemplate {
  tier: WalloraFrameTier;
  orientation: 'portrait' | 'landscape';
  xCm: number;
  yCm: number;
  frameColor?: 'black' | 'white';
}

function hydratePlacements(
  theme: GalleryPosterTheme,
  slots: SlotTemplate[]
): GalleryFramePlacement[] {
  const artworks = pickPostersForSlots(theme, slots);
  return slots.map((slot, idx) => {
    const art = artworks[idx] || artworks[idx % Math.max(1, artworks.length)];
    return {
      slotNumber: idx + 1,
      tier: slot.tier,
      orientation: slot.orientation,
      xCm: slot.xCm,
      yCm: slot.yCm,
      frameColor: slot.frameColor,
      artworkImage: art?.image || '',
      artworkTitle: art?.title || `${theme} Print #${idx + 1}`,
      artworkCategory: art?.category || theme,
      artworkId: art?.id,
      artworkAspectRatio: art ? getItemRatio(art) : 0.72,
    };
  });
}

function computeCollectionPrice(slots: SlotTemplate[]): { price: number; originalPrice: number } {
  const totalUnit = slots.reduce((sum, s) => sum + WALLORA_FRAME_SPECS[s.tier].unitPrice, 0);
  const price = Math.round((totalUnit * 0.88) / 50) * 50 - 1;
  const originalPrice = Math.round((totalUnit * 1.32) / 50) * 50 - 1;
  return { price, originalPrice };
}

interface CollectionBlueprint {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  level: GalleryWallLevel;
  theme: GalleryPosterTheme;
  roomStyle: string;
  wallTone: GalleryWallTone;
  furnitureMood: GalleryFurnitureMood;
  frameStyle: 'Minimalist' | 'Gallery Classic' | 'Architectural';
  availableFinishes: string[];
  bestSeller?: boolean;
  fixedPrice?: { price: number; originalPrice: number };
  previewPhotos: string[];
  slots: SlotTemplate[];
}

const BLUEPRINTS: CollectionBlueprint[] = [
  // ======================== LEVEL 1: MINIMAL (3-5 Frames) ========================
  {
    id: 'gw-classic-trio',
    slug: 'classic-trio',
    name: 'Classic Trio',
    subtitle: '3-Frame Minimalist Living Room Set',
    description:
      'Three perfectly proportioned Large (Tall) frames aligned horizontally with balanced spacing for understated elegance above a sofa or dining console.',
    level: 'Level 1',
    theme: 'Minimalist & Aesthetic',
    roomStyle: 'Living Room Above Sofa',
    wallTone: 'ivory',
    furnitureMood: 'sofa',
    frameStyle: 'Minimalist',
    availableFinishes: ['Curated Mix', 'Matte Black', 'Studio White'],
    bestSeller: true,
    fixedPrice: { price: 1499, originalPrice: 2199 },
    previewPhotos: [WALL_GALLERY_PHOTOS.classicTrioMusic, WALL_GALLERY_PHOTOS.balancedFiveLiving],
    slots: [
      { tier: 'large', orientation: 'portrait', xCm: 0, yCm: 0, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 27, yCm: 0, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 54, yCm: 0, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-modern-grid',
    slug: 'modern-grid',
    name: 'Modern Grid',
    subtitle: '4-Frame Symmetrical 2×2 Quartet',
    description:
      'Crisp 2×2 architectural symmetry using four Medium WALLORA frames. Ideal for home offices, reading nooks, and serene bedrooms.',
    level: 'Level 1',
    theme: 'Nature & Landscape',
    roomStyle: 'Modern Study & Dining Wall',
    wallTone: 'warm-beige',
    furnitureMood: 'console',
    frameStyle: 'Gallery Classic',
    availableFinishes: ['Curated Mix', 'Matte Black', 'Studio White'],
    bestSeller: true,
    fixedPrice: { price: 1649, originalPrice: 2399 },
    previewPhotos: [WALL_GALLERY_PHOTOS.modernGridFamily, WALL_GALLERY_PHOTOS.templateSofaGrid],
    slots: [
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 27.4, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 32.4, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 27.4, yCm: 32.4, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-square-cluster',
    slug: 'square-cluster',
    name: 'Square Cluster',
    subtitle: '4-Frame Mixed Proportion Quartet',
    description:
      'A serene minimalist cluster pairing two Medium portrait frames with portrait and landscape Baby accents against a clean ivory plaster wall.',
    level: 'Level 1',
    theme: 'Japanese & Japandi',
    roomStyle: 'Minimalist Bedroom Wall',
    wallTone: 'warm-white',
    furnitureMood: 'console',
    frameStyle: 'Minimalist',
    availableFinishes: ['Curated Mix', 'Matte Black', 'Studio White'],
    fixedPrice: { price: 1449, originalPrice: 2099 },
    previewPhotos: [WALL_GALLERY_PHOTOS.squareClusterSage, WALL_GALLERY_PHOTOS.monochromeChair],
    slots: [
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 0, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 27, yCm: 2, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 5.4, yCm: 32, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 27, yCm: 29.5, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-sunlit-desk-five',
    slug: 'sunlit-desk-five',
    name: 'Sunlit Studio Desk Five',
    subtitle: '5-Frame Workspace & Creator Desk Wall',
    description:
      'Inspired by your own moody desk layout: three tight upper frames anchored over two commanding lower portrait frames above a warm timber desk.',
    level: 'Level 1',
    theme: 'Modern Graphic Art',
    roomStyle: 'Study Desk & Creator Setup',
    wallTone: 'warm-beige',
    furnitureMood: 'desk',
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    bestSeller: true,
    previewPhotos: [WALL_GALLERY_PHOTOS.deskHeroFive, WALL_GALLERY_PHOTOS.sportsLuxurySofa],
    slots: [
      { tier: 'baby', orientation: 'portrait', xCm: 0, yCm: 6, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 22, yCm: 2, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 49.5, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 8, yCm: 34.5, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 36, yCm: 37.5, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-balanced-five',
    slug: 'balanced-five',
    name: 'Balanced Five',
    subtitle: '5-Frame Centerpiece Living Collection',
    description:
      'Anchored by a central Large (Tall) frame flanked symmetrically by Medium and Baby frames for an effortless gallery aesthetic.',
    level: 'Level 1',
    theme: 'Abstract Art',
    roomStyle: 'Master Living Room',
    wallTone: 'warm-beige',
    furnitureMood: 'sofa',
    frameStyle: 'Architectural',
    availableFinishes: ['Curated Mix', 'Matte Black', 'Studio White'],
    bestSeller: true,
    fixedPrice: { price: 1999, originalPrice: 2899 },
    previewPhotos: [WALL_GALLERY_PHOTOS.balancedFiveLiving, WALL_GALLERY_PHOTOS.sportsLuxurySofa],
    slots: [
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 2.5, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 2.7, yCm: 34.5, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 27.4, yCm: 12, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 54.4, yCm: 2.5, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 54.4, yCm: 30, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-l-shape-layout',
    slug: 'l-shape-layout',
    name: 'L-Shape Layout',
    subtitle: '5-Frame Corner & Console Arrangement',
    description:
      'Designed to frame reading corners, entry consoles, or studio armchairs with sweeping L-shaped architectural rhythm.',
    level: 'Level 1',
    theme: 'Black & White Photography',
    roomStyle: 'Entryway & Reading Corner',
    wallTone: 'taupe',
    furnitureMood: 'console',
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    fixedPrice: { price: 1849, originalPrice: 2699 },
    previewPhotos: [WALL_GALLERY_PHOTOS.moodyCinemaCorner, WALL_GALLERY_PHOTOS.vinylDarkSideboard],
    slots: [
      { tier: 'large', orientation: 'portrait', xCm: 0, yCm: 0, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 0, yCm: 37.5, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 27, yCm: 14, frameColor: 'white' },
      { tier: 'large', orientation: 'portrait', xCm: 54.5, yCm: 19, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 27, yCm: 46, frameColor: 'black' },
    ],
  },

  // ======================== LEVEL 2: SMALL (5-7 Frames) ========================
  {
    id: 'gw-vertical-cascade',
    slug: 'vertical-cascade',
    name: 'Vertical Cascade',
    subtitle: '4-to-5 Frame Pillar & Corridor Stack',
    description:
      'Tailored for narrow wall pillars and bedrooms with layered vertical alignment.',
    level: 'Level 2',
    theme: 'Vintage & Retro',
    roomStyle: 'Bedroom & Hallway Pillar',
    wallTone: 'ivory',
    furnitureMood: 'console',
    frameStyle: 'Minimalist',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    fixedPrice: { price: 1599, originalPrice: 2299 },
    previewPhotos: [WALL_GALLERY_PHOTOS.deskHeroFive, WALL_GALLERY_PHOTOS.musicTravelLiving],
    slots: [
      { tier: 'large', orientation: 'portrait', xCm: 0, yCm: 0, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 26.5, yCm: 9.7, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 2.5, yCm: 37, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 24, yCm: 37, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-creative-five',
    slug: 'creative-five',
    name: 'Creative Five',
    subtitle: '5-Frame Mixed Portrait & Landscape Mix',
    description:
      'Dynamic interplay of landscape and portrait frames mixing Large, Baby, and Small profiles for modern bedrooms.',
    level: 'Level 2',
    theme: 'Automotive & Street Art',
    roomStyle: 'Creative Studio & Bedroom',
    wallTone: 'soft-grey',
    furnitureMood: 'desk',
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    fixedPrice: { price: 1799, originalPrice: 2599 },
    previewPhotos: [WALL_GALLERY_PHOTOS.gooseWarmSideboard, WALL_GALLERY_PHOTOS.vinylDarkSideboard],
    slots: [
      { tier: 'large', orientation: 'portrait', xCm: 0, yCm: 0, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 27, yCm: 4, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 0, yCm: 37.5, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 20, yCm: 37.5, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 49, yCm: 14, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-symmetric-grid',
    slug: 'symmetric-grid',
    name: 'Symmetric 3×2 Console Grid',
    subtitle: '6-Frame Precision Sideboard Exhibition',
    description:
      'Six crisp uniform WALLORA frames in a tight 3×2 grid above a cream sideboard — clean museum rhythm with crisp graphic contrast.',
    level: 'Level 2',
    theme: 'Typography & Motivational',
    roomStyle: 'Bedroom & Dining Credenza',
    wallTone: 'warm-white',
    furnitureMood: 'console',
    frameStyle: 'Gallery Classic',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    bestSeller: true,
    fixedPrice: { price: 2499, originalPrice: 3499 },
    previewPhotos: [WALL_GALLERY_PHOTOS.mixMatchLiving, WALL_GALLERY_PHOTOS.templateSofaGrid],
    slots: [
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 27.4, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 54.8, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 32.4, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 27.4, yCm: 32.4, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 54.8, yCm: 32.4, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-horizontal-flow',
    slug: 'horizontal-flow',
    name: 'Horizontal Flow',
    subtitle: '6-Frame Panoramic Sofa & Bed Headboard',
    description:
      'Low-profile horizontal expanse mixing landscape and portrait orientations across a warm beige bedroom or sofa wall.',
    level: 'Level 2',
    theme: 'Nature & Landscape',
    roomStyle: 'King Bed & Wide Sofa Wall',
    wallTone: 'warm-beige',
    furnitureMood: 'sofa',
    frameStyle: 'Minimalist',
    availableFinishes: ['Curated Mix', 'Matte Black', 'Studio White'],
    fixedPrice: { price: 1949, originalPrice: 2799 },
    previewPhotos: [WALL_GALLERY_PHOTOS.minimalArchConsole, WALL_GALLERY_PHOTOS.musicTravelLiving],
    slots: [
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 0, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 3.5, yCm: 32, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 27.5, yCm: 4, frameColor: 'white' },
      { tier: 'baby', orientation: 'portrait', xCm: 27.5, yCm: 31.5, frameColor: 'white' },
      { tier: 'small', orientation: 'portrait', xCm: 49.5, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 49.5, yCm: 24.5, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-staircase-flow',
    slug: 'staircase-flow',
    name: 'Staircase Flow',
    subtitle: '6-Frame Ascending Foyer Composition',
    description:
      'Organic ascending six-frame layout engineered to echo staircases, hallways, and tall entrance walls.',
    level: 'Level 2',
    theme: 'Vintage & Retro',
    roomStyle: 'Staircase & Foyer Wall',
    wallTone: 'warm-beige',
    furnitureMood: 'bench',
    frameStyle: 'Gallery Classic',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    fixedPrice: { price: 2299, originalPrice: 3299 },
    previewPhotos: [WALL_GALLERY_PHOTOS.italianMuseumWall, WALL_GALLERY_PHOTOS.minimalArchConsole],
    slots: [
      { tier: 'small', orientation: 'portrait', xCm: 0, yCm: 36, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 19.5, yCm: 24, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 19.5, yCm: 56, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 46.5, yCm: 12, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 46.5, yCm: 49, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 73, yCm: 0, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-bold-type-seven',
    slug: 'bold-type-seven',
    name: 'Bold Type Sanctuary',
    subtitle: '7-Frame Editorial Typography Arrangement',
    description:
      'Seven tall matte-black frames arranged in an ascending 2+3+2 pillar rhythm above a warm oak sideboard and linen sofa.',
    level: 'Level 2',
    theme: 'Typography & Motivational',
    roomStyle: 'Modern Living Room Sideboard',
    wallTone: 'warm-beige',
    furnitureMood: 'sofa',
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    bestSeller: true,
    previewPhotos: [WALL_GALLERY_PHOTOS.gooseWarmSideboard, WALL_GALLERY_PHOTOS.classicTrioMusic],
    slots: [
      { tier: 'baby', orientation: 'portrait', xCm: 0, yCm: 14, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 41, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 26, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 26, yCm: 31.5, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 26, yCm: 63, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 52.5, yCm: 18, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 52.5, yCm: 45, frameColor: 'black' },
    ],
  },

  // ======================== LEVEL 3: MEDIUM (8-10 Frames) ========================
  {
    id: 'gw-sunlit-serene-eight',
    slug: 'sunlit-serene-eight',
    name: 'Sunlit Serene Gallery (8 Frames)',
    subtitle: 'Your Signature Asymmetric Console & Sofa Wall',
    description:
      'Inspired by your own sunlit gallery wall design: eight framed pieces blending Large anchors, Medium editions, and crisp Baby accents in warm daylight over a minimal lounge sofa.',
    level: 'Level 3',
    theme: 'Japanese & Japandi',
    roomStyle: 'Sunlit Living Room Sofa & Console',
    wallTone: 'warm-white',
    furnitureMood: 'sofa',
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    bestSeller: true,
    previewPhotos: [WALL_GALLERY_PHOTOS.templateSofaGrid, WALL_GALLERY_PHOTOS.minimalArchConsole],
    slots: [
      { tier: 'baby', orientation: 'portrait', xCm: 0, yCm: 10, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 22, yCm: 0, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 49, yCm: 11, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 71, yCm: 2, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 0, yCm: 38, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 26, yCm: 38, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 47, yCm: 38, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 74, yCm: 40, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-wide-statement',
    slug: 'wide-statement',
    name: 'Wide Statement',
    subtitle: '8-Frame Estate Wall Set',
    description:
      'Combining all four signature WALLORA frame sizes in a symmetrical charcoal living room showcase.',
    level: 'Level 3',
    theme: 'Automotive & Street Art',
    roomStyle: 'Grand Living Room Sofa Wall',
    wallTone: 'charcoal',
    furnitureMood: 'sofa',
    frameStyle: 'Gallery Classic',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    bestSeller: true,
    fixedPrice: { price: 2999, originalPrice: 4399 },
    previewPhotos: [WALL_GALLERY_PHOTOS.estateBlackWhiteSofa, WALL_GALLERY_PHOTOS.templateSofaGrid],
    slots: [
      { tier: 'small', orientation: 'portrait', xCm: 0, yCm: 4, frameColor: 'white' },
      { tier: 'baby', orientation: 'portrait', xCm: 0, yCm: 28.5, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 22, yCm: 0, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 25.5, yCm: 37, frameColor: 'white' },
      { tier: 'medium', orientation: 'portrait', xCm: 48.5, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 48.5, yCm: 32, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 75.5, yCm: 3, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 75.5, yCm: 40, frameColor: 'white' },
    ],
  },
  {
    id: 'gw-bauhaus-salon-nine',
    slug: 'bauhaus-salon-nine',
    name: 'Bauhaus Salon Nine',
    subtitle: '9-Frame Asymmetrical Designer Cluster',
    description:
      'Structured asymmetric grouping of portrait frames against soft architectural grey plaster.',
    level: 'Level 3',
    theme: 'Abstract Art',
    roomStyle: 'Architect Studio & Lounge',
    wallTone: 'soft-grey',
    furnitureMood: 'desk',
    frameStyle: 'Minimalist',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    previewPhotos: [WALL_GALLERY_PHOTOS.mixMatchLiving, WALL_GALLERY_PHOTOS.balancedFiveLiving],
    slots: [
      { tier: 'baby', orientation: 'portrait', xCm: 25, yCm: 0, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 2, yCm: 10, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 51, yCm: 8, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 78, yCm: 12, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 97.5, yCm: 12, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 35, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 25, yCm: 27.5, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 51.5, yCm: 40, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 78.5, yCm: 36.5, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-sunlit-charcoal-nine',
    slug: 'sunlit-charcoal-nine',
    name: 'Monochrome Loft Nine',
    subtitle: '9-Frame Contrast Sofa Arrangement',
    description:
      'Nine balanced monochrome artworks with crisp black and studio white frames tailored for modern grey living rooms.',
    level: 'Level 3',
    theme: 'Black & White Photography',
    roomStyle: 'Modern Grey Living Room',
    wallTone: 'soft-grey',
    furnitureMood: 'sofa',
    frameStyle: 'Architectural',
    availableFinishes: ['Curated Mix', 'Matte Black', 'Studio White'],
    previewPhotos: [WALL_GALLERY_PHOTOS.diamondCenterSofa, WALL_GALLERY_PHOTOS.monochromeChair],
    slots: [
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 8, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 27, yCm: 0, frameColor: 'white' },
      { tier: 'medium', orientation: 'portrait', xCm: 53.5, yCm: 2, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 80.5, yCm: 0, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 102, yCm: 3, frameColor: 'white' },
      { tier: 'baby', orientation: 'portrait', xCm: 2.5, yCm: 40, frameColor: 'white' },
      { tier: 'large', orientation: 'portrait', xCm: 27, yCm: 24.5, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 53.5, yCm: 34, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 80.5, yCm: 27.5, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-atelier-horizon-ten',
    slug: 'atelier-horizon-ten',
    name: 'Atelier Horizon Ten (10 Frames)',
    subtitle: '10-Frame Editorial Living Room Panorama',
    description:
      'Ten thoughtfully spaced portrait frames blending Large, Medium, Baby, and Small profiles across five architectural columns for modern living spaces.',
    level: 'Level 3',
    theme: 'Nature & Landscape',
    roomStyle: 'Open Living Room Wall',
    wallTone: 'warm-white',
    furnitureMood: 'sofa',
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    bestSeller: true,
    previewPhotos: [WALL_GALLERY_PHOTOS.minimalArchConsole, WALL_GALLERY_PHOTOS.templateSofaGrid],
    slots: [
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 4, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 2.5, yCm: 36, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 27, yCm: 0, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 30.5, yCm: 37, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 54, yCm: 2, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 54, yCm: 26.5, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 81, yCm: 0, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 81, yCm: 32, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 108, yCm: 5, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 108, yCm: 32.5, frameColor: 'black' },
    ],
  },

  // ======================== LEVEL 4: LARGE (10-14 Frames) ========================
  {
    id: 'gw-culture-vinyl-twelve',
    slug: 'culture-vinyl-twelve',
    name: 'Culture & Vinyl Wall (12 Frames)',
    subtitle: '12-Frame Eclectic Pop, Cinema & Music Salon',
    description:
      'High-impact twelve-frame wall combining hero music, film, and street icons in tight gallery spacing over a lounge corner.',
    level: 'Level 4',
    theme: 'Music & Pop Culture',
    roomStyle: 'Music Lounge & Listening Corner',
    wallTone: 'ivory',
    furnitureMood: 'sofa',
    frameStyle: 'Gallery Classic',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    bestSeller: true,
    previewPhotos: [WALL_GALLERY_PHOTOS.vinylDarkSideboard, WALL_GALLERY_PHOTOS.musicTravelLiving],
    slots: [
      { tier: 'large', orientation: 'portrait', xCm: 0, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 26.5, yCm: 0, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 53.5, yCm: 2, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 75, yCm: 8, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 37, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 26.5, yCm: 32, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 53.5, yCm: 29.5, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 53.5, yCm: 54, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 75, yCm: 35.5, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 0, yCm: 69, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 26.5, yCm: 64, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 75, yCm: 72.5, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-heritage-garage-twelve',
    slug: 'heritage-garage-twelve',
    name: 'Heritage Garage Twelve',
    subtitle: '12-Frame Automotive & Vintage Collection',
    description:
      'Commanding twelve-frame collector layout combining curated vintage graphics and tall portrait masterpieces for studios and dens.',
    level: 'Level 4',
    theme: 'Vintage & Retro',
    roomStyle: 'Collector Lounge & Media Room',
    wallTone: 'warm-beige',
    furnitureMood: 'sofa',
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    previewPhotos: [WALL_GALLERY_PHOTOS.moodyCinemaCorner, WALL_GALLERY_PHOTOS.italianMuseumWall],
    slots: [
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 0, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 0, yCm: 32, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 27, yCm: 0, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 27, yCm: 27.5, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 27, yCm: 55, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 49, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 49, yCm: 37, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 76, yCm: 3, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 76, yCm: 35, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 76, yCm: 62.5, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 103, yCm: 8, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 103, yCm: 32.5, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-kinetic-abstract-fourteen',
    slug: 'kinetic-abstract-fourteen',
    name: 'Kinetic Abstract Salon (14 Frames)',
    subtitle: '14-Frame Asymmetric Contemporary Wall',
    description:
      'Museum-inspired fourteen-frame composition pairing dynamic geometric and abstract artworks with bold matte-black profiles.',
    level: 'Level 4',
    theme: 'Abstract Art',
    roomStyle: 'Luxury Living Room Sofa Wall',
    wallTone: 'warm-white',
    furnitureMood: 'sofa',
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Studio White', 'Curated Mix'],
    bestSeller: true,
    previewPhotos: [WALL_GALLERY_PHOTOS.balancedFiveLiving, WALL_GALLERY_PHOTOS.templateSofaGrid],
    slots: [
      { tier: 'baby', orientation: 'portrait', xCm: 0, yCm: 10, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 0, yCm: 37.5, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 62, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 27, yCm: 12, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 27, yCm: 39.5, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 27, yCm: 76.5, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 53.5, yCm: 0, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 53.5, yCm: 24.5, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 53.5, yCm: 56.5, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 80.5, yCm: 6, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 80.5, yCm: 33.5, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 80.5, yCm: 58, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 103, yCm: 10, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 103, yCm: 34.5, frameColor: 'black' },
    ],
  },

  // ======================== LEVEL 5: PREMIUM (14-18 Frames) ========================
  {
    id: 'gw-grand-spotlight-sixteen',
    slug: 'grand-spotlight-sixteen',
    name: 'Grand Spotlight Exhibition (16 Frames)',
    subtitle: '16-Frame Gallery Wall with Dual Mix Borders',
    description:
      'Museum-grade sixteen-frame panorama pairing crisp portrait photography, typography, and sculptural pieces in alternating matte black and studio white finishes.',
    level: 'Level 5',
    theme: 'Black & White Photography',
    roomStyle: 'Luxury Hallway & Cognac Bench Gallery',
    wallTone: 'taupe',
    furnitureMood: 'bench',
    frameStyle: 'Gallery Classic',
    availableFinishes: ['Curated Mix', 'Matte Black', 'Studio White'],
    bestSeller: true,
    previewPhotos: [WALL_GALLERY_PHOTOS.italianMuseumWall, WALL_GALLERY_PHOTOS.estateBlackWhiteSofa],
    slots: [
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 2, frameColor: 'white' },
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 34, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 0, yCm: 66, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 27, yCm: 0, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 27, yCm: 24.5, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 27, yCm: 52, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 27, yCm: 76.5, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 50, yCm: 4, frameColor: 'white' },
      { tier: 'small', orientation: 'portrait', xCm: 50, yCm: 41.5, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 50, yCm: 66, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 77, yCm: 0, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 77, yCm: 24.5, frameColor: 'white' },
      { tier: 'small', orientation: 'portrait', xCm: 77, yCm: 52, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 100, yCm: 0, frameColor: 'white' },
      { tier: 'medium', orientation: 'portrait', xCm: 100, yCm: 37, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 100, yCm: 69, frameColor: 'black' },
    ],
  },
  {
    id: 'gw-collectors-panorama-eighteen',
    slug: 'collectors-panorama-eighteen',
    name: "Collector's Panorama (18 Frames)",
    subtitle: '18-Frame Architectural Full-Wall Experience',
    description:
      'Our fullest eighteen-frame statement wall designed for open living rooms, combining bold Automotive, Abstract & Modern Graphic artwork into one gallery spectacle.',
    level: 'Level 5',
    theme: 'Automotive & Street Art',
    roomStyle: 'Flagship Living Room Centerpiece',
    wallTone: 'warm-beige',
    furnitureMood: 'sofa',
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Curated Mix', 'Studio White'],
    bestSeller: true,
    previewPhotos: [WALL_GALLERY_PHOTOS.templateSofaGrid, WALL_GALLERY_PHOTOS.sportsLuxurySofa],
    slots: [
      { tier: 'small', orientation: 'portrait', xCm: 0, yCm: 4, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 0, yCm: 28.5, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 56, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 27, yCm: 0, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 27, yCm: 32, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 27, yCm: 59.5, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 54, yCm: 2, frameColor: 'white' },
      { tier: 'medium', orientation: 'portrait', xCm: 54, yCm: 26.5, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 54, yCm: 58.5, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 81, yCm: 0, frameColor: 'black' },
      { tier: 'large', orientation: 'portrait', xCm: 81, yCm: 37, frameColor: 'black' },
      { tier: 'small', orientation: 'portrait', xCm: 81, yCm: 74, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 108, yCm: 2, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 108, yCm: 29.5, frameColor: 'white' },
      { tier: 'small', orientation: 'portrait', xCm: 108, yCm: 57, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 130, yCm: 0, frameColor: 'black' },
      { tier: 'baby', orientation: 'portrait', xCm: 130, yCm: 32, frameColor: 'black' },
      { tier: 'medium', orientation: 'portrait', xCm: 130, yCm: 59.5, frameColor: 'black' },
    ],
  },
];

export const GALLERY_WALL_COLLECTIONS: GalleryWallCollection[] = BLUEPRINTS.map((bp) => {
  const placements = hydratePlacements(bp.theme, bp.slots);
  const pricing = bp.fixedPrice || computeCollectionPrice(bp.slots);
  return {
    id: bp.id,
    slug: bp.slug,
    name: bp.name,
    subtitle: bp.subtitle,
    description: bp.description,
    level: bp.level,
    theme: bp.theme,
    roomStyle: bp.roomStyle,
    wallTone: bp.wallTone,
    furnitureMood: bp.furnitureMood,
    totalFrames: placements.length,
    price: pricing.price,
    originalPrice: pricing.originalPrice,
    bestSeller: bp.bestSeller,
    frameStyle: bp.frameStyle,
    availableFinishes: bp.availableFinishes,
    placements,
    previewPhotos: bp.previewPhotos,
  };
});
