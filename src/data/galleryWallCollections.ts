import { WALL_GALLERY_PHOTOS } from './wallGalleryPhotos';

export type WalloraFrameTier = 'large' | 'medium' | 'baby' | 'small';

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
 * Authoritative WALLORA Frame Dimensions Reference (never alter randomly)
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

export interface GalleryFramePlacement {
  slotNumber: number;
  tier: WalloraFrameTier;
  orientation: 'portrait' | 'landscape';
  xCm: number;
  yCm: number;
  artworkImage: string;
}

export interface GalleryWallCollection {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  roomStyle: string;
  wallTone: 'ivory' | 'warm-beige' | 'taupe' | 'charcoal';
  totalFrames: number;
  price: number;
  originalPrice: number;
  bestSeller?: boolean;
  frameStyle: 'Minimalist' | 'Gallery Classic' | 'Architectural';
  availableFinishes: string[];
  placements: GalleryFramePlacement[];
  previewPhotos: string[];
}

const ARTWORK_CURATION = {
  living1: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600&auto=format&fit=crop&q=80',
  living2: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&auto=format&fit=crop&q=80',
  living3: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=600&auto=format&fit=crop&q=80',
  botanical1: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=600&auto=format&fit=crop&q=80',
  arch1: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&auto=format&fit=crop&q=80',
  abstract1: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=600&auto=format&fit=crop&q=80',
  abstract2: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=600&auto=format&fit=crop&q=80',
  minimal1: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=600&auto=format&fit=crop&q=80',
  coastal1: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
  portrait1: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=600&auto=format&fit=crop&q=80',
  roomWide: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&auto=format&fit=crop&q=80',
  roomSofa: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200&auto=format&fit=crop&q=80',
  roomMinimal: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&auto=format&fit=crop&q=80',
};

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

export const GALLERY_WALL_COLLECTIONS: GalleryWallCollection[] = [
  {
    id: 'gw-classic-trio',
    slug: 'classic-trio',
    name: 'Classic Trio',
    subtitle: '3-Frame Architectural Living Room Set',
    description:
      'Three perfectly proportioned Large (Tall) frames aligned horizontally for effortless sophistication above a three-seater sofa or dining sideboard.',
    roomStyle: 'Living Room Above Sofa',
    wallTone: 'ivory',
    totalFrames: 3,
    price: 1499,
    originalPrice: 2199,
    bestSeller: true,
    frameStyle: 'Minimalist',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Warm Oak', 'Champagne Gold'],
    previewPhotos: [WALL_GALLERY_PHOTOS.classicTrioMusic, WALL_GALLERY_PHOTOS.balancedFiveLiving],
    placements: [
      { slotNumber: 1, tier: 'large', orientation: 'portrait', xCm: 0, yCm: 0, artworkImage: ARTWORK_CURATION.abstract1 },
      { slotNumber: 2, tier: 'large', orientation: 'portrait', xCm: 27, yCm: 0, artworkImage: ARTWORK_CURATION.living1 },
      { slotNumber: 3, tier: 'large', orientation: 'portrait', xCm: 54, yCm: 0, artworkImage: ARTWORK_CURATION.abstract2 },
    ],
  },
  {
    id: 'gw-modern-grid',
    slug: 'modern-grid',
    name: 'Modern Grid',
    subtitle: '4-Frame Symmetrical 2×2 Quartet',
    description:
      'Crisp 2×2 architectural symmetry using four Medium WALLORA frames. Ideal for home offices, dining corners, and serene bedrooms.',
    roomStyle: 'Modern Study & Dining Wall',
    wallTone: 'warm-beige',
    totalFrames: 4,
    price: 1649,
    originalPrice: 2399,
    bestSeller: true,
    frameStyle: 'Gallery Classic',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Warm Oak', 'Champagne Gold'],
    previewPhotos: [WALL_GALLERY_PHOTOS.modernGridFamily, WALL_GALLERY_PHOTOS.templateSofaGrid],
    placements: [
      { slotNumber: 1, tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 0, artworkImage: ARTWORK_CURATION.arch1 },
      { slotNumber: 2, tier: 'medium', orientation: 'portrait', xCm: 27.4, yCm: 0, artworkImage: ARTWORK_CURATION.botanical1 },
      { slotNumber: 3, tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 32.4, artworkImage: ARTWORK_CURATION.minimal1 },
      { slotNumber: 4, tier: 'medium', orientation: 'portrait', xCm: 27.4, yCm: 32.4, artworkImage: ARTWORK_CURATION.coastal1 },
    ],
  },
  {
    id: 'gw-square-cluster',
    slug: 'square-cluster',
    name: 'Square Cluster',
    subtitle: '4-Frame Mixed Proportion Ensemble',
    description:
      'A curated geometric cluster pairing two Medium frames with two Baby frames for balanced visual rhythm.',
    roomStyle: 'Bedroom Headboard Wall',
    wallTone: 'ivory',
    totalFrames: 4,
    price: 1449,
    originalPrice: 2099,
    frameStyle: 'Minimalist',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Warm Oak'],
    previewPhotos: [WALL_GALLERY_PHOTOS.squareClusterSage, WALL_GALLERY_PHOTOS.monochromeChair],
    placements: [
      { slotNumber: 1, tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 0, artworkImage: ARTWORK_CURATION.living2 },
      { slotNumber: 2, tier: 'baby', orientation: 'landscape', xCm: 27, yCm: 0, artworkImage: ARTWORK_CURATION.botanical1 },
      { slotNumber: 3, tier: 'baby', orientation: 'portrait', xCm: 5.4, yCm: 32, artworkImage: ARTWORK_CURATION.abstract1 },
      { slotNumber: 4, tier: 'medium', orientation: 'portrait', xCm: 27, yCm: 22, artworkImage: ARTWORK_CURATION.living3 },
    ],
  },
  {
    id: 'gw-balanced-five',
    slug: 'balanced-five',
    name: 'Balanced Five',
    subtitle: '5-Frame Centerpiece Living Collection',
    description:
      'Anchored by a central Large (Tall) frame flanked symmetrically by Medium and Baby frames for an elevated gallery aesthetic.',
    roomStyle: 'Master Living Room',
    wallTone: 'warm-beige',
    totalFrames: 5,
    price: 1999,
    originalPrice: 2899,
    bestSeller: true,
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Warm Oak', 'Champagne Gold'],
    previewPhotos: [WALL_GALLERY_PHOTOS.balancedFiveLiving, WALL_GALLERY_PHOTOS.sportsLuxurySofa],
    placements: [
      { slotNumber: 1, tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 2.5, artworkImage: ARTWORK_CURATION.abstract1 },
      { slotNumber: 2, tier: 'baby', orientation: 'portrait', xCm: 2.7, yCm: 34.5, artworkImage: ARTWORK_CURATION.botanical1 },
      { slotNumber: 3, tier: 'large', orientation: 'portrait', xCm: 27.4, yCm: 12, artworkImage: ARTWORK_CURATION.living1 },
      { slotNumber: 4, tier: 'baby', orientation: 'portrait', xCm: 54.4, yCm: 2.5, artworkImage: ARTWORK_CURATION.minimal1 },
      { slotNumber: 5, tier: 'medium', orientation: 'portrait', xCm: 54.4, yCm: 30, artworkImage: ARTWORK_CURATION.living3 },
    ],
  },
  {
    id: 'gw-l-shape-layout',
    slug: 'l-shape-layout',
    name: 'L-Shape Layout',
    subtitle: '5-Frame Corner & Console Arrangement',
    description:
      'Designed specifically to frame reading nooks, entry consoles, or corner sofas with sweeping L-shaped architectural balance.',
    roomStyle: 'Entryway & Reading Corner',
    wallTone: 'taupe',
    totalFrames: 5,
    price: 1849,
    originalPrice: 2699,
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Champagne Gold'],
    previewPhotos: [WALL_GALLERY_PHOTOS.moodyCinemaCorner, WALL_GALLERY_PHOTOS.vinylDarkSideboard],
    placements: [
      { slotNumber: 1, tier: 'large', orientation: 'portrait', xCm: 0, yCm: 0, artworkImage: ARTWORK_CURATION.portrait1 },
      { slotNumber: 2, tier: 'small', orientation: 'portrait', xCm: 0, yCm: 37, artworkImage: ARTWORK_CURATION.botanical1 },
      { slotNumber: 3, tier: 'medium', orientation: 'portrait', xCm: 19.5, yCm: 29.4, artworkImage: ARTWORK_CURATION.abstract2 },
      { slotNumber: 4, tier: 'large', orientation: 'portrait', xCm: 46.5, yCm: 24.3, artworkImage: ARTWORK_CURATION.living2 },
      { slotNumber: 5, tier: 'small', orientation: 'landscape', xCm: 73, yCm: 41.9, artworkImage: ARTWORK_CURATION.coastal1 },
    ],
  },
  {
    id: 'gw-vertical-cascade',
    slug: 'vertical-cascade',
    name: 'Vertical Cascade',
    subtitle: '4-Frame Hallway & Pillar Tower',
    description:
      'Tailored for narrow wall pillars, corridors, and beside floor-to-ceiling curtains with staggered vertical rhythm.',
    roomStyle: 'Narrow Hallway & Pillar',
    wallTone: 'ivory',
    totalFrames: 4,
    price: 1599,
    originalPrice: 2299,
    frameStyle: 'Minimalist',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Warm Oak'],
    previewPhotos: [WALL_GALLERY_PHOTOS.deskHeroFive, WALL_GALLERY_PHOTOS.musicTravelLiving],
    placements: [
      { slotNumber: 1, tier: 'large', orientation: 'portrait', xCm: 0, yCm: 0, artworkImage: ARTWORK_CURATION.arch1 },
      { slotNumber: 2, tier: 'baby', orientation: 'portrait', xCm: 26.5, yCm: 9.7, artworkImage: ARTWORK_CURATION.minimal1 },
      { slotNumber: 3, tier: 'baby', orientation: 'portrait', xCm: 2.5, yCm: 37, artworkImage: ARTWORK_CURATION.botanical1 },
      { slotNumber: 4, tier: 'large', orientation: 'portrait', xCm: 24, yCm: 37, artworkImage: ARTWORK_CURATION.living1 },
    ],
  },
  {
    id: 'gw-staircase-flow',
    slug: 'staircase-flow',
    name: 'Staircase Flow',
    subtitle: '6-Frame Ascending Gallery Wall',
    description:
      'An organic ascending six-frame composition engineered to echo the diagonal flow of staircases and expansive foyers.',
    roomStyle: 'Staircase & Foyer Wall',
    wallTone: 'warm-beige',
    totalFrames: 6,
    price: 2299,
    originalPrice: 3299,
    frameStyle: 'Gallery Classic',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Warm Oak'],
    previewPhotos: [WALL_GALLERY_PHOTOS.italianMuseumWall, WALL_GALLERY_PHOTOS.minimalArchConsole],
    placements: [
      { slotNumber: 1, tier: 'small', orientation: 'portrait', xCm: 0, yCm: 36, artworkImage: ARTWORK_CURATION.coastal1 },
      { slotNumber: 2, tier: 'medium', orientation: 'portrait', xCm: 19.5, yCm: 24, artworkImage: ARTWORK_CURATION.abstract1 },
      { slotNumber: 3, tier: 'small', orientation: 'portrait', xCm: 19.5, yCm: 56, artworkImage: ARTWORK_CURATION.botanical1 },
      { slotNumber: 4, tier: 'large', orientation: 'portrait', xCm: 46.5, yCm: 12, artworkImage: ARTWORK_CURATION.living2 },
      { slotNumber: 5, tier: 'medium', orientation: 'portrait', xCm: 46.5, yCm: 49, artworkImage: ARTWORK_CURATION.minimal1 },
      { slotNumber: 6, tier: 'large', orientation: 'portrait', xCm: 73, yCm: 0, artworkImage: ARTWORK_CURATION.living3 },
    ],
  },
  {
    id: 'gw-center-statement',
    slug: 'center-statement',
    name: 'Center Statement',
    subtitle: '5-Frame Hero Focal Composition',
    description:
      'A commanding central Large (Tall) frame surrounded by crisp Baby and Small accents — turning portraits or hero prints into a focal point.',
    roomStyle: 'Accent Living Wall',
    wallTone: 'ivory',
    totalFrames: 5,
    price: 1649,
    originalPrice: 2399,
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Champagne Gold'],
    previewPhotos: [WALL_GALLERY_PHOTOS.diamondCenterSofa, WALL_GALLERY_PHOTOS.sportsLuxurySofa],
    placements: [
      { slotNumber: 1, tier: 'baby', orientation: 'portrait', xCm: 0, yCm: 0, artworkImage: ARTWORK_CURATION.arch1 },
      { slotNumber: 2, tier: 'small', orientation: 'portrait', xCm: 1, yCm: 27.5, artworkImage: ARTWORK_CURATION.botanical1 },
      { slotNumber: 3, tier: 'large', orientation: 'portrait', xCm: 22, yCm: 7.5, artworkImage: ARTWORK_CURATION.portrait1 },
      { slotNumber: 4, tier: 'small', orientation: 'portrait', xCm: 49, yCm: 0, artworkImage: ARTWORK_CURATION.coastal1 },
      { slotNumber: 5, tier: 'baby', orientation: 'portrait', xCm: 49, yCm: 24.5, artworkImage: ARTWORK_CURATION.abstract2 },
    ],
  },
  {
    id: 'gw-horizontal-flow',
    slug: 'horizontal-flow',
    name: 'Horizontal Flow',
    subtitle: '6-Frame Panoramic Sofa Set',
    description:
      'Low-profile horizontal expanse built from Medium, Baby, and Small frames — crafted for wide sectional sofas and king headboards.',
    roomStyle: 'King Bed & Wide Sofa Wall',
    wallTone: 'warm-beige',
    totalFrames: 6,
    price: 1949,
    originalPrice: 2799,
    frameStyle: 'Minimalist',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Warm Oak'],
    previewPhotos: [WALL_GALLERY_PHOTOS.minimalArchConsole, WALL_GALLERY_PHOTOS.musicTravelLiving],
    placements: [
      { slotNumber: 1, tier: 'medium', orientation: 'landscape', xCm: 0, yCm: 2, artworkImage: ARTWORK_CURATION.coastal1 },
      { slotNumber: 2, tier: 'small', orientation: 'landscape', xCm: 4, yCm: 29, artworkImage: ARTWORK_CURATION.minimal1 },
      { slotNumber: 3, tier: 'baby', orientation: 'portrait', xCm: 32, yCm: 0, artworkImage: ARTWORK_CURATION.living1 },
      { slotNumber: 4, tier: 'baby', orientation: 'portrait', xCm: 32, yCm: 27.5, artworkImage: ARTWORK_CURATION.abstract1 },
      { slotNumber: 5, tier: 'small', orientation: 'landscape', xCm: 54, yCm: 3, artworkImage: ARTWORK_CURATION.botanical1 },
      { slotNumber: 6, tier: 'medium', orientation: 'landscape', xCm: 54, yCm: 22.5, artworkImage: ARTWORK_CURATION.living3 },
    ],
  },
  {
    id: 'gw-symmetric-grid',
    slug: 'symmetric-grid',
    name: 'Symmetric Grid',
    subtitle: '6-Frame 3×2 Museum Exhibition Grid',
    description:
      'Six uniform Medium WALLORA frames arranged in a disciplined 3×2 grid, giving any home wall the cadence of a private art gallery.',
    roomStyle: 'Dining & Lounge Feature Wall',
    wallTone: 'ivory',
    totalFrames: 6,
    price: 2499,
    originalPrice: 3499,
    bestSeller: true,
    frameStyle: 'Gallery Classic',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Warm Oak', 'Champagne Gold'],
    previewPhotos: [WALL_GALLERY_PHOTOS.mixMatchLiving, WALL_GALLERY_PHOTOS.templateSofaGrid],
    placements: [
      { slotNumber: 1, tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 0, artworkImage: ARTWORK_CURATION.abstract1 },
      { slotNumber: 2, tier: 'medium', orientation: 'portrait', xCm: 27.4, yCm: 0, artworkImage: ARTWORK_CURATION.arch1 },
      { slotNumber: 3, tier: 'medium', orientation: 'portrait', xCm: 54.8, yCm: 0, artworkImage: ARTWORK_CURATION.botanical1 },
      { slotNumber: 4, tier: 'medium', orientation: 'portrait', xCm: 0, yCm: 32.4, artworkImage: ARTWORK_CURATION.living1 },
      { slotNumber: 5, tier: 'medium', orientation: 'portrait', xCm: 27.4, yCm: 32.4, artworkImage: ARTWORK_CURATION.minimal1 },
      { slotNumber: 6, tier: 'medium', orientation: 'portrait', xCm: 54.8, yCm: 32.4, artworkImage: ARTWORK_CURATION.living2 },
    ],
  },
  {
    id: 'gw-creative-five',
    slug: 'creative-five',
    name: 'Creative Five',
    subtitle: '5-Frame Editorial Mixed Orientation',
    description:
      'Playful interplay of portrait and landscape orientations mixing Large (Tall), Baby, and Small frames for contemporary studios.',
    roomStyle: 'Creative Studio & Loft',
    wallTone: 'taupe',
    totalFrames: 5,
    price: 1799,
    originalPrice: 2599,
    frameStyle: 'Architectural',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Warm Oak'],
    previewPhotos: [WALL_GALLERY_PHOTOS.gooseWarmSideboard, WALL_GALLERY_PHOTOS.vinylDarkSideboard],
    placements: [
      { slotNumber: 1, tier: 'large', orientation: 'landscape', xCm: 0, yCm: 0, artworkImage: ARTWORK_CURATION.coastal1 },
      { slotNumber: 2, tier: 'baby', orientation: 'portrait', xCm: 37, yCm: 0, artworkImage: ARTWORK_CURATION.living1 },
      { slotNumber: 3, tier: 'small', orientation: 'portrait', xCm: 0, yCm: 26.5, artworkImage: ARTWORK_CURATION.botanical1 },
      { slotNumber: 4, tier: 'small', orientation: 'portrait', xCm: 19.5, yCm: 26.5, artworkImage: ARTWORK_CURATION.abstract2 },
      { slotNumber: 5, tier: 'large', orientation: 'portrait', xCm: 39, yCm: 27.5, artworkImage: ARTWORK_CURATION.portrait1 },
    ],
  },
  {
    id: 'gw-wide-statement',
    slug: 'wide-statement',
    name: 'Wide Statement',
    subtitle: '8-Frame Signature Estate Wall Set',
    description:
      'Our grandest multi-size ensemble combining all four signature WALLORA dimensions into an unforgettable gallery wall centerpiece.',
    roomStyle: 'Grand Living Room Estate Wall',
    wallTone: 'charcoal',
    totalFrames: 8,
    price: 2999,
    originalPrice: 4399,
    bestSeller: true,
    frameStyle: 'Gallery Classic',
    availableFinishes: ['Matte Black', 'Dark Chocolate Walnut', 'Champagne Gold'],
    previewPhotos: [WALL_GALLERY_PHOTOS.estateBlackWhiteSofa, WALL_GALLERY_PHOTOS.templateSofaGrid],
    placements: [
      { slotNumber: 1, tier: 'small', orientation: 'portrait', xCm: 0, yCm: 5, artworkImage: ARTWORK_CURATION.botanical1 },
      { slotNumber: 2, tier: 'baby', orientation: 'portrait', xCm: 0, yCm: 29.5, artworkImage: ARTWORK_CURATION.minimal1 },
      { slotNumber: 3, tier: 'large', orientation: 'portrait', xCm: 22, yCm: 0, artworkImage: ARTWORK_CURATION.living1 },
      { slotNumber: 4, tier: 'small', orientation: 'landscape', xCm: 22, yCm: 37, artworkImage: ARTWORK_CURATION.coastal1 },
      { slotNumber: 5, tier: 'medium', orientation: 'portrait', xCm: 48.5, yCm: 0, artworkImage: ARTWORK_CURATION.abstract1 },
      { slotNumber: 6, tier: 'medium', orientation: 'portrait', xCm: 48.5, yCm: 32, artworkImage: ARTWORK_CURATION.living2 },
      { slotNumber: 7, tier: 'large', orientation: 'portrait', xCm: 75.5, yCm: 3, artworkImage: ARTWORK_CURATION.portrait1 },
      { slotNumber: 8, tier: 'baby', orientation: 'landscape', xCm: 75.5, yCm: 40, artworkImage: ARTWORK_CURATION.arch1 },
    ],
  },
];
